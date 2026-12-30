# Module: Migration and backups

Screen: `/admin/migrate` in `src/app/admin/migrate/page.tsx`. Actions: `migrationActions.ts`. The page and every action check for SUPER_ADMIN on the server.

## Migrate

Adds or removes a field on **every** document of a collection.

- Value types: string, number, boolean, JSON, date (null, now, or a chosen date).
- A backup is made first by default.
- Dotted paths work. When `databaseSchema.ts` lists the root as an array of objects, `$[]` is inserted: `pastCycles.note` becomes `pastCycles.$[].note`.
- **"Add" overwrites existing values.** It uses `$set` on all documents, not only those missing the field.

## Backups

`<collection>_backup_<timestamp>` collections in the same database. You can list, restore or delete them.

- Restore deletes the current data and then copies the backup in, without a transaction. Take a fresh backup first.
- These backups live in the same database, so they do not protect against losing it.

