<?php

namespace App\Services\Teacher;

use App\Models\AttendanceDraft;
use App\Models\AttendanceRecord;
use App\Models\SchoolClass;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TeacherAttendanceService
{
    private const ATTENDANCE_CUTOFF_DAYS = 7;

    public function getDashboard(string $teacherId): array
    {
        $primaryClass = $this->getPrimaryClass($teacherId);
        $today = Carbon::today();

        if (!$primaryClass) {
            return [
                'date' => $today->format('Y-m-d'),
                'classId' => null,
                'className' => null,
                'totalStudents' => 0,
                'attendanceStatus' => 'no-class',
                'summary' => ['present' => 0, 'absent' => 0, 'late' => 0, 'leave' => 0],
                'submissions' => [],
                'quickActions' => [
                    'lastSubmittedAt' => null,
                    'nextClass' => null,
                    'pendingStudents' => 0,
                    'draftCount' => 0,
                ],
                'notifications' => [
                    [
                        'id' => 'no-class',
                        'message' => 'No classes assigned. Contact the administrator for assistance.',
                        'type' => 'info',
                        'date' => $today->toDayDateTimeString(),
                    ],
                ],
            ];
        }

        $students = $primaryClass->students->sortBy('roll_number', SORT_NATURAL)->values();

        $todayRecords = AttendanceRecord::where('class_id', $primaryClass->id)
            ->where('recorded_by', $teacherId)
            ->where('date', $today)
            ->get()
            ->keyBy('student_id');

        $drafts = AttendanceDraft::where('teacher_id', $teacherId)
            ->where('class_id', $primaryClass->id)
            ->where('date', $today)
            ->get()
            ->keyBy('student_id');

        $summary = ['present' => 0, 'absent' => 0, 'late' => 0, 'leave' => 0];
        $submissions = [];

        foreach ($students as $student) {
            $record = $todayRecords->get($student->id);
            $draft = $drafts->get($student->id);

            $status = $record
                ? $this->convertStatus($record->status)
                : ($draft ? $this->convertStatus($draft->status) : 'present');

            if ($record) {
                $summary[$status]++;
            }

            $submissions[] = [
                'studentId' => $student->id,
                'studentName' => "{$student->first_name} {$student->last_name}",
                'rollNumber' => $student->roll_number,
                'status' => $status,
                'hasRecord' => (bool) $record,
                'isDraft' => (bool) (!$record && $draft),
                'lastUpdated' => $record ? $record->recorded_at->toIso8601String() : ($draft ? $draft->updated_at->toIso8601String() : null),
            ];
        }

        // Recalculate summary if missing records
        if ($todayRecords->count() < $students->count()) {
            $summary = ['present' => 0, 'absent' => 0, 'late' => 0, 'leave' => 0];
            foreach ($submissions as $sub) {
                $summary[$sub['status']]++;
            }
        }

        $attendanceStatus = $todayRecords->count() === $students->count()
            ? 'submitted'
            : ($drafts->count() > 0 ? 'draft' : 'pending');

        $notifications = [];
        if ($attendanceStatus !== 'submitted') {
            $notifications[] = [
                'id' => 'attendance-reminder',
                'message' => "Attendance for {$primaryClass->name} is {$attendanceStatus}. Please review and submit.",
                'type' => 'warning',
                'date' => $today->toDayDateTimeString(),
            ];
        }

        $lastSubmission = AttendanceRecord::where('class_id', $primaryClass->id)
            ->where('recorded_by', $teacherId)
            ->where('date', '<', $today)
            ->latest('recorded_at')
            ->first();

        return [
            'date' => $today->format('Y-m-d'),
            'classId' => $primaryClass->id,
            'className' => $primaryClass->name,
            'totalStudents' => $students->count(),
            'attendanceStatus' => $attendanceStatus,
            'summary' => $summary,
            'submissions' => $submissions,
            'quickActions' => [
                'lastSubmittedAt' => $lastSubmission ? $lastSubmission->recorded_at->toIso8601String() : null,
                'nextClass' => null,
                'pendingStudents' => $students->count() - $todayRecords->count(),
                'draftCount' => $drafts->count(),
            ],
            'notifications' => $notifications,
        ];
    }

    public function saveDraft(string $teacherId, array $data): array
    {
        $date = Carbon::parse($data['date'])->startOfDay();
        $classId = $data['classId'];
        $attendance = $data['attendance'];

        DB::transaction(function () use ($teacherId, $classId, $date, $attendance) {
            foreach ($attendance as $entry) {
                AttendanceDraft::updateOrCreate(
                    [
                        'teacher_id' => $teacherId,
                        'class_id' => $classId,
                        'student_id' => $entry['studentId'],
                        'date' => $date,
                    ],
                    [
                        'status' => strtoupper($entry['status']),
                    ]
                );
            }
        });

        return ['message' => 'Draft saved successfully.', 'draftCount' => count($attendance)];
    }

    public function submitAttendance(string $teacherId, array $data): array
    {
        $date = Carbon::parse($data['date'])->startOfDay();
        $classId = $data['classId'];
        $attendance = $data['attendance'];

        $cutoff = Carbon::today()->subDays(self::ATTENDANCE_CUTOFF_DAYS);
        if ($date->lt($cutoff)) {
            throw ValidationException::withMessages([
                'date' => 'Cannot submit attendance for dates older than '
                    .self::ATTENDANCE_CUTOFF_DAYS.' days.',
            ]);
        }

        $recordedAt = Carbon::now();

        DB::transaction(function () use ($teacherId, $classId, $date, $attendance, $recordedAt) {
            // Delete existing records for this class/date
            AttendanceRecord::where('class_id', $classId)
                ->where('date', $date)
                ->delete();

            $records = [];
            foreach ($attendance as $entry) {
                $records[] = [
                    'student_id' => $entry['studentId'],
                    'class_id' => $classId,
                    'status' => strtoupper($entry['status']),
                    'recorded_by' => $teacherId,
                    'recorded_at' => $recordedAt,
                    'date' => $date,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            AttendanceRecord::insert($records);

            // Clear drafts
            AttendanceDraft::where('teacher_id', $teacherId)
                ->where('class_id', $classId)
                ->where('date', $date)
                ->delete();
        });

        return [
            'message' => 'Attendance submitted successfully.',
            'submittedCount' => count($attendance),
            'date' => $date->format('Y-m-d'),
        ];
    }

    public function updateAttendance(string $teacherId, string $classId, array $data): array
    {
        $date = Carbon::parse($data['date'])->startOfDay();
        $attendance = $data['attendance'];

        $cutoff = Carbon::today()->subDays(self::ATTENDANCE_CUTOFF_DAYS);
        if ($date->lt($cutoff)) {
            throw ValidationException::withMessages([
                'date' => 'Cannot edit attendance for dates older than '
                    .self::ATTENDANCE_CUTOFF_DAYS.' days.',
            ]);
        }

        $recordedAt = Carbon::now();

        DB::transaction(function () use ($teacherId, $classId, $date, $attendance, $recordedAt) {
            AttendanceRecord::where('class_id', $classId)
                ->where('date', $date)
                ->delete();

            $records = [];
            foreach ($attendance as $entry) {
                $records[] = [
                    'student_id' => $entry['studentId'],
                    'class_id' => $classId,
                    'status' => strtoupper($entry['status']),
                    'recorded_by' => $teacherId,
                    'recorded_at' => $recordedAt,
                    'date' => $date,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            AttendanceRecord::insert($records);
        });

        return [
            'message' => 'Attendance updated successfully.',
            'updatedCount' => count($attendance),
        ];
    }

    public function getAttendanceHistory(string $teacherId, array $params): array
    {
        $classId = $params['classId'] ?? null;
        $limit = min($params['limit'] ?? 30, 180);

        $query = AttendanceRecord::where('recorded_by', $teacherId)
            ->select('date', DB::raw('class_id'))
            ->groupBy('date', 'class_id')
            ->orderBy('date', 'desc')
            ->limit($limit);

        if ($classId) {
            $query->where('class_id', $classId);
        }

        $dates = $query->get()->pluck('date')->unique();

        $history = [];
        $cutoffDate = Carbon::today()->subDays(self::ATTENDANCE_CUTOFF_DAYS);

        foreach ($dates as $date) {
            $records = AttendanceRecord::where('recorded_by', $teacherId)
                ->where('date', $date)
                ->when($classId, fn ($q) => $q->where('class_id', $classId))
                ->get();

            $history[] = [
                'date' => Carbon::parse($date)->format('Y-m-d'),
                'present' => $records->where('status', 'PRESENT')->count(),
                'absent' => $records->where('status', 'ABSENT')->count(),
                'late' => $records->where('status', 'LATE')->count(),
                'leave' => $records->where('status', 'LEAVE')->count(),
                'editable' => Carbon::parse($date)->gte($cutoffDate),
            ];
        }

        return ['history' => $history];
    }

    public function getAttendanceDetails(string $teacherId, array $params): array
    {
        $date = Carbon::parse($params['date'])->startOfDay();
        $classId = $params['classId'] ?? null;

        if (!$classId) {
            $primaryClass = $this->getPrimaryClass($teacherId);
            if (!$primaryClass) {
                throw ValidationException::withMessages(['classId' => 'No class found.']);
            }
            $classId = $primaryClass->id;
        }

        $class = SchoolClass::with('students')->findOrFail($classId);
        $students = $class->students->sortBy('roll_number', SORT_NATURAL)->values();

        $records = AttendanceRecord::where('class_id', $classId)
            ->where('date', $date)
            ->get()
            ->keyBy('student_id');

        $submissions = $students->map(function ($student) use ($records) {
            $record = $records->get($student->id);
            return [
                'studentId' => $student->id,
                'studentName' => "{$student->first_name} {$student->last_name}",
                'rollNumber' => $student->roll_number,
                'status' => $record ? $this->convertStatus($record->status) : 'present',
            ];
        });

        $cutoffDate = Carbon::today()->subDays(self::ATTENDANCE_CUTOFF_DAYS);

        return [
            'date' => $date->format('Y-m-d'),
            'classId' => $class->id,
            'className' => $class->name,
            'submissions' => $submissions->toArray(),
            'editable' => $date->gte($cutoffDate),
        ];
    }

    private function getPrimaryClass(string $teacherId): ?SchoolClass
    {
        return SchoolClass::where('teacher_id', $teacherId)
            ->with(['students' => fn ($q) => $q->orderBy('first_name')])
            ->orderBy('name')
            ->first();
    }

    private function convertStatus(string $status): string
    {
        return match ($status) {
            'PRESENT' => 'present',
            'ABSENT' => 'absent',
            'LATE' => 'late',
            'LEAVE' => 'leave',
            default => 'present',
        };
    }
}
