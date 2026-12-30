# Module: Beneficiaries

| Screen | File |
|---|---|
| `/register` | `src/app/register/page.tsx` |
| `/beneficiaries` | `src/app/beneficiaries/page.tsx` |
| `/beneficiaries/[id]` | `src/app/beneficiaries/[id]/page.tsx` (`?edit=true` shows the form, `?returnTo=` sets the back link) |
| `/beneficiaries/[id]/edit` | `src/app/beneficiaries/[id]/edit/page.tsx` |

Components: `forms/RegisterForm`, `BeneficiaryDetailsView`, `BeneficiaryActions`, `LegacySync`, `DigitalCardModal`.
Actions: `registerBeneficiary`, `updateBeneficiary`, `deleteBeneficiary`, `getBeneficiaries`, `checkAadhar`, `legacyActions`.

## Register and edit (`RegisterForm`, used for both)

- When the Aadhaar reaches 12 digits, `checkAadharDuplicate` shows the existing family's name, mobile and ration count.
- `/register?auto=` (from master search) fills in the mobile, Aadhaar or name.
- `createdBy` is set on the server to the logged-in user's name. Older families show "Admin".
- Four steps: Identity, Home, Family, Needs. Each is checked before the next; saving checks all of them.
- Family members can be added, edited and removed (`forms/MemberForm`); son, daughter and dependent counts update from the list.
- On submit the form calculates `earningMembersCount` and `totalFamilyIncome`.
- The server checks duplicate Aadhaar and mobile (registration only) and the pincode rule.
- New families are saved as `ACTIVE` immediately. Approval in `/verify` is a separate, optional step.

## List

Paged on the server (10 to 100 per page) by `getBeneficiaries`. Search by name in any word order, mobile or Aadhaar. Sort by newest, oldest or name. The tiles (all, active, in queue today, re-verification due, blocked) are filters and count every family that matches the search. Search, filter and page are kept until the tab closes.

## Detail page

- Tabs: Overview, Members, Ration (`beneficiary/FamilyProfile`, shared with verify and master search).
- **Allow Next Year Also**: super admin only, see [distribution](distribution.md).
- **Delete**: server allows SUPER_ADMIN only.
- **Import Past Records** (`LegacySync`): **switched off** in `constants/features.ts`, because all old data is imported. It added 2022 to 2025 to `distributedYears` and `distributionHistory`, dated 15 March.
- **Digital card**: printable ration card with a QR code containing the MongoDB `_id`, and the full Aadhaar number. Signatory names are hardcoded in `DigitalCardModal.tsx`.

## Related issues

None open. See [KNOWN_ISSUES](../KNOWN_ISSUES.md).
