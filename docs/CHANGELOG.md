# Changelog

Newest first. Add an entry for every change:

```
## YYYY-MM-DD: short title
- What changed and why (files)
- Status: not committed | committed on <branch>
```

---

## 2026-12-31: One ration per Ramzan instead of per calendar year, restore keeps the registration date
Asked for by the owner. The rule itself is unchanged: 3 Ramzans, 1 more if a super admin allows it, then re-verification for 3 more.
- **Ramzan number**: `getRationYear` in `lib/cycle.ts` gives every Ramzan its own number and replaces the calendar year in check-in, "Mark Given", family list, profile, home chart and bulk change (B33). Existing records stay valid. See [distribution](modules/distribution.md#ramzan-number).
- **Texts**: "Ration Collected for Ramzan 2027" instead of "for 2027". The master list report shows the stored Ramzan number instead of the year of the date.
- **Restore** brings back the registration date from "System Created At" (B30). Restoring an existing family also corrects a date that the old bug had changed. A file without the column still works.
- **Complete Excel backup** (B32): new columns "Member Data (for Restore)", "Approved By", "Approved At" and "Registered By", and problems one per line. Older files still work, and no longer empty the member details of families that are in the app.
- **Tested**: the rule for every day from 2020 to 2040 and 353 registration dates, and on a separate copy with made-up families and the clock set to December 2030, January 2031 and December 2031. The 375 existing browser checks and 21 new ones, then for B32 the tool and restore checks again and 8 new ones that compare every field.
- Status: committed on redesign-and-security-fixes. No new packages, no change to stored data.

## 2026-12-30: New look for the whole app, quick search, new home page
Asked for by the owner ("more advanced and modern UI"). Rules for giving rations, approvals and rights are unchanged.
- **Colours and depth**: own green and gray in `globals.css`, a gold accent, soft shadows, a green-black dark mode. All screens get it through the shared parts. See [shared UI](modules/shared-ui.md#style).
- **Quick search** (`components/layout/QuickSearch.tsx`): Ctrl+K or the search button, for screens and families.
- **Home page**: today's distribution, a list of what needs attention, and two charts. `getHomeData` replaces `getDashboardStats`, `getCycleStats` and `getPendingUsersCount`. The links to the other screens are now only in the menu and quick search. Visitors see a welcome page instead of empty figures. See [dashboard](modules/dashboard.md).
- **Queue**: the next token is shown large on top (`components/distribution/QueueCard.tsx`). **Check-in**: the token looks like a ticket.
- **Families**: initials, and rations as dots, in the list, profile and check-in.
- **Smaller**: login beside a green panel on computers, small boxes slide up from the bottom on phones, a page outline instead of the full-screen spinner, fund colours that colour-blind people can tell apart.
- **Fixed**: B31. **Found, not fixed**: B30.
- **Tested** on a separate copy with made-up families: the 335 existing browser checks, and 40 new ones for the home figures, quick search, queue and visitors.
- Status: committed on redesign-and-security-fixes. No new packages.

## 2026-12-30: Excel import repaired, clean-up
Asked for by the owner.
- **Excel import** repaired and redesigned (B15, B18, B28). It **stays switched off** (`LEGACY_IMPORT_ENABLED`), because all old data is imported.
- **Uploads up to 10 MB** (`serverActions.bodySizeLimit` in `next.config.ts`). The default of 1 MB would have refused a large backup, and the restore page would have kept loading without a message (B29).
- **Home page numbers**: `getCycleStats` and `getDashboardStats` now need a login (S9).
- **Removed packages**: `next-auth`, `@types/next-auth`, `html5-qrcode`, `multer`.
- **Removed code**: `lib/migration-util.ts`, `utils/dbHelpers.ts`, `lib/serverCache.ts`, the actions `getPendingUsers`, `approveUser`, `updateUserRole` and `getDistinctOptions`, a second copy of `checkAvailability`, commented-out code, and the five sample icons of Next.js in `public/`. Nothing used them.
- `README.md` describes this app instead of the Next.js template. Lint shows 0 errors and 0 warnings.
- **Tested** on a separate copy with made-up families and a fresh `npm ci`: the 335 existing browser checks, and 20 new ones for the import and files over 1 MB.
- Status: not committed. Run `npm install` and restart `npm run dev` after getting this change.

## 2026-12-30: Admin tools redesign, working app settings, admin-only decisions
Asked for by the owner.
- **Check-in note** clears after each token and when another family is opened (B19).
- **Approve and block** need ADMIN (S8). Volunteers can still look up a family in Verify, but see no buttons. Re-verification stays open to volunteers.
- **App settings** (`/admin/advanced-tools/web-config`) now work: check-in open or closed, tokens per day, new registrations, maintenance mode, announcement. See [advanced tools](modules/advanced-tools.md). Values saved earlier are ignored until the page is saved once. "Active distribution year" is removed from the page: the app always uses the calendar year. New field `WebConfig.isActive`.
- **Redesigned**: 13 advanced tools, `/admin/migrate`, the field guide. New shared parts in `components/admin/`. The switched-off Excel import followed in the entry above.
- **Fixed in the tools**: B16, B23 to B27. `/admin/migrate` now sends everyone but super admins home.
- **Safer**: every bulk action says what it changes and how many records before it runs. The database console counts first; restoring an Excel backup now asks first.
- **Excel builder** colours blocked families red and exceptions yellow; the page said so before, but it did not happen.
- **Tested** on a separate copy with a temporary database and made-up families: 335 browser checks (features, all tools, settings, 32 screens at three sizes). Type check, lint and build pass. Not tested: the camera scan, printing, a real iPhone.
- Status: not committed. Restart `npm run dev` after getting this change, because a model changed.

## 2026-12-30: Redesign, part 3: all remaining main screens, computer layout, pagination
- Business rules are unchanged. No schema change and no new package.
- **Layout**: the app now uses the whole screen on a computer, with a side menu. Phones get a bottom bar (Home, Check-In, Queue, Families, Menu). See `AppShell.tsx` and `constants/navigation.ts`.
- **Rebuilt**: home, check-in, live queue, families list, profile, register and edit, verify, master search, Smart Explorer, stock, users, audit, reports, the three collection pages, the advanced tools menu.
- The individual advanced tools and `/admin/migrate` followed in the entry above.
- **Pagination**: families, master search, Smart Explorer, audit and challans load one page at a time from the server. Queue, users, approvals and the report preview are split into pages in the browser.
- **Families**: the counts cover all families, not only the loaded rows. New filters "In queue today" and "Re-verification due". Back returns to the same page and search.
- **Register and edit**: four steps, each checked before the next. Members can be edited, and "Lives with the family" can be set. Cancelling an edit returns to the profile instead of home.
- **Queue**: find a family by token, name or mobile; shows the kits in stock.
- **Collections**: every challan can be opened. The approver sees the single receipts.
- **Fixed**: B14, B20 to B22. The Smart Explorer value "Pending / Expired" is replaced by a "Verification" filter.
- **Tools menu**: "Bulk Area Actions" removed (it never existed); "Full backup" added (the page existed without a link).
- **Tested** on a separate copy with a temporary database and made-up families: 92 browser checks of lists, distribution, registration, verify, collections, users, audit, reports and stock, plus 19 screens at three sizes. Type check, lint (0 errors, 32 warnings) and build pass. Not tested: the camera scan, printing the ration card, a real iPhone.
- Status: not committed.

## 2026-12-29: Redesign, part 2: in-app messages, check-in and live queue
- All browser pop-ups (`alert`, `confirm`) in the app are replaced by in-app messages and confirm boxes: `Feedback.tsx`, `Modal.tsx`.
- "Trusty" on the login page is now "Trustee".
- Check-in and live queue rebuilt from shared parts. Rules and server actions are unchanged.
- Check-in: the result is at the top instead of below all the details. Two small additions: a failed renewal now shows its reason (it was silent), and the page scrolls up to show the new token.
- Queue: larger token number, note and "Mark Given" button.
- New shared parts: `PageHeader`, `Card`, `DetailRow`, `Notice`, `QrScanner`, `FamilySearch`, `FamilyDetails`, `lib/format.ts`.
- Found, not changed: B19.
- Tested: 55 browser checks of both stations and the confirm boxes, 49 of login and home, plus the earlier 598, 36, 25, 21 and 33, all pass. Type check, lint and build pass. The camera scan itself was not tested.
- Status: not committed.

## 2026-12-29: Redesign, part 1: shared base, login, sign up, forgot password, home
- Appearance and structure only; no change to rules, permissions or server actions.
- Fixed for every screen in `globals.css` and `layout.tsx`: the theme button had no effect, the fonts never loaded (everything was Arial), entry animations never ran, and borders without a colour were black.
- New shared components: `Button`, `IconButton`, `TextField`, `MenuCard`, `AuthLayout`.
- Home: distribution first, then families, collections, cycle and admin tools. Every menu entry and who sees it is unchanged.
- Fields have visible labels, larger text, a show/hide password button and support for saved passwords.
- Next modules: distribution, beneficiaries, verification and search, collections, admin pages, advanced tools.
- Tested: 49 checks in a real browser, plus the earlier 598, 36, 25, 21 and 33, all pass. Type check, lint and build pass.
- Status: not committed.

## 2026-12-29: Eight smaller bugs (B2, B3, B7, B8, B10 to B13)
- Approval adds its line to the comments instead of replacing them.
- `createdBy` is the logged-in user's name. Families registered earlier still show "Admin".
- Master search finds names and notes through a new action, `searchByNameOrNotes`, and lists up to 30 matches. Check-in and verify still use only mobile, Aadhaar and QR, so nobody is picked by name by mistake.
- "Click to register" fills in the mobile number, Aadhaar number or name.
- The form offers Divorced, Others and Wife. A wife counts under other dependents.
- Challan `notes` are saved. Challan numbers come from the counter `challan-YYYYMMDD` and are never reused, so gaps are normal after a deletion.
- The Collections card is outside the admin section, for anyone with collection access.
- Tested on temporary databases: 33 new checks, plus the earlier 598, 36, 25 and 21, all pass. Type check, lint and build pass. The Collections card and the results list were not checked in a browser.
- Status: not committed.

## 2026-12-29: Old tokens expire; Excel backup keeps ration years
- An unserved token from an earlier day no longer blocks check-in: it is replaced by a new token, no ration is counted, and the audit log notes it (fixes B4). Rule in `lib/queue.ts`. Search shows such a family as not checked in.
- The Excel export has two new columns, "Ration Years (This Cycle)" and "Past Cycles" (`constants/backup.ts`), and restore reads them (fixes B17).
- Restore refuses a whole file without those columns, so **exports made before this change no longer restore**. It also refuses a family that has taken a ration missing from the backup.
- Ration dates in the export are now ISO dates. They used the server's local style, which restore read wrongly or not at all.
- The restore page shows the error when a file is refused, instead of "Restore Complete".
- Tested on temporary databases: 21 new checks, plus the earlier 25, 36 and 592, all pass. Type check, lint and build pass.
- Status: not committed.

## 2026-12-29: Double distribution, login limit, queue test text
- `markDistributed` checks and saves in one database step (fixes B5): only a family in the queue, once per year. Stock stops at 0. If another phone already served the family, the page says so and refreshes.
- The current year is read on each request, so a server running over New Year no longer uses the old year.
- Login allows 10 attempts per account in 15 minutes (fixes S6). A correct login or a password reset clears the count. New user fields `loginAttempts`, `loginWindowEnd`.
- The live queue shows a note only when there is one (fixes B6).
- B9 was tested and is not a bug.
- Tested on temporary databases: 25 new checks (11 failed before the fix), 36 cycle checks and 592 security checks passed. Type check, lint and build pass.
- Status: not committed.

## 2026-12-29: Imported years count; importing switched off
- Owner's decision: records kept in Excel before the app count towards the 3 rations. The limit now uses every year in `distributedYears` (`lib/cycle.ts`).
- A family with 3 or more recorded years must be re-verified before its next ration. With more than 3, the extra year is refused.
- All old data is imported, so "Import Past Records" and "Bulk Excel Import" are off, on screen and on the server. Switch: `LEGACY_IMPORT_ENABLED` in `constants/features.ts`. Backup restore still works.
- Tested on temporary databases: 36 cycle checks and 592 security checks passed. Type check, lint and build pass.
- Status: not committed.

## 2026-12-29: Three Ramzans per verification, with an extra-year option
- Owner's decision: a new family gets 3 Ramzans, not 4. A super admin can allow one more year.
- All cycle rules are in `lib/cycle.ts`. New registrations and Excel imports now end after 3 years minus 45 days (fixes B1). Check-in also refuses once 3 rations are taken in the current cycle.
- New action `allowExtraYear` and "Allow Next Year Also" button (`ExtraYearButton.tsx`) on the family profile, and at check-in when the cycle is completed. New fields `verificationCycle.extraYear` and `extraYearBy`, also in export and restore.
- Register and edit save only the form's own fields (`lib/beneficiaryInput.ts`, fixes S7), so the super admin rule cannot be bypassed.
- Existing records were not changed.
- Tested on temporary databases: 30 cycle checks and 592 security checks passed. Type check, lint and build pass.
- Status: not committed.

## 2026-12-29: Security fixes (S1 to S5)
- Sessions are stored in the database (`models/Session.ts`); the cookie `session_token` holds only a random token. Everyone must log in again once after this is deployed.
- New `lib/auth.ts` with `hasRole()`, called first in every non-public server action. Beneficiary detail and edit pages check it too, and `/admin` and `/admin/advanced-tools` have guard layouts.
- Role changes, revoked approval and deleted users take effect immediately.
- Reset PIN: secure random number, 5 attempts per 15 minutes, input checks, and all devices are logged out after a reset. New user field `resetAttempts`.
- `rejectChallan` requires `canApproveCollection`. `checkAvailability` accepts only username or email.
- Tested against a temporary database with fake data: 582 checks passed. Type check, lint and build pass.
- Status: not committed.

## 2026-12-29: Project documentation
- Added `CLAUDE.md` and the `docs/` folder: overview, architecture, data model, known issues, and one file per module.
- No application code changed.
- Status: not committed.
- Already in the working tree before this work: a modified `package-lock.json` (extra entries under `@types/next-auth`) and an untracked `.idea/` folder.

---

# History before the docs (from git)

Summaries are based on commit messages and the files each commit touched.

| Date | Commit | Change |
|---|---|---|
| 2026-03-14 | 4fc5229 | Reports: new filters, preview and row selection; master search update |
| 2026-03-14 | 1059f48 | Check-in page update |
| 2026-03-13 | 8b6f0a1 | Master search added; `pastCycles` and approval fields; approve/reject rewrite; migration tool update |
| 2026-03-12 | 7deb70a | Verify page shows the distribution cycle |
| 2026-03-11 | c29a1cb | Collections and user management screens reworked; `serverCache.ts` added |
| 2026-03-10 | f9847ca | Collections navigation fix |
| 2026-03-10 | 191b1e4 | Collections module, Super Operations, user collection permissions |
| 2026-03-09 | f24a747 | Array editor; registration form fix |
| 2026-03-08 | 27ba00c | Aadhaar QR scanner and Python decoder removed |
| 2026-03-08 | e44bcee | `package.json` update |
| 2026-03-08 | 8a01b1a | Aadhaar QR scanner and Python decoder added (removed the same day) |
| 2026-03-08 | 5ef03a8 | Bulk override filters and schema guide |
| 2026-03-08 | 199ab18 | Suspense and back-navigation fixes |
| 2026-03-08 | 804561f | Web config, Excel builder, database console; UI refresh |
| 2026-03-07 | c06ce15 | Import and bulk override fixes |
| 2026-03-07 | f175fdb | Audit page fix |
| 2026-03-07 | d0d3478 | Horizontal overflow fixes; duplicate search by name |
| 2026-03-07 | 7c5e94b | Bulk override added |
| 2026-03-07 | e6e06c3 | Suspense fix in verify and check-in |
| 2026-03-07 | 9fe9654 | Advanced tools: import, export, restore, override, queue, duplicates, bulk delete; Smart Explorer |
| 2026-03-06 | 52d1634 | List, live queue and check-in redesigned |
| 2026-03-06 | 08a73d4 | Migration tool, forgot password, reports and user updates |
| 2026-03-04 | d3098d1, 6586f50, e375dd8, 70fe05d | Fixes, basic updates, favicon |
| 2026-03-04 | 6749103 | Main Baitulmal features |
| 2026-03-03 | fcdd324 | Initial commit |
