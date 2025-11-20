# AMS – Attendance Management System

AMS is the TaleemX monorepo that contains the React SPA, the production Laravel API, and the legacy Node/Prisma backend (kept for reference). This README focuses on the current day-to-day workflow so a fresh clone can be running in minutes.

## Repository Layout

| Path | Description | Status |
| --- | --- | --- |
| `client/` | Vite + React + TypeScript + Tailwind SPA. Talks to `/api` via axios with credentials. | Active |
| `laravel-api/` | Laravel 12 backend (PHP 8.2). Runs locally via `php artisan serve` and in production on Hostinger. | Active |
| `server/` | Original Express + Prisma API. Use only for historical comparison or tests. | Legacy |
| `docs/` | Operations handbook, Hostinger deployment notes, migration plan, docs index. | Active |
| `scripts/deploy_hostinger.py` | SSH deployer that uploads archives and runs artisan tasks on Hostinger. | Active |

> Need more context? `docs/README.md` explains every document and whether it’s authoritative or archival.

## Prerequisites

- Node.js ≥ 18.18 and npm ≥ 9
- PHP ≥ 8.2 and Composer
- Git Bash or PowerShell (Windows) / any shell (macOS/Linux)
- Optional: Python 3.11+ if you want to run the automated Hostinger deploy script

## Quick Start (Windows) – `start.bat`

`start.bat` is the zero-config bootstrap for the Express/Prisma API (`server/`) plus the Vite client (`client/`) that we use for QA smoke tests. It prefers PowerShell 7 (`pwsh`) but automatically falls back to the Windows PowerShell that ships with Windows 11, so no extra installs are required on a stock machine. From a completely fresh clone it will:

1. Check that `node`, `npm`, `npx`, and `pwsh` are on `PATH`.
2. Run `npm install --workspaces` the first time so both workspaces have dependencies.
3. Copy `server/.env.example` to `.env` (if needed) and call `scripts/normalize-server-env.ps1` to backfill defaults and generate strong JWT secrets.
4. Create `client/.env` with `VITE_API_BASE_URL=http://localhost:4000/api` whenever it’s missing.
5. Ensure `server/prisma/dev.db` exists, run `npx prisma generate`, and execute `npm run migrate --workspace server` followed by `npm run seed --workspace server` to hydrate the SQLite database with QA fixtures.
6. Launch two PowerShell windows (`npm run dev` inside `server/` and `client/`), wait a few seconds, and open `http://localhost:5173` in your default browser.

Everything it creates (`node_modules`, env files, Prisma db) is already gitignored, so cloning + running `start.bat` is all you need for a local QA environment. Need the Laravel API instead? Jump to the manual steps below.

## Manual Local Setup (Laravel API + React)

```bash
# 1. Install JS dependencies
npm install

# 2. Install Laravel dependencies
cd laravel-api
composer install

# 3. Create env + key (once per machine)
cp .env.example .env          # use `copy` on Windows
php artisan key:generate

# 4. Prepare SQLite DB and seed data
touch database/database.sqlite   # `type nul >` on Windows
php artisan migrate --seed

# 5. Run the services (two terminals)
php artisan serve --host=127.0.0.1 --port=4000
cd .. && npm run dev --workspace client
```

Set `client/.env.local` if you want to override the API origin (defaults to `/api`, which becomes `http://localhost:4000/api` when running through Vite).

### Node/Prisma API (QA / Legacy)

Need the Express server that powers the quick QA stack (the same one `start.bat` starts)?

```powershell
npm run dev --workspace server
```

It also binds to `http://localhost:4000`, so don’t run it at the same time as the Laravel API.

## Tests & Linting

```powershell
npm run test --workspace client        # Vitest (frontend)
php artisan test --working-dir laravel-api
npm run test --workspace server        # Legacy API

npm run lint --workspaces              # ESLint (client + server)
npm run format --workspaces            # Prettier check
cd laravel-api && ./vendor/bin/pint   # Laravel Pint
```

## Deployment Overview

1. Build artifacts:
	```powershell
	npm run build --workspace client
	tar -czf deploy/client-dist.tar.gz -C client/dist .

	composer install --no-dev --optimize-autoloader --working-dir laravel-api
	php laravel-api/artisan config:cache
	tar -czf deploy/laravel-api-prod.tar.gz -C laravel-api .
	```
2. Deploy via SSH:
	```powershell
	.\.venv\Scripts\python.exe scripts\deploy_hostinger.py \
	  --host 145.79.28.24 --port 65002 \
	  --username u836285457 --password "Makemerich100%"
	```

All verification steps, manual fallbacks, and server credentials live in `docs/operations-handbook.md` (authoritative) and `docs/deployment-hostinger.md` (manual reference).

## Reference Accounts (seeded)

- Admin: `admin@school.com` / `admin123`
- Teacher: `{class}-teacher@school.com` / `teacher123` (e.g., `play-group-teacher@school.com`)

Keep this README in sync with any new workflows, and update `docs/README.md` if you add more reference material.
