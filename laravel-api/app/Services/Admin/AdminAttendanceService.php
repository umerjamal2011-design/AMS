<?php

namespace App\Services\Admin;

use App\Models\AttendanceRecord;
use App\Models\SchoolClass;
use App\Models\TeacherAttendance;
use App\Models\User;
use Carbon\Carbon;

class AdminAttendanceService
{
    public function getClassAttendanceSummary(string $classId, array $params): array
    {
        $period = $params['period'] ?? 'daily';
        [$start, $end] = $this->calculateDateRange($period, $params['startDate'] ?? null, $params['endDate'] ?? null);

        $records = AttendanceRecord::where('class_id', $classId)
            ->whereBetween('date', [$start, $end])
            ->with('student')
            ->orderBy('date', 'desc')
            ->get();

        $class = SchoolClass::findOrFail($classId);

        $summary = [
            'total' => $records->count(),
            'present' => $records->where('status', 'PRESENT')->count(),
            'absent' => $records->where('status', 'ABSENT')->count(),
            'late' => $records->where('status', 'LATE')->count(),
            'leave' => $records->where('status', 'LEAVE')->count(),
        ];

        $studentMap = [];
        foreach ($records as $record) {
            $studentId = $record->student_id;
            if (!isset($studentMap[$studentId])) {
                $studentMap[$studentId] = [
                    'id' => $record->student->id,
                    'name' => "{$record->student->first_name} {$record->student->last_name}",
                    'present' => 0,
                    'absent' => 0,
                    'late' => 0,
                    'leave' => 0,
                    'total' => 0,
                ];
            }

            $studentMap[$studentId]['total']++;
            $studentMap[$studentId][strtolower($record->status)]++;
        }

        $detailedRecords = $records->map(function ($record) use ($class) {
            return [
                'id' => $record->id,
                'studentId' => $record->student_id,
                'studentName' => "{$record->student->first_name} {$record->student->last_name}",
                'className' => $class->name,
                'status' => $record->status,
                'date' => $record->date->format('Y-m-d'),
            ];
        });

        return [
            'period' => $period,
            'startDate' => $start->format('Y-m-d'),
            'endDate' => $end->format('Y-m-d'),
            'summary' => $summary,
            'students' => array_values($studentMap),
            'records' => $detailedRecords->toArray(),
        ];
    }

    public function getSchoolAttendanceSummary(array $params): array
    {
        $period = $params['period'] ?? 'daily';
        [$start, $end] = $this->calculateDateRange($period, $params['startDate'] ?? null, $params['endDate'] ?? null);

        $records = AttendanceRecord::whereBetween('date', [$start, $end])
            ->with(['student', 'schoolClass'])
            ->orderBy('date', 'desc')
            ->get();

        $summary = [
            'total' => $records->count(),
            'present' => $records->where('status', 'PRESENT')->count(),
            'absent' => $records->where('status', 'ABSENT')->count(),
            'late' => $records->where('status', 'LATE')->count(),
            'leave' => $records->where('status', 'LEAVE')->count(),
        ];

        $classMap = [];
        foreach ($records as $record) {
            $classId = $record->class_id;
            if (!isset($classMap[$classId])) {
                $classMap[$classId] = [
                    'id' => $record->schoolClass->id,
                    'name' => $record->schoolClass->name,
                    'present' => 0,
                    'absent' => 0,
                    'late' => 0,
                    'leave' => 0,
                    'total' => 0,
                ];
            }

            $classMap[$classId]['total']++;
            $classMap[$classId][strtolower($record->status)]++;
        }

        $detailedRecords = $records->map(function ($record) {
            return [
                'id' => $record->id,
                'studentId' => $record->student_id,
                'studentName' => "{$record->student->first_name} {$record->student->last_name}",
                'className' => $record->schoolClass->name,
                'status' => $record->status,
                'date' => $record->date->format('Y-m-d'),
            ];
        });

        return [
            'period' => $period,
            'startDate' => $start->format('Y-m-d'),
            'endDate' => $end->format('Y-m-d'),
            'summary' => $summary,
            'classes' => array_values($classMap),
            'records' => $detailedRecords->toArray(),
        ];
    }

