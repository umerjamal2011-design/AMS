# Laravel Migration Plan

This document captures the working notes that map the existing Node/Express + Prisma backend to the forthcoming Laravel 11 implementation deployed on Hostinger.

## 1. Current API Surface

### Auth (`/api/auth`)
- POST `/login` → email/password, returns `{ accessToken, user }` and issues refresh token cookie.
- POST `/refresh` → refresh JWT in `refreshToken` cookie, returns new access token.
- POST `/logout` → clears refresh token cookie and revokes stored refresh token.
- GET `/me` → returns current user profile (admins + teacher class assignments).

### Admin (`/api/admin`) – guarded by role `ADMIN`
- GET `/overview` – dashboard metrics.
- GET `/school/attendance-summary`
- GET `/students/daily-attendance`
- Classes: `GET /classes`, `POST /classes`, `PUT /classes/:classId`, `DELETE /classes/:classId`, `GET /classes/:classId/attendance`, `GET /classes/:classId/attendance-summary`.
- Students: `GET /students`, `POST /students`, `PUT /students/:studentId`, `DELETE /students/:studentId`.
- Teachers: `GET /teachers`, `POST /teachers`, `PUT /teachers/:teacherId`, `GET /teachers/:teacherId/detail`.

### Teacher (`/api/teacher`) – guarded by role `TEACHER`
- Dashboard & analytics: `GET /dashboard`, `GET /insights`, `GET /analytics`, `GET /notifications`, `GET /profile`.
- Attendance lifecycle: `POST /attendance/draft`, `POST /attendance/submit`, `PUT /attendance/:classId`, `GET /attendance/history`, `GET /attendance/details`.
- Class + students: `GET /classes/:classId/students`, `GET /students/:studentId/monthly`.

## 2. Data Model Mapping

| Prisma Model | Laravel Table | Notes |
| --- | --- | --- |
| `User` | `users` | Roles `ADMIN` `TEACHER`, password hash, relations to classes & tokens.
| `Class` | `classes` | Belongs to teacher, has students and attendance.
| `Student` | `students` | Unique roll number per class.
| `AttendanceRecord` | `attendance_records` | Unique per student & date, status enum.
| `TeacherAttendance` | `teacher_attendance` | Unique per teacher/date.
| `AttendanceDraft` | `attendance_drafts` | Unique per teacher/class/student/date.
| `RefreshToken` | `refresh_tokens` | Persisted JWT refresh tokens.

Laravel migrations need to reproduce unique constraints and timestamps. Enums map to `enum` columns or check constraints.

## 3. Laravel Implementation Checklist

1. **Bootstrap project**
   - `composer create-project laravel/laravel laravel-api`
   - Configure `.env` for Hostinger MySQL, JWT secrets (use `php artisan key:generate` & custom env variables for JWT TTLs).

2. **Packages & scaffolding**
   - Install `laravel/sanctum` for access token handling.
   - Add `firebase/php-jwt` if we mirror existing JWT structure.
   - Configure CORS (`config/cors.php`) for React client origin.

3. **Database layer**
   - Create migrations mirroring schema (foreign keys, composite uniques).
   - Seeders/factories replicating `seed.ts` sample data.
   - Eloquent models with relationships + casts.

4. **Auth & Security**
   - Implement login/logout/refresh controllers using bcrypt (`Hash::check`), issue access token (Sanctum personal access token or custom JWT) and HTTP-only refresh cookie.
   - Middleware for role guard similar to `authenticate(['ADMIN'])`.

5. **Domain services**
   - Rebuild logic from `adminService`, `teacherService` into service classes / actions; mirror responses for React compatibility.
   - Centralize error handling with custom exceptions returning JSON like current `AppError` behaviour.

6. **Routes & Controllers**
   - Use `routes/api.php` to define `/auth`, `/admin`, `/teacher` groups with middleware for auth + role.
   - Return JSON payloads with identical shape so the frontend continues to work.

7. **Hosting considerations**
   - Deploy code to `/home/u836285457/domains/taleemx.org/public_html/api`.
   - Set `public` directory as web root (update Hostinger `public_html/api` to point to Laravel `public`).
   - Schedule cron (if needed) for any cleanup tasks (e.g., stale drafts).
   - Document deployment steps in `docs/deployment-hostinger.md` (TODO).

## 4. Next Actions

- [ ] Scaffold Laravel project in repo (`laravel-api/`).
- [ ] Generate migrations/models reflecting Prisma schema.
- [ ] Port authentication flow.
- [ ] Re-implement admin and teacher feature sets.
- [ ] Prepare Hostinger deployment guide + scripts.

This document will evolve as we implement each milestone.
