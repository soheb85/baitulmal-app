# Module: Verification and search

| Screen | File | Purpose |
|---|---|---|
| `/verify` | `src/app/verify/page.tsx` | Search or scan QR. Admins can approve or reject; volunteers only look. Accepts `?search=` |
| `/admin/master-search` | `src/app/admin/master-search/page.tsx` | Full profile, past cycles, history, approve or reject |
| `/admin/smart-explorer` | `src/app/admin/smart-explorer/page.tsx` | Filter by area, pincode, reference, income, years and more |

Actions: `searchBeneficiary`, `updateStatus`, `admin/advancedFilterActions`.

## Search

`searchBeneficiary(query)` returns **one** record. A 24-character id (from a QR card) is looked up by `_id`; anything else must match the start of the mobile or Aadhaar number. It does not search names, on purpose: check-in and verify must not pick a family by name.

`searchFamilies(query, page)` is for master search only. It finds words in the name or in `comments`, and parts of a mobile or Aadhaar number, 10 per page. A single match opens directly.

`fetchFilteredBeneficiaries(filters, text, paging)` (Smart Explorer) is paged on the server. "Verification: due" uses the same rule as check-in (`reverificationDueFilter` in `lib/cycle.ts`). Filters are kept in `sessionStorage` as `smartExplorer`. Volunteers who type the address see the page without data.

## Approve and reject

`updateBeneficiaryStatus(id, status, authority, reason?, date?)`, ADMIN or higher:

- **ACTIVE**: sets `approvedBy` and `approvedAt`, clears rejection fields, and adds an approval line to `comments`.
- **BLACKLISTED**: reason required; sets `rejectionReason` and `rejectionBy`, clears approval fields.

The authority list is in `constants/verification.ts`; the dialog is `beneficiary/DecisionPanel`. `rejectionReason` is saved as a full sentence with authority and date; the screen shows only the reason.

## Related issues

None open. See [KNOWN_ISSUES](../KNOWN_ISSUES.md).
