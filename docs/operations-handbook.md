# AMS Operations Handbook

Comprehensive reference for maintaining TaleemX (Attendance Management System) across the Vite frontend (`taleemx.org`) and Laravel backend (`api.taleemx.org`). Use this file as the single source of truth for domains, credentials, deployment rituals, and validation steps.

---

## 1. Domains & Hosting
- **Primary site**: `https://taleemx.org` (React SPA, built with Vite).
- **API subdomain**: `https://api.taleemx.org` (Laravel 12 backend, PHP 8.2).
- **Hostinger account**: `u836285457` on Premium Web Hosting.
- **Document roots**:
  - Web root: `/home/u836285457/domains/taleemx.org/public_html`.
  - API root: `/home/u836285457/domains/taleemx.org/public_html/api` (points to Laravel `public/`).
- **Deployment staging dir**: `/home/u836285457/deploy` (archives unpack here before copying into place).

## 2. Access & Credentials
> ⚠️ Sensitive information below—rotate immediately if exposed beyond trusted teammates.

| Purpose | Value |
|---|---|
| SSH host | `145.79.28.24` |
| SSH port | `65002` |
| Username | `u836285457` |
| Password | `Makemerich100%` |
| Quick login | `ssh -p 65002 u836285457@145.79.28.24` |

- These credentials are stored (per user request) in the git-ignored file `tools/hostinger-cli/config.local.json`. Delete this file or rotate the password if compromise is suspected.
- Recommended hardening (planned): create SSH key pair, upload public key via hPanel → Advanced → SSH Access, then disable password auth.

## 3. Technology Stack
### Frontend (`client/`)
- React 18 + Vite + TypeScript + Tailwind CSS.
- Builds to static assets served from Hostinger web root.
- Production env: `client/.env.production` → `VITE_API_BASE_URL=https://api.taleemx.org/api`.

### Backend (`laravel-api/`)
- Laravel 12, PHP 8.2, MySQL (Hostinger managed).
- Production env template: `laravel-api/.env.production` (contains DB creds, JWT secrets, cookie settings).
- Custom CORS config: `laravel-api/config/cors.php` enumerates `https://taleemx.org` origins and enables `supports_credentials` for axios `withCredentials` requests.
- Seeds: `Database\Seeders\InitialDataSeeder` loads admin + teachers + students + attendance history.

### Legacy Node API (`server/`)
- Still present for local dev history (Express + Prisma + SQLite) but **not** deployed.

## 4. Local Development Setup
### Prerequisites
- Node.js 18.18+ and npm 9+ (workspace scripts rely on modern features).
- PHP 8.2 + Composer (Laravel API).
- SQLite (bundled) or MySQL for optional local parity.
- Python 3.11+ (only required for the deployment helper script).

### Step-by-step (Laravel API + React client)
1. **Clone & install JS deps**
   ```powershell
   git clone https://github.com/umerjamal2011-design/AMS.git
   cd AMS
   npm install
   ```
2. **Set up Laravel API**
   ```powershell
   cd laravel-api
   composer install
   copy .env.example .env              # or cp on macOS/Linux
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve --port=4000
   ```
   - Defaults to SQLite (`database/database.sqlite`). Override DB settings in `.env` if you want MySQL locally.
   - Ensure `FRONTEND_URL=http://localhost:5173` while developing.
3. **Set up Vite client** (in another terminal)
   ```powershell
   cd client
   copy .env.example .env  # if you need overrides; optional
   # Ensure VITE_API_BASE_URL matches local API
   echo VITE_API_BASE_URL=http://localhost:4000/api > .env.local
   npm run dev
   ```
   The SPA runs at `http://localhost:5173` and proxies API calls to the Laravel server.
4. **Optional legacy Node backend**
   - The `server/` workspace hosts the original Express API. Run `npm run dev --workspace server` if you still need it for comparisons.

### One-click Windows bootstrap (`start.bat`)
- `start.bat` (repo root) installs npm deps, ensures Prisma migrations/seeds for the legacy Node API, and launches both the Express backend and Vite dev server.
- Use it when you want to replicate the historical stack quickly. For Laravel work, prefer the manual steps above.

## 5. Running Tests
- **Frontend (client)**
  ```powershell
  npm run test --workspace client        # Vitest watch mode
  npm run coverage --workspace client    # coverage report
  ```
- **Laravel API**
  ```powershell
  cd laravel-api
  php artisan test
  ```
  Use `php artisan test --filter=AuthTest` to target suites.
- **Legacy Node API**
  ```powershell
  npm run test --workspace server
  ```
- **Root shortcut**: `npm run test` executes the `test` script inside each workspace sequentially.

## 6. Code Style & Linting
- **All workspaces**
  ```powershell
  npm run lint --workspaces       # eslint for client + server
  npm run format --workspaces     # prettier checks
  ```
- **Client-specific**
  ```powershell
  npm run lint --workspace client
  npm run format:write --workspace client
  ```
- **Server-specific**
  ```powershell
  npm run lint --workspace server
  npm run format:write --workspace server
  ```
- **Laravel API (PHP)**
  ```powershell
  cd laravel-api
  ./vendor/bin/pint            # dry run
  ./vendor/bin/pint --fix      # auto-fix style issues
  ```

## 7. Deployment Workflow
Automation script: `scripts/deploy_hostinger.py` (Paramiko-based) performs the entire release.

