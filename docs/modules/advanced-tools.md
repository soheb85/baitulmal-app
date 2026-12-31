# Module: Advanced tools

Menu: `/admin/advanced-tools`. Pages are in `src/app/admin/advanced-tools/<name>/page.tsx`, actions in `src/app/actions/admin/`. Meant for super admins.

**These tools skip normal validation and their changes are permanent. Take a backup first.** Every action and page requires `SUPER_ADMIN`.

| Route | Action file | What it does |
|---|---|---|
| `web-config` | `webConfigActions` | App settings, see below |
| `excel-builder` | `advancedExportActions` | Custom Excel report with chosen columns and styling |
| `excel-import` | `bulkImportAction` | Creates families from a spreadsheet. **Switched off** in `constants/features.ts`; not on the menu |
| `export-data` | `exportActions` | Full Excel backup |
| `restore-data` | `restoreActions` | Loads an export file and **overwrites** matching records |
| `direct-override` | `overrideAction` | Changes one field of one family |
| `bulk-override` | `bulkOverrideAction` | Changes one field for all matches, or adds a past ration year |
| `array-editor` | `arrayOperations` | Removes items from family, history, years or problems |
| `reset-queue` | `queueActions` | Clears stuck tokens for a date or one family |
| `fix-counter` | `queueActions` | Sets the last token number for a date |
| `find-duplicates` | `duplicateActions` | Finds shared mobile, Aadhaar, address or names; delete or blacklist |
| `super-center` | `superActions` | Query any collection, then update, delete or remove array items |
| `db-access` | `dbConsoleActions` | Raw find, count, `updateMany`, `deleteMany` |
| `bulk-delete` | `bulkDeleteActions` | Deletes selected families, or wipes all beneficiaries |

## App settings

Stored in `WebConfig`, read through `getSettings()` in `lib/settings.ts`, which the server actions use to enforce them. Screens ask `getAppStatus()`. They count only when `isActive` is true, which the first save sets.

| Setting | Effect |
|---|---|
| Check-in open | Off: `checkInBeneficiary` gives no new tokens. The queue can still be served |
| Tokens per day | No token above this number; 0 = no limit |
| New registrations open | Off: only admins can register families |
| Announcement | Shown on the home page to logged-in users |
| Maintenance mode | `readSession()` returns nobody except super admins, so every action refuses. Others see a closed screen |

## Building blocks (`components/admin/`)

`ToolPage` (frame with warning and result), `FamilyPicker` (search, then choose one family), `SelectList` (tick boxes, 20 per page), `RuleEditor` (search conditions), `FieldValueInput` (input that fits the field type), `ExcelFilePicker`, `ProblemList`, `SearchBox`. The fields the override tools can write are in `constants/overrideFields.ts`.

## Details

- **Excel import**: columns `Name`, `Male/Female`, `Mobile No.`, `Aadhaar No.`, `Address` (all required), `Area`, `Referred by` (or `Reffered by`), `Aid Date`, `Remarks`. `lib/importRow.ts` checks and cleans each row. The pincode is the last 6 digits of `Area`, otherwise 400024. Dates are Excel dates or DD/MM/YYYY; empty means today. Every row becomes an exception case. Rows with a registered Aadhaar or mobile number are skipped, so importing the same file twice is safe.
- **Restore** matches on `System ID`, then Aadhaar. It refuses files without the ration columns, and families with a ration newer than the backup. The registration date comes from "System Created At". Members are read from "Member Data (for Restore)"; editing "Detailed Family Members" in Excel changes nothing. Files made before 2026-12-31 lack that column and the approval columns: the family keeps what the app has, and a deleted family comes back without those details. Not restored: today's queue token, and the time of day of the cycle dates. Column names are in `constants/backup.ts`.
- **Cycle start date** in the override tools also sets the end date (3 years minus 45 days) and clears the extra year.
- **Dates in filters** use DD/MM/YYYY.
- **Super operations** converts typed values to the type the model gives the field (`castValue`).
- **Bulk override, select all** applies to every match, even beyond the 5000 shown. With fewer matches only the ticked families are changed.
- **SchemaGuideModal** is the field cheat sheet in bulk override, stored in `schemafields`.
- `constants/databaseSchema.ts` supplies the field lists for `super-center` and `/admin/migrate`.

## Related issues

See [KNOWN_ISSUES](../KNOWN_ISSUES.md).
