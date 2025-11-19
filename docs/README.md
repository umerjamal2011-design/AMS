# Documentation Map

Quick reference explaining each document in `docs/`, its purpose, status, and when to use it.

| File | Purpose | Status & Relevance | Linked Systems |
| --- | --- | --- | --- |
| `operations-handbook.md` | Complete runbook for TaleemX (domains, creds, local setup, tests, linting, deployment automation, verification). | **Authoritative / current.** Follow this first for day-to-day work, builds, and releases. | React SPA (`client/`), Laravel API (`laravel-api/`), Hostinger deployment script. |
| `deployment-hostinger.md` | Manual, step-by-step guide for deploying only the Laravel backend using FTP/SSH. | **Supplemental.** Still accurate, but partially superseded by the automated workflow in `operations-handbook.md`. Use it if you must perform manual uploads without the Python deploy script. | Laravel API on Hostinger, `.env.production`, manual artifact handling. |
| `laravel-migration-plan.md` | Historical notes mapping the legacy Node/Prisma API to the new Laravel implementation. | **Archived / read-only.** Represents the original migration checklist; most tasks are done. Keep for context on how features map between stacks. Do not follow for active work. | Legacy `server/` workspace, Laravel parity milestones. |

> Tip: If you add new guides, append them here with a short description and mark whether they are canonical or legacy so future maintainers (human or AI) can navigate quickly.
