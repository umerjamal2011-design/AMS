<?php

namespace App\Services\Admin;

use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminManagementService
{
    public function listClasses(): array
    {
        return SchoolClass::with(['students', 'teacher', 'attendanceRecords'])
            ->get()
            ->map(function ($class) {
                $totalAttendance = $class->attendanceRecords->count();
                $presentCount = $class->attendanceRecords->where('status', 'PRESENT')->count();
                $attendanceRate = $totalAttendance > 0 ? $presentCount / $totalAttendance : 0;

                return [
                    'id' => $class->id,
                    'name' => $class->name,
                    'gradeLevel' => $class->grade_level,
                    'teacherName' => $class->teacher
                        ? "{$class->teacher->first_name} {$class->teacher->last_name}"
                        : null,
                    'studentCount' => $class->students->count(),
                    'attendanceRate' => $attendanceRate,
                ];
            })
            ->toArray();
    }

    public function listStudents(): array
    {
        return Student::with('schoolClass')
            ->get()
            ->sortBy(function ($student) {
                return [
                    $student->schoolClass->grade_level ?? '',
                    $student->roll_number,
                ];
            }, SORT_NATURAL)
            ->values()
            ->toArray();
    }

    public function listTeachers(): array
    {
        return User::where('role', 'TEACHER')
            ->with(['classes.students'])
            ->orderBy('last_name')
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'firstName' => $teacher->first_name,
                    'lastName' => $teacher->last_name,
                    'email' => $teacher->email,
                    'assignedClasses' => $teacher->classes->map(function ($class) {
                        return [
                            'id' => $class->id,
                            'name' => $class->name,
                            'gradeLevel' => $class->grade_level,
                            'studentCount' => $class->students->count(),
                        ];
                    })->toArray(),
                ];
            })
            ->toArray();
    }

    public function createClass(array $data): SchoolClass
    {
        $gradeLevel = trim($data['gradeLevel']);
        $existing = SchoolClass::where('grade_level', $gradeLevel)->first();

        if ($existing) {
            throw ValidationException::withMessages([
                'gradeLevel' => 'A class already exists for this grade level.',
            ]);
        }

        return SchoolClass::create([
            'name' => $gradeLevel,
            'grade_level' => $gradeLevel,
            'teacher_id' => $data['teacherId'] ?? null,
        ]);
    }

    public function updateClass(string $classId, array $data): SchoolClass
    {
        $class = SchoolClass::findOrFail($classId);
        $updates = [];

        if (isset($data['gradeLevel'])) {
            $gradeLevel = trim($data['gradeLevel']);
            $existing = SchoolClass::where('grade_level', $gradeLevel)
                ->where('id', '!=', $classId)
                ->first();

            if ($existing) {
                throw ValidationException::withMessages([
                    'gradeLevel' => 'Another class already exists for this grade level.',
                ]);
            }

            $updates['grade_level'] = $gradeLevel;
            $updates['name'] = $gradeLevel;
        }

        if (array_key_exists('teacherId', $data)) {
            $updates['teacher_id'] = $data['teacherId'];
        }

        $class->update($updates);
        return $class->load(['teacher', 'students']);
    }

    public function deleteClass(string $classId): void
    {
        $class = SchoolClass::findOrFail($classId);
        $class->attendanceRecords()->delete();
        $class->students()->delete();
        $class->delete();
    }

    public function createStudent(array $data): Student
    {
        return Student::create([
            'first_name' => trim($data['firstName']),
            'last_name' => trim($data['lastName']),
            'class_id' => $data['classId'],
            'roll_number' => trim($data['rollNumber']),
        ]);
    }

    public function updateStudent(string $studentId, array $data): Student
    {
        $student = Student::findOrFail($studentId);
        $updates = [];

        if (isset($data['firstName'])) {
            $updates['first_name'] = trim($data['firstName']);
        }

        if (isset($data['lastName'])) {
            $updates['last_name'] = trim($data['lastName']);
        }

        if (isset($data['classId'])) {
            $updates['class_id'] = $data['classId'];
        }

        if (isset($data['rollNumber'])) {
            $rollNumber = trim($data['rollNumber']);
            if (!$rollNumber) {
                throw ValidationException::withMessages(['rollNumber' => 'Roll number is required.']);
            }
            $updates['roll_number'] = $rollNumber;
        }

        $student->update($updates);
        return $student->load('schoolClass');
    }

    public function deleteStudent(string $studentId): void
    {
        $student = Student::findOrFail($studentId);
        $student->attendanceRecords()->delete();
        $student->delete();
    }

    public function createTeacher(array $data): array
    {
        $teacher = User::create([
            'first_name' => trim($data['firstName']),
            'last_name' => trim($data['lastName']),
            'email' => trim($data['email']),
            'password' => $data['password'],
            'role' => 'TEACHER',
        ]);

        if (!empty($data['classId'])) {
            $class = SchoolClass::findOrFail($data['classId']);
            $class->update(['teacher_id' => $teacher->id]);
        }

        return [
            'id' => $teacher->id,
            'firstName' => $teacher->first_name,
            'lastName' => $teacher->last_name,
            'email' => $teacher->email,
            'role' => $teacher->role,
        ];
    }

    public function updateTeacher(string $teacherId, array $data): array
    {
        $teacher = User::where('id', $teacherId)
            ->where('role', 'TEACHER')
            ->firstOrFail();

        $updates = [];

        if (isset($data['firstName'])) {
            $updates['first_name'] = trim($data['firstName']);
        }

        if (isset($data['lastName'])) {
            $updates['last_name'] = trim($data['lastName']);
        }

        if (isset($data['email'])) {
            $updates['email'] = trim($data['email']);
        }

        if (isset($data['password']) && $data['password']) {
            $updates['password'] = Hash::make($data['password']);
        }

        $teacher->update($updates);

        if (array_key_exists('classId', $data)) {
            SchoolClass::where('teacher_id', $teacherId)->update(['teacher_id' => null]);

            if ($data['classId']) {
                $class = SchoolClass::findOrFail($data['classId']);
                $class->update(['teacher_id' => $teacherId]);
            }
        }

        $teacher->load(['classes.students']);

        return [
            'id' => $teacher->id,
            'firstName' => $teacher->first_name,
            'lastName' => $teacher->last_name,
            'email' => $teacher->email,
            'assignedClasses' => $teacher->classes->map(function ($class) {
                return [
                    'id' => $class->id,
                    'name' => $class->name,
                    'gradeLevel' => $class->grade_level,
                    'studentCount' => $class->students->count(),
                ];
            })->toArray(),
        ];
    }
}
