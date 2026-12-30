# Module: Distribution

| Screen | File |
|---|---|
| `/distribution/check-in` (Station 1) | `src/app/distribution/check-in/page.tsx` |
| `/distribution/live-queue` (Station 2) | `src/app/distribution/live-queue/page.tsx` |

Actions: `distributionActions.ts`. Models: `Beneficiary`, `Counter`, `Inventory`.

## Station 1: check-in

Search by mobile or Aadhaar, scan the QR card, or open with `?search=`. `checkInBeneficiary` refuses when:

1. the family is blacklisted;
2. `distributedYears` already has this year;
3. the cycle is completed: its end date has passed, or 3 rations are taken (4 with the extra year). The page offers renewal;
4. they already hold a `CHECKED_IN` token from today. An unserved token from an earlier day is replaced (`lib/queue.ts`).

It also refuses while check-in is closed or the daily token limit is reached ([app settings](advanced-tools.md#app-settings)).

Otherwise it increments the day's counter and saves `todayStatus` with the token and optional note. The note box clears after each token and for each new family.

**Renewal** (`renewVerificationCycle`): archives the old cycle to `pastCycles`, empties `distributedYears`, starts a new cycle of 3 years minus 45 days, and adds a note to `comments`.

**One more year** (`allowExtraYear`, super admin only): moves the end date forward 1 year minus 15 days and raises the limit to 4. It works once per verification, and not when more than 3 rations are already taken or when the cycle ended more than about a year ago. The button is on the family profile, and here when the cycle is completed. Renewal resets it.

**What counts towards the limit**: every year in `distributedYears`, including years imported from the old Excel records (owner's decision, 2026-12-29). Re-verification empties the list and starts a new count.

**Layout**: on a computer, search and result are on the left and the record on the right. On a phone the result (blocked, collected, token number, or renewal) is at the top, under the name. `getCheckInState` in the page picks it. The note and "Verify & Generate Token" stay at the bottom of the screen while the details scroll.

## Station 2: live queue

`getLiveQueue` returns today's `CHECKED_IN` families in token order and refreshes every 10 seconds, 24 per page. Search by exact token number, name, or 4 or more digits of the mobile. The oldest token is shown large on top as "Next token" (`components/distribution/QueueCard.tsx`). "Mark Given", after a confirm box, calls `markDistributed`: adds to `distributionHistory` and `distributedYears`, sets the status to `COLLECTED`, and reduces stock by 1 (never below 0). It is one database step, and is refused if the family is not in the queue or already has this year.

## Fixing queue problems

Use Reset Daily Queue and Counter Sequence Fixer in [advanced tools](advanced-tools.md).

## Notes

- `queueDate` is the **UTC** date, so in India the queue day changes at 5:30 AM. This keeps tokens valid past midnight.
- The distribution year is the calendar year read when the server module loads, not `WebConfig.activeDistributionYear`.
- Renewing clears `distributedYears`, so a family that already collected this year could check in again after a renewal in the same year.

## Related issues

See [KNOWN_ISSUES](../KNOWN_ISSUES.md) for the cycle rule limits.
