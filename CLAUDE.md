# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Diamelle is a jewelry shop ERP system. It manages the full lifecycle of jewelry production: raw materials (gold, stones) → production orders (craftsmen, stone setters, polishers) → sales and invoicing.

## Commands

### Backend (NestJS — run from `backend/`)
```bash
npm run start:dev       # dev server with watch (port 3000)
npm run build           # compile to dist/
npm test                # unit tests (Jest, files matching *.spec.ts in src/)
npm run test:e2e        # NestJS integration tests (test/jest-e2e.json)
npm run lint            # ESLint + auto-fix
npm run format          # Prettier
```

Run a single unit test file:
```bash
npm test -- --testPathPattern=inventory
```

### Frontend (Angular — run from `frontend/`)
```bash
npm start               # ng serve (port 4200)
npm run build           # ng build
npm test                # vitest
```

### E2E Tests (Playwright — run from repo root)
```bash
npm run test:e2e        # headless Chromium (/usr/bin/chromium-browser)
npm run test:e2e:headed # headed
npm run test:e2e:ui     # Playwright UI mode
```

Playwright hits `http://localhost:4200` (frontend) and `http://localhost:3000` (backend). Both must be running before E2E tests.

## Architecture

### Backend (`backend/src/`)

Feature modules live under `modules/`. Each follows the NestJS pattern: `module → controller → service → entity`.

**Modules:** `auth`, `users`, `customers`, `suppliers`, `products`, `materials`, `stones`, `production`, `inventory`, `sales`, `invoices`, `upload`, `designations`

**Auth:** Passport local strategy for login, JWT strategy for all protected routes. `JwtAuthGuard` is applied per-controller. `@CurrentUser()` decorator injects the JWT payload.

**Database:** TypeORM with PostgreSQL. `DB_SYNCHRONIZE=true` in dev so schema is auto-migrated from entities. Production migrations are in `.sql` files at the repo root.

**File uploads:** Multer handles uploads; files served statically at `/uploads`. Image processing via `sharp`.

**Swagger:** Auto-generated at `http://localhost:3000/api/docs`.

### Domain Model

**Production flow:**
```
PENDING → IN_PRODUCTION → IN_SETTING → IN_POLISHING → COMPLETED
```
Each production order passes through three phases: `CREATION` (craftsman), `STONE_SETTING` (stone setter), `POLISHING` (polisher). Each phase dispatch is recorded in `PhaseHistory`.

**Inventory model:** Admin holds global stock of gold (in grams) and stones (in carats). Admins assign portions to individual workers via `UserInventory`. Usage is tracked in `PhaseHistory` — actual deduction from `UserInventory` rows does NOT happen on use (only on retrieval by admin).

**Gold normalization:** All gold quantities are normalized to 18K-equivalent carats when computing availability (`purity / 18 * grams`).

**Stones:** Two sub-types — `pierre` (individual stones, tracked by carat) and `lot` (grouped by `palier` tier).

**User roles:** `admin`, `manager`, `designer`, `craftsman`, `stone_setter`, `polisher`, `sales`, `accountant`. Non-admin users only see production orders where they are `currentHolder`.

### Frontend (`frontend/src/app/`)

Angular 21 standalone components throughout — no NgModules. All routes are lazy-loaded via `loadComponent`.

**Core services:**
- `ApiService` — thin HTTP wrapper over `environment.apiUrl` (`http://localhost:3000`)
- `AuthService` — JWT lifecycle: stores `access_token` + `current_user` in `localStorage`, exposes `currentUser$` BehaviorSubject
- `AuthInterceptor` — appends `Authorization: Bearer <token>` to every outgoing request

**UI:** PrimeNG v21 with the Lara preset theme.

**State:** NgRx store/effects/entity (imported but used selectively per feature).

### E2E Tests (`e2e/`)

Tests use a custom `ApiClient` class (`e2e/utils/helpers.ts`) that calls the backend REST API directly — they are API-level integration tests, not UI tests, despite using Playwright.

Default test credentials (must exist in the DB):
- `admin` / `admin123`
- `bijoutier` / `bijoutier123` (craftsman)
- `sertisseur` / `sertisseur123` (stone setter)
- `polisseur` / `polisseur123` (polisher)

### Environment

Backend reads `.env` in `backend/`. Key variables:
```
DB_HOST / DB_PORT / DB_NAME / DB_USER / DB_PASSWORD
DB_SYNCHRONIZE=true          # auto-sync schema in dev
JWT_SECRET / JWT_EXPIRE=1800s
UPLOAD_DIR=./uploads
```

Frontend environment is in `frontend/src/environments/environment.ts` — change `apiUrl` there if the backend moves.
