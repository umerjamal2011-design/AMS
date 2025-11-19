# AMS Laravel API

Laravel 12 backend for the Attendance Management System, rebuilt from the original Node.js/Prisma implementation to run on Hostinger Premium Web Hosting (PHP 8.2/MySQL).

---

## Features

- **JWT Authentication**: Custom access/refresh token flow with HTTP-only cookies
- **Role-Based Access**: Middleware guards for `ADMIN` and `TEACHER` roles
- **Admin Dashboard**: Overview metrics, class/student/teacher CRUD, attendance summaries
- **Teacher Dashboard**: Daily attendance (draft/submit/edit), history, student rosters
- **Seed Data**: 15 classes, 450 students, 15 teachers, 6 months of attendance records

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
composer install
```

### 2. Configure Environment
```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env`:
```dotenv
DB_CONNECTION=sqlite
JWT_ACCESS_SECRET=dev-access-secret-change-in-production-32chars
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production-32chars
```

### 3. Migrate & Seed
```bash
php artisan migrate:fresh --seed
```

This creates:
- 1 admin: `admin@school.com` / `admin123`
- 15 teachers: `{class}-teacher@school.com` / `teacher123`
- 450 students (30 per class)
- ~58,000 attendance records (6 months of weekdays)

### 4. Start Server
```bash
php artisan serve --port=4000
```

### 5. Test Endpoints
```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@school.com","password":"admin123"}'

# Admin Overview (use accessToken from login)
curl -X GET http://localhost:4000/api/admin/overview \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## API Routes

### Auth (`/api/auth`)
- `POST /login` – email/password → `{ accessToken, user }`
- `POST /refresh` – renew access token via refresh cookie
- `POST /logout` – revoke refresh token
- `GET /me` – current user profile

### Admin (`/api/admin`) – requires `ADMIN` role
- `GET /overview` – dashboard metrics
- `GET /school/attendance-summary` – school-wide stats
- `GET /students/daily-attendance` – daily breakdown by student
- **Classes**: `GET|POST /classes`, `PUT|DELETE /classes/{id}`, `GET /classes/{id}/attendance`
- **Students**: `GET|POST /students`, `PUT|DELETE /students/{id}`
- **Teachers**: `GET|POST /teachers`, `PUT /teachers/{id}`, `GET /teachers/{id}/detail`

### Teacher (`/api/teacher`) – requires `TEACHER` role
- `GET /dashboard` – today's attendance dashboard
- `POST /attendance/draft` – save draft without submitting
- `POST /attendance/submit` – finalize attendance for a date
- `PUT /attendance/{classId}` – edit submitted attendance
- `GET /attendance/history` – past submissions summary
- `GET /attendance/details` – detailed view for a specific date

---

## Project Structure

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── Admin/AdminController.php
│   │   ├── Auth/AuthController.php
│   │   └── Teacher/TeacherController.php
│   └── Middleware/
│       ├── JwtAuthenticate.php
│       └── EnsureRole.php
├── Models/
│   ├── User.php
│   ├── SchoolClass.php
│   ├── Student.php
│   ├── AttendanceRecord.php
│   ├── AttendanceDraft.php
│   ├── TeacherAttendance.php
│   └── RefreshToken.php
└── Services/
    ├── Auth/
    │   ├── JwtTokenService.php
    │   └── AuthService.php
    ├── Admin/
    │   ├── AdminOverviewService.php
    │   ├── AdminManagementService.php
    │   └── AdminAttendanceService.php
    └── Teacher/
        └── TeacherAttendanceService.php

database/
├── migrations/
│   ├── 0001_01_01_000000_create_users_table.php
│   ├── 2025_11_14_071836_create_school_classes_table.php
│   ├── 2025_11_14_071921_create_students_table.php
│   ├── 2025_11_14_072027_create_attendance_records_table.php
│   ├── 2025_11_14_072049_create_attendance_drafts_table.php
│   ├── 2025_11_14_072219_create_teacher_attendances_table.php
│   └── 2025_11_14_072236_create_refresh_tokens_table.php
└── seeders/
    ├── DatabaseSeeder.php
    └── InitialDataSeeder.php

routes/
└── api.php
```

---

## Configuration

### JWT Settings (`config/jwt.php`)
- `JWT_ACCESS_TTL_MINUTES` – Access token lifetime (default: 15)
- `JWT_REFRESH_TTL_DAYS` – Refresh token lifetime (default: 30)
- Secrets must be ≥32 characters

### Database
- **Development**: SQLite (`database/database.sqlite`)
- **Production**: MySQL (see `docs/deployment-hostinger.md`)

### CORS
Configure allowed origins in `.env` or `config/cors.php` for React client.

---

## Development Workflow

```bash
# Fresh start (reset DB + seed)
php artisan migrate:fresh --seed

# Clear caches
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Check routes
php artisan route:list

# Interactive console
php artisan tinker
```

---

## Deployment

See **`docs/deployment-hostinger.md`** for complete Hostinger setup instructions:
1. MySQL database creation
2. `.env` production config
3. File upload via FTP/SSH
4. Set document root to `/public`
5. Run migrations/seeder
6. Set permissions
7. Test endpoints

---

## Testing

### Manual API Tests
```powershell
# Admin login
$token = (curl.exe -X POST http://localhost:4000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@school.com","password":"admin123"}' -s | ConvertFrom-Json).accessToken

# Get overview
curl.exe -X GET http://localhost:4000/api/admin/overview `
  -H "Authorization: Bearer $token" -s | ConvertFrom-Json | ConvertTo-Json -Depth 5

# Teacher dashboard
$ttoken = (curl.exe -X POST http://localhost:4000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"play-group-teacher@school.com","password":"teacher123"}' -s | ConvertFrom-Json).accessToken

curl.exe -X GET http://localhost:4000/api/teacher/dashboard `
  -H "Authorization: Bearer $ttoken" -s | ConvertFrom-Json | ConvertTo-Json -Depth 5
```

---

## Migration from Node Backend

All features from `server/` (Express + Prisma) have been ported:
- ✅ JWT auth with refresh tokens
- ✅ Role-based middleware
- ✅ Admin dashboard & CRUD operations
- ✅ Teacher attendance workflows (draft/submit/edit/history)
- ✅ Attendance summaries & analytics
- ✅ Seed data matching original `seed.ts`

The React client (`client/`) should work with minimal changes—just update `VITE_API_BASE_URL` to point to the Laravel backend.

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework. You can also check out [Laravel Learn](https://laravel.com/learn), where you will be guided through building a modern Laravel application.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

- **[Vehikl](https://vehikl.com)**
- **[Tighten Co.](https://tighten.co)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Curotec](https://www.curotec.com/services/technologies/laravel)**
- **[DevSquad](https://devsquad.com/hire-laravel-developers)**
- **[Redberry](https://redberry.international/laravel-development)**
- **[Active Logic](https://activelogic.com)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