    public function getStudentDailyAttendance(array $params): array
    {
        $period = $params['period'] ?? 'weekly';
        [$start, $end] = $this->calculateDateRange($period, $params['startDate'] ?? null, $params['endDate'] ?? null);

        $query = AttendanceRecord::whereBetween('date', [$start, $end])
            ->with(['student', 'schoolClass'])
            ->orderBy('date', 'desc');

        if (!empty($params['classId'])) {
            $query->where('class_id', $params['classId']);
        }

        $records = $query->get();

        $studentMap = [];
        foreach ($records as $record) {
            $studentId = $record->student_id;
            if (!isset($studentMap[$studentId])) {
                $studentMap[$studentId] = [
                    'id' => $record->student->id,
                    'name' => "{$record->student->first_name} {$record->student->last_name}",
                    'className' => $record->schoolClass->name,
                    'classId' => $record->class_id,
                    'dailyRecords' => [],
                    'summary' => [
                        'present' => 0,
                        'absent' => 0,
                        'late' => 0,
                        'leave' => 0,
                        'total' => 0,
                    ],
                ];
            }

            $studentMap[$studentId]['dailyRecords'][] = [
                'date' => $record->date->format('Y-m-d'),
                'status' => $record->status,
            ];

            $studentMap[$studentId]['summary']['total']++;
            $studentMap[$studentId]['summary'][strtolower($record->status)]++;
        }

        return [
            'period' => $period,
            'startDate' => $start->format('Y-m-d'),
            'endDate' => $end->format('Y-m-d'),
            'students' => array_values($studentMap),
        ];
    }

    public function getTeacherDetail(string $teacherId, array $params): array
    {
        $period = $params['period'] ?? 'monthly';
        [$start, $end] = $this->calculateDateRange($period, $params['startDate'] ?? null, $params['endDate'] ?? null);

        $teacher = User::with(['classes.students'])->findOrFail($teacherId);

        $teacherAttendance = TeacherAttendance::where('teacher_id', $teacherId)
            ->whereBetween('date', [$start, $end])
            ->get();

        $attendanceSummary = [
            'total' => $teacherAttendance->count(),
            'present' => $teacherAttendance->where('status', 'PRESENT')->count(),
            'absent' => $teacherAttendance->where('status', 'ABSENT')->count(),
            'late' => $teacherAttendance->where('status', 'LATE')->count(),
            'leave' => $teacherAttendance->where('status', 'LEAVE')->count(),
        ];

        return [
            'teacher' => [
                'id' => $teacher->id,
                'firstName' => $teacher->first_name,
                'lastName' => $teacher->last_name,
                'email' => $teacher->email,
            ],
            'classes' => $teacher->classes->map(function ($class) {
                return [
                    'id' => $class->id,
                    'name' => $class->name,
                    'gradeLevel' => $class->grade_level,
                    'studentCount' => $class->students->count(),
                ];
            })->toArray(),
            'attendance' => $attendanceSummary,
            'period' => $period,
            'startDate' => $start->format('Y-m-d'),
            'endDate' => $end->format('Y-m-d'),
        ];
    }

    private function calculateDateRange(string $period, ?string $startDate, ?string $endDate): array
    {
        $end = $endDate ? Carbon::parse($endDate)->endOfDay() : Carbon::now()->endOfDay();

        if ($startDate) {
            $start = Carbon::parse($startDate)->startOfDay();
        } else {
            $start = match ($period) {
                'daily' => Carbon::now()->startOfDay(),
                'weekly' => $this->getWeekdaysBack($end, 6),
                'monthly' => $this->getWeekdaysBack($end, 30),
                'yearly' => $this->getWeekdaysBack($end, 365),
                default => $this->getWeekdaysBack($end, 30),
            };
        }

        return [$start, $end];
    }

    private function getWeekdaysBack(Carbon $fromDate, int $count): Carbon
    {
        $date = $fromDate->copy();
        $weekdaysFound = 0;

        while ($weekdaysFound < $count) {
            $date->subDay();
            if (!$date->isWeekend()) {
                $weekdaysFound++;
            }
        }

        return $date->startOfDay();
    }
}
