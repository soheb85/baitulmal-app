# Module: Collections

| Screen | File | Permission |
|---|---|---|
| `/admin/collections` | `src/app/admin/collections/page.tsx` | `hasCollectionAccess` |
| `/admin/collections/submit` | `.../submit/page.tsx` | `canSubmitCollection` |
| `/admin/collections/approve` | `.../approve/page.tsx` | `canApproveCollection` |

Actions: `admin/collectionActions.ts`. Model: `DailyChallan`. Funds: Baitulmal, Madarsa, Fitra, each split into cash and online.

## Flow

1. **Submit**: choose Summary (book number, receipt range, totals) or Receipts (one line per receipt, totals added up). `submitDailyChallan` numbers it `CHL-YYYYMMDD-NNN` from the counter `challan-YYYYMMDD` (never reused, so gaps are normal after a deletion), saves the submitter's `notes`, calculates totals and saves it as PENDING.
2. **Approve**: the approver may correct values. The page lists each difference and requires a note, which is saved with the differences in `adminNotes`. `updateAndApproveChallan` recalculates the totals.
3. **Reject**: needs a reason, saved in `adminNotes`.

## Dashboard

Filters TODAY, WEEK (from Sunday), MONTH, ALL. The day starts at 5:30 AM IST. Money totals and the collector ranking count **approved challans only**. Challans are listed 10 per page (`getChallans`), with a status filter; a tap opens the details.

## Notes

- `constants/funds.ts` names the funds and adds up a challan. Submit and approve share `collections/FundFields`.
- Nothing stops a person with both permissions from approving their own challan.
- In Receipts mode, correcting an approved amount changes the totals but not `receiptBreakdown`.

## Related issues

None open. See [KNOWN_ISSUES](../KNOWN_ISSUES.md).
