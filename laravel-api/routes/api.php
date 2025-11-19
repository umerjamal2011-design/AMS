<?php

use App\Http\Controllers\Auth\AuthController;
use Illuminate\Support\Facades\Route;

// Auth routes (public)
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me'])->middleware('auth.jwt');
});

// Admin routes (requires ADMIN role)
Route::prefix('admin')->middleware(['auth.jwt', 'role:ADMIN'])->group(function () {
    Route::get('/overview', [\App\Http\Controllers\Admin\AdminController::class, 'getOverview']);
    Route::get('/school/attendance-summary', [\App\Http\Controllers\Admin\AdminController::class, 'getSchoolAttendanceSummary']);
    Route::get('/students/daily-attendance', [\App\Http\Controllers\Admin\AdminController::class, 'getStudentDailyAttendance']);

    // Classes
    Route::get('/classes', [\App\Http\Controllers\Admin\AdminController::class, 'listClasses']);
    Route::post('/classes', [\App\Http\Controllers\Admin\AdminController::class, 'createClass']);
    Route::put('/classes/{classId}', [\App\Http\Controllers\Admin\AdminController::class, 'updateClass']);
    Route::delete('/classes/{classId}', [\App\Http\Controllers\Admin\AdminController::class, 'deleteClass']);
    Route::get('/classes/{classId}/attendance', [\App\Http\Controllers\Admin\AdminController::class, 'getClassAttendance']);
    Route::get('/classes/{classId}/attendance-summary', [\App\Http\Controllers\Admin\AdminController::class, 'getClassAttendanceSummary']);

    // Students
    Route::get('/students', [\App\Http\Controllers\Admin\AdminController::class, 'listStudents']);
    Route::post('/students', [\App\Http\Controllers\Admin\AdminController::class, 'createStudent']);
    Route::put('/students/{studentId}', [\App\Http\Controllers\Admin\AdminController::class, 'updateStudent']);
    Route::delete('/students/{studentId}', [\App\Http\Controllers\Admin\AdminController::class, 'deleteStudent']);

    // Teachers
    Route::get('/teachers', [\App\Http\Controllers\Admin\AdminController::class, 'listTeachers']);
    Route::post('/teachers', [\App\Http\Controllers\Admin\AdminController::class, 'createTeacher']);
    Route::put('/teachers/{teacherId}', [\App\Http\Controllers\Admin\AdminController::class, 'updateTeacher']);
    Route::get('/teachers/{teacherId}/detail', [\App\Http\Controllers\Admin\AdminController::class, 'getTeacherDetail']);
});

// Teacher routes (requires TEACHER role)
Route::prefix('teacher')->middleware(['auth.jwt', 'role:TEACHER'])->group(function () {
    Route::get('/dashboard', [\App\Http\Controllers\Teacher\TeacherController::class, 'getDashboard']);
    Route::post('/attendance/draft', [\App\Http\Controllers\Teacher\TeacherController::class, 'saveDraft']);
    Route::post('/attendance/submit', [\App\Http\Controllers\Teacher\TeacherController::class, 'submitAttendance']);
    Route::put('/attendance/{classId}', [\App\Http\Controllers\Teacher\TeacherController::class, 'updateAttendance']);
    Route::get('/attendance/history', [\App\Http\Controllers\Teacher\TeacherController::class, 'getHistory']);
    Route::get('/attendance/details', [\App\Http\Controllers\Teacher\TeacherController::class, 'getDetails']);
});
