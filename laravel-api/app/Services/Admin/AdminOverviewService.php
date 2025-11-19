<?php

namespace App\Services\Admin;

use App\Models\AttendanceRecord;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Carbon\Carbon;

class AdminOverviewService
{
    public function getDashboardOverview(): array
    {
        $studentCount = Student::count();
        $teachersWithClasses = User::where('role', 'TEACHER')
            ->has('classes')
            ->count();
        $totalTeachers = User::where('role', 'TEACHER')->count();

        $recentRecords = AttendanceRecord::where('date', '>=', Carbon::now()->subDays(14))
            ->get();

        $attendanceHistory = [];
        for ($i = 13; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i)->format('Y-m-d');
            $dayRecords = $recentRecords->where('date', $date);
            $attendanceHistory[] = [
                'date' => $date,
                'present' => $dayRecords->where('status', 'PRESENT')->count(),
                'absent' => $dayRecords->sum(function ($r) {
                    return in_array($r->status, ['ABSENT', 'LATE', 'LEAVE']) ? 1 : 0;
                }),
            ];
        }

        $classes = SchoolClass::with(['students', 'teacher', 'attendanceRecords'])->get();
        $classDistribution = $classes->map(function ($class) {
            $totalAttendance = $class->attendanceRecords->count();
            $presentCount = $class->attendanceRecords->where('status', 'PRESENT')->count();
            $attendanceRate = $totalAttendance > 0 ? round(($presentCount / $totalAttendance) * 100) : 0;

            return [
                'id' => $class->id,
                'name' => $class->name,
                'students' => $class->students->count(),
                'attendance' => $attendanceRate,
                'gradeLevel' => $class->grade_level,
                'teacherName' => $class->teacher
                    ? "{$class->teacher->first_name} {$class->teacher->last_name}"
                    : null,
            ];
        });

        $attendanceRate = $recentRecords->isNotEmpty()
            ? $recentRecords->where('status', 'PRESENT')->count() / $recentRecords->count()
            : 0;

        return [
            'students' => [
                'total' => $studentCount,
                'delta' => 0,
            ],
            'attendance' => [
                'rate' => $attendanceRate,
                'history' => $attendanceHistory,
            ],
            'teachers' => [
                'coverage' => "{$teachersWithClasses}/{$totalTeachers}",
            ],
            'classes' => [
                'distribution' => $classDistribution,
            ],
        ];
    }
}
