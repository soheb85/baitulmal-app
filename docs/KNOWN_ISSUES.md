# Known issues

Found by reading the code on 2026-12-29. Unless marked otherwise, items come from code reading and were not reproduced in the running app.

## Security (still open)

None known.

## Bugs

None known.

Left in the data: families imported from Excel before 2026-12-30 can have `registerDateManual` in January 1970 (B18). Only the Excel export uses the field. The right date is 30 December 1899 plus the stored milliseconds value in days.

## Cycle rule limits to know about

- Families registered before 2026-12-29 keep their old end dates. The ration count still stops them at 3.
- A family registered in the days just after Ramzan can reach its end date during its 3rd Ramzan. Re-verify, or allow the extra year.
- The Ramzan number runs one ahead of the calendar for Ramzans from November 2033: that one is stored and shown as 2034. 2030 has two Ramzans, and every Ramzan needs its own number.

## Unfinished or unused

- `WebConfig.activeDistributionYear` is stored but unused, and no longer on the settings page.
- `ON_HOLD` exists as a status, but only the override tools can set it. `updateBeneficiaryStatus` does nothing useful with it, and check-in does not block it.
- Branch `origin/adding-cache` has one commit (3ed2146, 2026-03-11) with caching and indexes, never merged. `main` has moved on, and the branch lacks master search and other later work, so re-apply its ideas rather than merging it directly.
- No automated tests.

## Fixed

Move items here with the date and changelog entry.

| ID | Issue | Fixed |
|---|---|---|
| S1 | Session cookie could be forged | 2026-12-29 |
| S2, S3 | Server actions had no login or role checks | 2026-12-29 |
| S4 | Weak password reset PIN; unchecked query input, including in `checkAvailability` | 2026-12-29 |
| S5 | Anyone could reject a challan | 2026-12-29 |
| S7 | Register and edit saved any field the browser sent | 2026-12-29 |
| B1 | New families got a full 3 years, which could give 4 Ramzans | 2026-12-29 |
| S6 | No limit on wrong passwords at login | 2026-12-29 |
| B5 | Two phones confirming one family recorded two rations; stock could go below zero | 2026-12-29 |
| B6 | Test text shown in the live queue | 2026-12-29 |
| B4 | An unserved token from an earlier day blocked a new check-in | 2026-12-29 |
| B2 | Approving a family erased its comments (already lost comments cannot be recovered) | 2026-12-29 |
| B3 | Master search did not search names or notes | 2026-12-29 |
| B7 | Every new family showed "Admin" as its creator | 2026-12-29 |
| B8 | Volunteers with collection access did not see the Collections card | 2026-12-29 |
| B10 | "Click to register" did not carry the number over | 2026-12-29 |
| B11 | Form lacked Divorced, Others and Wife | 2026-12-29 |
| B12 | Challan notes were not saved | 2026-12-29 |
| B13 | Duplicate challan numbers after a deletion or simultaneous submits | 2026-12-29 |
| B17 | Excel restore lost the ration years, and swapped or rejected ration dates | 2026-12-29 |
| B9 | Not a bug: renewed families open normally in search, list, profile and queue (tested) | 2026-12-29 |
| B14 | Two dead links in the advanced tools menu, and the Excel builder's back button | 2026-12-30 |
| B20 | Smart Explorer: "3+ years" missed families with more than 3, the queue filters ignored the date, "Pending / Expired" never found an expired cycle | 2026-12-30 |
| B21 | Special characters such as "(" broke the family list search and the report area filter | 2026-12-30 |
| B22 | Every search wrote the Aadhaar or mobile number to the server log. Older logs may still hold them | 2026-12-30 |
| S8 | Any volunteer could approve and block families. Now ADMIN only | 2026-12-30 |
| B16 | List editor: after a removal the old data stayed on screen | 2026-12-30 |
| B19 | The check-in note stayed for the next family | 2026-12-30 |
| B23 | Super operations searched and saved mobile, Aadhaar and pincodes as numbers. They are stored as text, so searches found nothing, and a family changed this way could not be found by its number any more. Records changed earlier are not corrected | 2026-12-30 |
| B24 | Bulk change with "select all" used the filters in the form, not the ones behind the list on screen | 2026-12-30 |
| B25 | List editor took the first family whose name matched. It now asks which one | 2026-12-30 |
| B26 | List editor: removing an entry without an ID could have matched the whole list (seen in the code, not reproduced). Now refused | 2026-12-30 |
| B27 | Characters such as "(" broke the family search in the tools | 2026-12-30 |
| B15 | Excel import lost the Remarks column | 2026-12-30 |
| B18 | Excel import read a date cell as milliseconds. Existing records are not corrected, see Bugs | 2026-12-30 |
| B28 | Excel import: "M" became female, a missing mobile number was saved as "undefined", numbers with spaces or +91 failed, failed rows were not counted, and row numbers were wrong after an empty row | 2026-12-30 |
| B29 | A backup file over 1 MB could not be restored (found in the code; files over 1 MB now tested) | 2026-12-30 |
| S9 | The home page numbers (counts only) could be requested without a login | 2026-12-30 |
| B31 | Fix token counter: a number typed before the page had loaded was replaced | 2026-12-30 |
| B30 | Restoring a backup set the registration date to today | 2026-12-31 |
| B32 | The Excel backup left out members' school, occupation and "lives with family", and who approved and registered the family. Restoring emptied the member fields, also for families still in the app. A problem with a comma came back as two. Details lost in earlier restores are not brought back | 2026-12-31 |
| B33 | Rations were limited per calendar year. From December 2030, when Ramzan runs across New Year, a family could have collected twice in one Ramzan, or been refused in the second Ramzan of 2030 | 2026-12-31 |
