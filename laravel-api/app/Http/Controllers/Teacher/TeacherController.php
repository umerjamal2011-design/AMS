<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Services\Teacher\TeacherAttendanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeacherController extends Controller
{
    public function __construct(private readonly TeacherAttendanceService $attendanceService)
    {
    }

    public function getDashboard(Request $request): JsonResponse
    {
        $teacherId = $request->attributes->get('auth_user_id');
        $data = $this->attendanceService->getDashboard($teacherId);
        return response()->json($data);
    }

    public function saveDraft(Request $request): JsonResponse
    {
        $teacherId = $request->attributes->get('auth_user_id');

        $validated = $request->validate([
            'date' => 'required|date',
            'classId' => 'required|uuid|exists:classes,id',
            'attendance' => 'required|array',
            'attendance.*.studentId' => 'required|uuid|exists:students,id',
            'attendance.*.status' => 'required|in:present,absent,late,leave',
        ]);

        $result = $this->attendanceService->saveDraft($teacherId, $validated);
        return response()->json($result);
    }

    public function submitAttendance(Request $request): JsonResponse
    {
        $teacherId = $request->attributes->get('auth_user_id');

        $validated = $request->validate([
            'date' => 'required|date',
            'classId' => 'required|uuid|exists:classes,id',
            'attendance' => 'required|array',
            'attendance.*.studentId' => 'required|uuid|exists:students,id',
            'attendance.*.status' => 'required|in:present,absent,late,leave',
        ]);

        $result = $this->attendanceService->submitAttendance($teacherId, $validated);
        return response()->json($result);
    }

    public function updateAttendance(Request $request, string $classId): JsonResponse
    {
        $teacherId = $request->attributes->get('auth_user_id');

        $validated = $request->validate([
            'date' => 'required|date',
            'attendance' => 'required|array',
            'attendance.*.studentId' => 'required|uuid|exists:students,id',
            'attendance.*.status' => 'required|in:present,absent,late,leave',
        ]);

        $result = $this->attendanceService->updateAttendance($teacherId, $classId, $validated);
        return response()->json($result);
    }

    public function getHistory(Request $request): JsonResponse
    {
        $teacherId = $request->attributes->get('auth_user_id');

        $params = [
            'classId' => $request->query('classId'),
            'limit' => (int) $request->query('limit', 30),
        ];

        $data = $this->attendanceService->getAttendanceHistory($teacherId, $params);
        return response()->json($data);
    }

    public function getDetails(Request $request): JsonResponse
    {
        $teacherId = $request->attributes->get('auth_user_id');

        $params = [
            'date' => $request->query('date'),
            'classId' => $request->query('classId'),
        ];

        $validated = validator($params, [
            'date' => 'required|date',
            'classId' => 'nullable|uuid|exists:classes,id',
        ])->validate();

        $data = $this->attendanceService->getAttendanceDetails($teacherId, $validated);
        return response()->json($data);
    }
}
