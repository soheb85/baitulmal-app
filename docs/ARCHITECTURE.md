# Architecture

## Stack

| Part | Technology |
|---|---|
| Framework | Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5 |
| Styling | Tailwind CSS 4, `lucide-react` icons, `next-themes` |
| Database | MongoDB through Mongoose 9, database name `baitulmal` |
| Auth | Database sessions with a token cookie, `bcryptjs` hashes, `nodemailer` (Gmail) for reset PINs |
| QR | `@yudiel/react-qr-scanner` to scan, `react-qr-code` to print |
| Files | `xlsx` (import, export, restore), `exceljs` (styled reports), `jspdf` + `jspdf-autotable` (PDF) |

## Folders

```
src/
  proxy.ts               Login redirect (Next.js 16 name for middleware)
  app/
    layout.tsx           Root layout: fonts, theme, AppShell
    page.tsx             Dashboard
    actions/             Server actions (all backend logic)
      admin/             Collections and advanced-tool actions
    admin/               Admin screens
    beneficiaries/       List, detail, edit
    distribution/        check-in, live-queue
    login/ register/ register-user/ verify/
  components/            Shared components: ui/ (general), layout/ (menu), admin/ (tools), home/ (charts), distribution/, beneficiary/, collections/, forms/
  constants/             databaseSchema.ts (field map for the tools), session.ts (cookie name), features.ts (import switch), backup.ts (backup columns), navigation.ts (menu), funds.ts, stock.ts (low stock limit), eligibility.ts (pincodes), verification.ts (authorities)
  hooks/                 useBackNavigation, useDebounce, useSavedState (filters kept until the tab closes)
  lib/                   auth, cycle (ration rules), queue (distribution day and tokens), settings (app settings), familyList (one page of families), searchQuery, pagination, reportPdf, beneficiaryInput, mongoose, logger, importRow (Excel import), utils
  models/                Mongoose schemas
```

## Request flow

1. `src/proxy.ts` lets `/`, `/login*` and `/register-user*` through. Other pages redirect to `/login` when the `session_token` cookie is missing. It checks only that the cookie exists; the real checks are in the actions.
2. Pages are mostly client components that call server actions directly. There are **no API routes**.
3. Each non-public action first calls `hasRole()`, then `connectDB()`, works through a Mongoose model, and returns `{ success, message, data? }`.
4. Changes call `logAction()` and `revalidatePath()`.

## Session

`src/lib/auth.ts` handles sessions. Login saves a `sessions` document and sets the httpOnly cookie `session_token`, a random token, for 6 hours. `readSession()` (or `getSession()` from client pages) looks up the token and reads the user fresh, so permission changes apply immediately.

**Every new server action must start with a role check**, because actions can be called directly from outside the screens:

```ts
if (!(await hasRole("ADMIN"))) return { success: false, message: NOT_ALLOWED };
```

| Level | Actions |
|---|---|
| Public | Login, logout, sign up, availability check, password reset, dashboard statistics |
| `USER` | Register, edit, list, search, check-in, distribute, renew, import past years, view stock |
| `ADMIN` | Approve and reject, reports, Smart Explorer |
| `SUPER_ADMIN` | Allow extra year, users, stock editing, audit, delete, migrations, all advanced tools |
| Collection flags | Collections |

Server pages that read the database directly must check too. Never add `"use server"` to `lib/auth.ts`.

## Conventions

- Start action files with `"use server"`; return a result object rather than throwing. (`migrationActions.ts` throws on unauthorized.)
- Convert documents before returning them to client components: `JSON.parse(JSON.stringify(doc))`.
- Navigate with `useBackNavigation(fallback)` and show `NavigationLoader` while `isNavigating`.
- Pages using `useSearchParams` are wrapped in `Suspense`.
- Pages fill the screen beside the menu and set their own width with `PageBody`. The login pages stay in a `max-w-md` column.
- Lists are paged on the server: `readPaging()` checks the numbers, and typed text goes through `lib/searchQuery.ts`, never straight into a `$regex`.
- Mongoose fails on `$expr` with `$size` in a filter. Use `"list.2": { $exists: true }` for "at least 3".
- Dates display with `en-IN`. The import alias is `@/` for `src/`.

**When adding a beneficiary field**, update: the `Beneficiary` model, `constants/databaseSchema.ts`, `RegisterForm` with the list in `lib/beneficiaryInput.ts`, the detail views, `exportActions.ts` with `restoreActions.ts`, the override field lists, and `schemaGuideActions.ts`.

## Environment variables (`.env.local`, never committed)

| Name | Used for |
|---|---|
| `MONGODB_URI` | Database connection |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail account that sends reset PINs |

`NODE_ENV` is also read, to mark the cookie `secure` in production.

## Running

`npm install`, then `npm run dev`. `next.config.ts` allows dev access from `localhost:3000` and `192.168.0.101:3000`; change the IP to test from a phone on another network. If MongoDB is unreachable, `connectDB` exits the whole process.

There are no automated tests. Baseline on 2026-12-30: `tsc --noEmit` clean, ESLint 0 errors and 0 warnings.
