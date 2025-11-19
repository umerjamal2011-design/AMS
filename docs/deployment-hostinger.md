# Laravel AMS Deployment Guide – Hostinger

This guide covers deploying the Laravel backend to **Hostinger Premium Web Hosting** (PHP 8.2 + MySQL).

---

## Prerequisites

- **Hostinger Premium** plan (shared hosting with PHP 8.2 support)
- Subdomain configured: `api.taleemx.org` → `/home/u836285457/domains/taleemx.org/public_html/api`
- MySQL database created via Hostinger panel
- SSH/FTP access enabled

---

## 1. Prepare Local Build

From your `laravel-api` directory:

```powershell
# Install production dependencies
composer install --no-dev --optimize-autoloader

# Clear dev caches
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

---

## 2. Database Setup (Hostinger MySQL)

1. **Create database** via Hostinger control panel (e.g., `u836285457_ams_db`)
2. **Note credentials**:
   - Host: typically `localhost` or provided hostname
   - Username: `u836285457_ams_user` (example)
   - Password: (from panel)
   - Database: `u836285457_ams_db`

---

## 3. Configure Production .env

Update `.env` for production (or create `.env.production`):

```dotenv
APP_NAME="AMS API"
APP_ENV=production
APP_KEY=base64:YOUR_GENERATED_KEY
APP_DEBUG=false
APP_URL=https://api.taleemx.org

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=u836285457_ams_db
DB_USERNAME=u836285457_ams_user
DB_PASSWORD=YOUR_DB_PASSWORD

SESSION_DRIVER=database
SESSION_LIFETIME=120

CACHE_STORE=database
QUEUE_CONNECTION=database

LOG_CHANNEL=daily
LOG_LEVEL=warning

JWT_ACCESS_SECRET=CHANGE_ME_TO_RANDOM_64_CHAR_STRING
JWT_REFRESH_SECRET=CHANGE_ME_TO_ANOTHER_RANDOM_64_CHAR_STRING
JWT_ACCESS_TTL_MINUTES=15
JWT_REFRESH_TTL_DAYS=30
REFRESH_TOKEN_COOKIE_NAME=refreshToken
```

**Generate secure secrets:**
```powershell
# Access secret (64 chars)
openssl rand -base64 48

# Refresh secret (64 chars)
openssl rand -base64 48
```

---

## 4. Upload Files to Hostinger

### Option A: FTP (FileZilla / WinSCP)
1. Connect to Hostinger FTP
2. Upload entire `laravel-api/` contents to `/home/u836285457/domains/taleemx.org/public_html/api`
3. Ensure `.env` is uploaded and configured

### Option B: SSH + Git (if SSH enabled)
```bash
cd /home/u836285457/domains/taleemx.org/public_html/api
git clone https://github.com/umerjamal2011-design/AMS.git .
git checkout umers-bra
cd laravel-api
composer install --no-dev
```

---

## 5. Set Document Root

In Hostinger control panel, configure `api.taleemx.org` **document root** to:

```
/home/u836285457/domains/taleemx.org/public_html/api/public
```

This ensures Laravel's `public/index.php` is the entry point.

---

## 6. Run Migrations & Seed

SSH into server or use Hostinger's terminal:

```bash
cd /home/u836285457/domains/taleemx.org/public_html/api
php artisan migrate --force
php artisan db:seed --force
```

---

## 7. Set Permissions

Ensure storage/cache directories are writable:

```bash
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

If `www-data` isn't available, use your Hostinger user (e.g., `u836285457`).

---

## 8. Configure CORS (React Client)

Update `config/cors.php` or set in `.env`:

```dotenv
# If using a separate CORS package or middleware, allow:
CORS_ALLOWED_ORIGINS=https://taleemx.org,http://localhost:5173
```

Ensure `bootstrap/app.php` or a middleware handles CORS for `/api/*` routes.

---

## 9. Test Deployment

```bash
# From your local machine
curl -X POST https://api.taleemx.org/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@school.com","password":"admin123"}'
```

Expected: JSON with `accessToken` + `user` object.

---

## 10. Optimize for Production

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

**Note:** After `.env` changes, clear cache:
```bash
php artisan config:clear
```

---

## 11. Update React Client

In `client/.env` or `client/.env.production`:

```dotenv
VITE_API_BASE_URL=https://api.taleemx.org/api
```

Rebuild React:
```bash
cd client
npm run build
```

Deploy `client/dist/` to Hostinger root (`taleemx.org`).

---

## Troubleshooting

### 500 Internal Server Error
- Check `storage/logs/laravel.log`
- Verify `.env` credentials (DB host/user/pass)
- Ensure `APP_KEY` is set: `php artisan key:generate`

### CORS Issues
- Add client origin to `config/cors.php` allowed origins
- Check browser console for specific CORS errors

### JWT Errors
- Confirm `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are set in `.env`
- Length should be ≥32 characters each

### Database Connection Failed
- Verify MySQL host is `localhost` (or Hostinger-provided hostname)
- Test credentials with `php artisan tinker`:
  ```php
  DB::connection()->getPdo();
  ```

---

## Maintenance

### Update Code
```bash
cd /home/u836285457/domains/taleemx.org/public_html/api
git pull origin umers-bra
composer install --no-dev
php artisan migrate --force
php artisan config:cache
php artisan route:cache
```

### Backup Database
```bash
mysqldump -u u836285457_ams_user -p u836285457_ams_db > backup_$(date +%F).sql
```

---

## Summary

✅ **Auth API**: `POST /api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`, `GET /api/auth/me`  
✅ **Admin API**: `/api/admin/*` (requires `ADMIN` role)  
✅ **Teacher API**: `/api/teacher/*` (requires `TEACHER` role)  
✅ **Database**: Seeded with 15 classes, 450 students, 6 months of attendance  
✅ **Credentials**:
   - Admin: `admin@school.com` / `admin123`
   - Teachers: `{class-slug}-teacher@school.com` / `teacher123`
