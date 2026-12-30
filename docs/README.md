# Project documentation

Start here. These files give a new session (or a new developer) the full context of the project.

| File | What it covers |
|---|---|
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) | What the app does, roles, business rules, all screens |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Tech stack, folder structure, request flow, conventions, environment variables |
| [DATA_MODEL.md](DATA_MODEL.md) | Every MongoDB collection and field |
| [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Bugs, security gaps and unfinished parts |
| [CHANGELOG.md](CHANGELOG.md) | History of changes, newest first |

## Modules

| Module | Screens |
|---|---|
| [Auth and users](modules/auth-and-users.md) | `/login`, `/login/forget-password`, `/register-user`, `/admin/users` |
| [Dashboard](modules/dashboard.md) | `/` |
| [Beneficiaries](modules/beneficiaries.md) | `/register`, `/beneficiaries`, `/beneficiaries/[id]`, `/beneficiaries/[id]/edit` |
| [Verification and search](modules/verification-and-search.md) | `/verify`, `/admin/master-search`, `/admin/smart-explorer` |
| [Distribution](modules/distribution.md) | `/distribution/check-in`, `/distribution/live-queue` |
| [Collections](modules/collections.md) | `/admin/collections`, `.../submit`, `.../approve` |
| [Reports, inventory, audit](modules/reports-inventory-audit.md) | `/admin/reports`, `/admin/inventory`, `/admin/audit` |
| [Advanced tools](modules/advanced-tools.md) | `/admin/advanced-tools/*` |
| [Migration and backups](modules/migration-and-backups.md) | `/admin/migrate` |
| [Shared UI](modules/shared-ui.md) | Layout, theme, navigation, loaders |

## Keeping the docs current

With every code change: add a `CHANGELOG.md` entry, update the module file, and update `DATA_MODEL.md` / `KNOWN_ISSUES.md` when they are affected.

## Git rule

No commit or push until the owner says "commit and push". Then create a new branch, commit, and push that branch.