Prereqs (local machine):
- Python 3.11+ inside `.venv` (`.venv\Scripts\activate`).
- Archives in `deploy/`:
  - `client-dist.tar.gz` – produced via `npm run build --workspace client` then `tar -czf deploy/client-dist.tar.gz -C client/dist .`.
  - `laravel-api-prod.tar.gz` – produced via `tar -czf deploy/laravel-api-prod.tar.gz -C laravel-api .` after running `composer install --no-dev`, clearing caches, etc.

Run deployment:
```powershell
.\.venv\Scripts\python.exe scripts\deploy_hostinger.py \
  --host 145.79.28.24 \
  --port 65002 \
  --username u836285457 \
  --password "Makemerich100%"
```

What the script does remotely:
1. Uploads both archives to `/home/u836285457/deploy`.
2. Unpacks backend archive into `/home/u836285457/deploy/laravel-api-release`.
3. Wipes `public_html/api`, copies new release, and writes `.env.production` → `.env`.
4. Runs `php artisan migrate --force`, `php artisan db:seed --force`.
5. Runs `php artisan storage:link` (Hostinger lacks `exec`, so our script manually mirrors `storage/app/public` into `public/storage` afterward).
6. Sets `storage` + `bootstrap/cache` permissions to `775`.
7. Unpacks frontend archive and replaces everything under `public_html` except the `api/` folder.

## 8. Environment & Secrets
- **Database**: `mysql.hostinger.com`, DB `u836285457_ams`, user `u836285457_ams`, password `Makemerich100%` (stored in `.env.production`).
- **JWT**: secrets defined in `.env.production` (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`).
- **Cookies**: refresh token cookie name `refreshToken`, scoped to `.taleemx.org`, `HttpOnly`, `Secure` (set in `AuthController`).
- **Sessions/cache/queue**: Database drivers; migrations provision the necessary tables automatically.

## 9. Verification Checklist
After every deploy run:
1. **CORS preflight**:
   ```powershell
   curl -i https://api.taleemx.org/api/auth/login \\
     -H "Origin: https://taleemx.org" \\
     -H "Content-Type: application/json" \\
     -d "{\"email\":\"admin@school.com\",\"password\":\"admin123\"}"
   ```
   Expect `Access-Control-Allow-Origin: https://taleemx.org` + `Access-Control-Allow-Credentials: true`.
2. **SPA login**: Use browser DevTools → Network to confirm `POST /api/auth/login` returns 200 and sets the refresh cookie.
3. **Admin dashboard**: Access `https://taleemx.org/admin` (or dedicated route) with `admin@school.com / admin123`. Check that stats, class lists, and attendance tables load.
4. **Teacher workflow**: Login as `play-group-teacher@school.com / teacher123`, submit a draft, verify history listing.
5. **Database health**: `php artisan migrate:status` (or inspect `storage/logs/laravel.log` for errors) via SSH.

## 10. Server Layout & Notes
```
/home/u836285457/
├── deploy/                         # temp upload location (safe to delete between releases)
│   ├── client-dist.tar.gz
│   └── laravel-api-prod.tar.gz
└── domains/taleemx.org/public_html
    ├── index.html (SPA entry)
    ├── assets/** (Vite build artifacts)
    └── api/
        ├── app/
        ├── bootstrap/
        ├── public/               # Hostinger points API subdomain here
        ├── storage/              # contains mirrored public files; symlink unsupported
        └── .env                  # copied from .env.production each deploy
```
- Hostinger blocks native `ln -s` (no `exec`); ignore `Call to undefined function Illuminate\Filesystem\exec()` warnings—public files are copied manually right after.
- Downloads/uploads should use SSH or SFTP to avoid inconsistent permissions.

## 11. How to Use SSH for Maintenance
1. `ssh -p 65002 u836285457@145.79.28.24` (enter password when prompted).
2. Navigate to the project:
   ```bash
   cd /home/u836285457/domains/taleemx.org/public_html/api
   php artisan tinker
   ```
3. Typical tasks:
   - Clear caches: `php artisan config:clear && php artisan config:cache`.
   - Inspect logs: `tail -f storage/logs/laravel.log`.
   - Run migrations manually: `php artisan migrate --force`.
   - Sync storage if needed: `cp -a storage/app/public/. public/storage/`.

## 12. Frontend & Backend Coupling
- `client/src/services/api.ts` reads `import.meta.env.VITE_API_BASE_URL` (defaults to `/api` for local dev, production uses absolute URL).
- Axios is configured with `withCredentials = true`, so backend must respond with explicit origin + credentials headers (handled by `config/cors.php`).
- Refresh token lives in an HTTP-only cookie; the SPA relies on `/api/auth/refresh` to obtain new access tokens.

## 13. Reference Accounts
| Role | Email | Password |
|---|---|---|
| Admin | `admin@school.com` | `admin123` |
| Teacher (Play Group) | `play-group-teacher@school.com` | `teacher123` |
| Additional teachers | `{class-slug}-teacher@school.com` | `teacher123` |

## 14. Outstanding Improvements
- [ ] Automate archive creation (npm script + composer prod build) prior to running `deploy_hostinger.py`.
- [ ] Implement SSH key authentication + disable password login on Hostinger.
- [ ] Add health-check endpoint monitoring (e.g., UptimeRobot hitting `https://api.taleemx.org/api/auth/me`).
- [ ] Integrate log shipping or scheduled `mysqldump` backups.

---
Keep this document updated whenever domains, credentials, or deployment procedures change so new contributors (human or AI) can onboard instantly.
