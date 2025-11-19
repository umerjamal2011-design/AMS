<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Admin\AdminAttendanceService;
use App\Services\Admin\AdminManagementService;
use App\Services\Admin\AdminOverviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function __construct(
        private readonly AdminOverviewService $overviewService,
        private readonly AdminManagementService $managementService,
        private readonly AdminAttendanceService $attendanceService
    ) {
    }

    public function getOverview(): JsonResponse
    {
        $data = $this->overviewService->getDashboardOverview();
        return response()->json($data);
    }

    // Classes
    public function listClasses(): JsonResponse
    {
        $classes = $this->managementService->listClasses();
        return response()->json($classes);
    }

    public function createClass(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'gradeLevel' => 'required|string|max:100',
            'teacherId' => 'nullable|uuid|exists:users,id',
        ]);

        $class = $this->managementService->createClass($validated);
        return response()->json($class, 201);
    }

    public function updateClass(Request $request, string $classId): JsonResponse
    {
        $validated = $request->validate([
            'gradeLevel' => 'sometimes|string|max:100',
            'teacherId' => 'nullable|uuid|exists:users,id',
        ]);

        $class = $this->managementService->updateClass($classId, $validated);
        return response()->json($class);
    }

    public function deleteClass(string $classId): JsonResponse
    {
        $this->managementService->deleteClass($classId);
        return response()->json(['message' => 'Class deleted successfully.']);
    }

    public function getClassAttendance(string $classId): JsonResponse
    {
        $params = [
            'period' => request('period', 'weekly'),
            'startDate' => request('startDate'),
            'endDate' => request('endDate'),
        ];

        $data = $this->attendanceService->getClassAttendanceSummary($classId, $params);
        return response()->json($data);
    }

    public function getClassAttendanceSummary(string $classId): JsonResponse
    {
        $params = [
            'period' => request('period', 'weekly'),
            'startDate' => request('startDate'),
            'endDate' => request('endDate'),
        ];

        $data = $this->attendanceService->getClassAttendanceSummary($classId, $params);
        return response()->json($data);
    }

    // Students
    public function listStudents(): JsonResponse
    {
        $students = $this->managementService->listStudents();
        return response()->json($students);
    }

    public function createStudent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'firstName' => 'required|string|max:100',
            'lastName' => 'required|string|max:100',
            'classId' => 'required|uuid|exists:classes,id',
            'rollNumber' => 'required|string|max:20',
        ]);

        $student = $this->managementService->createStudent($validated);
        return response()->json($student, 201);
    }

    public function updateStudent(Request $request, string $studentId): JsonResponse
    {
        $validated = $request->validate([
            'firstName' => 'sometimes|string|max:100',
            'lastName' => 'sometimes|string|max:100',
            'classId' => 'sometimes|uuid|exists:classes,id',
            'rollNumber' => 'sometimes|string|max:20',
        ]);

        $student = $this->managementService->updateStudent($studentId, $validated);
        return response()->json($student);
    }

    public function deleteStudent(string $studentId): JsonResponse
    {
        $this->managementService->deleteStudent($studentId);
        return response()->json(['message' => 'Student deleted successfully.']);
    }

    // Teachers
    public function listTeachers(): JsonResponse
    {
        $teachers = $this->managementService->listTeachers();
        return response()->json($teachers);
    }

    public function createTeacher(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'firstName' => 'required|string|max:100',
            'lastName' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'classId' => 'nullable|uuid|exists:classes,id',
        ]);

        $teacher = $this->managementService->createTeacher($validated);
        return response()->json($teacher, 201);
    }

    public function updateTeacher(Request $request, string $teacherId): JsonResponse
    {
        $validated = $request->validate([
            'firstName' => 'sometimes|string|max:100',
            'lastName' => 'sometimes|string|max:100',
            'email' => 'sometimes|email|unique:users,email,'.$teacherId,
            'password' => 'sometimes|string|min:6',
            'classId' => 'nullable|uuid|exists:classes,id',
        ]);

        $teacher = $this->managementService->updateTeacher($teacherId, $validated);
        return response()->json($teacher);
    }

    public function getTeacherDetail(string $teacherId): JsonResponse
    {
        $params = [
            'period' => request('period', 'monthly'),
            'startDate' => request('startDate'),
            'endDate' => request('endDate'),
        ];

        $data = $this->attendanceService->getTeacherDetail($teacherId, $params);
        return response()->json($data);
    }

    // School-wide attendance
    public function getSchoolAttendanceSummary(): JsonResponse
    {
        $params = [
            'period' => request('period', 'daily'),
            'startDate' => request('startDate'),
            'endDate' => request('endDate'),
        ];

        $data = $this->attendanceService->getSchoolAttendanceSummary($params);
        return response()->json($data);
    }

    public function getStudentDailyAttendance(): JsonResponse
    {
        $params = [
            'classId' => request('classId'),
            'period' => request('period', 'weekly'),
            'startDate' => request('startDate'),
            'endDate' => request('endDate'),
        ];

        $data = $this->attendanceService->getStudentDailyAttendance($params);
        return response()->json($data);
    }
}
