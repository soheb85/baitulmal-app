# Baitulmal App: session instructions

Next.js 16 + MongoDB app for running a masjid's Baitulmal: beneficiary families, yearly ration distribution, donation collections.

## Start of every session
1. Read `docs/README.md`, then `docs/PROJECT_OVERVIEW.md` and the top entries of `docs/CHANGELOG.md`.
2. Read the file in `docs/modules/` for the module you will work on.
3. Check `docs/KNOWN_ISSUES.md` before changing that module.

The docs describe the code as of their last update. If the code disagrees, trust the code and fix the doc.

## After every change
- Add an entry to `docs/CHANGELOG.md` (newest first).
- Update the matching `docs/modules/*.md`, plus `docs/DATA_MODEL.md` if a schema changed.
- Move fixed items in `docs/KNOWN_ISSUES.md` to its "Fixed" section; add newly found ones.

## Git rule
- **Do not commit or push until the user says "commit and push".**
- When they say it: create a **new branch**, commit there, and push that branch.

## Commands
- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: production build
- `npx tsc --noEmit` and `npm run lint`: checks (there are no automated tests)

## Care
- `.env.local` holds secrets. Do not read, edit or commit it. Variable names are in `docs/ARCHITECTURE.md`.
- The app holds real Aadhaar and mobile numbers. Never put real records in docs, logs or commits.
- Several admin tools delete or overwrite data in bulk. Do not run them against the live database to test.
