# Module: Reports, inventory, audit

## Reports: `/admin/reports`

Files: `src/app/admin/reports/page.tsx`, `actions/reportActions.ts`, `lib/reportPdf.ts`.

- **Distribution log**: families with a `distributionHistory` date in the range, sorted by token.
- **Master list**: filtered by status, sorted by name, with ration history.
- Both filter by gender, housing and area.
- Preview (paged; "select all" covers every page), tick the rows to include, then download a landscape PDF. Mobile and Aadhaar are masked in the PDF by default; the name can be hidden too.
- Masking happens in the browser, so the server still sends full numbers.
- If a family has two entries in the date range, only the first is shown.

## Inventory: `/admin/inventory`

Files: `src/app/admin/inventory/page.tsx`, `actions/inventoryActions.ts`.

One stock figure for `RATION_KIT`. The page lets only SUPER_ADMIN edit, and warns below 50 (`LOW_STOCK` in `constants/stock.ts`, also used by the home page). Each distribution subtracts 1. If the document does not exist yet, distributions do not create it.

## Audit: `/admin/audit`

Files: `src/app/admin/audit/page.tsx`, `actions/auditActions.ts`, `lib/logger.ts`.

For SUPER_ADMIN (checked on the server). Paged, with search and an action filter. Entries are deleted after 10 days.

`logAction(action, beneficiaryName, details)` writes nothing when there is no session. Actions in use: REGISTRATION, UPDATE_PROFILE, DELETE_RECORD, STATUS_CHANGE, CHECK_IN, DISTRIBUTION, RE_VERIFY, EXTRA_YEAR, LEGACY_SYNC, STOCK_UPDATE, SUPER_ADMIN_OVERRIDE, BULK_OVERRIDE, BULK_DELETE, DATABASE_WIPE, BULK_IMPORT, DATABASE_EXPORT, DATABASE_RESTORE, DUPLICATE_RESOLVED, QUEUE_RESET, COUNTER_FIX, UPDATE_WEB_CONFIG, DB_CONSOLE.

**Not logged**: collections, user management, Super Operations, the array editor, migrations and backups.
