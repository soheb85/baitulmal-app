# Project overview

## Purpose

A mobile-first web app for the Baitulmal of **Anwarul Quran / Bilali Masjid Trust**. It handles:

1. **Beneficiaries**: registering needy families with identity, income, housing and family details.
2. **Verification**: approving or blacklisting families, with the authority and date recorded.
3. **Ration distribution**: token queue on distribution day, one kit per family per Ramzan.
4. **Collections**: daily donation challans (Baitulmal, Madarsa, Fitra) with submit-then-approve control.
5. **Administration**: users, stock, reports, audit log, bulk data tools, migrations and backups.

## Roles and permissions

| Role | What the dashboard shows |
|---|---|
| Not logged in | Statistics and the tool buttons; other pages redirect to `/login` |
| `USER` (volunteer) | Register, look up in Verify (no approving or blocking), beneficiary list, check-in, live queue |
| `ADMIN` | The above plus stock (view only), reports, master search, smart explorer |
| `SUPER_ADMIN` | Everything, plus users, audit log, advanced tools, migrations, stock editing |

Three extra flags on a user control collections: `hasCollectionAccess`, `canSubmitCollection`, `canApproveCollection`.

The server enforces these roles in every action. See the table in [ARCHITECTURE.md](ARCHITECTURE.md#session).

## Business rules

| Rule | Where |
|---|---|
| Aadhaar is exactly 12 digits and unique; mobile is exactly 10 digits and unique | `src/models/Beneficiary.ts` |
| Current pincode must be `400024` or `400070`, unless "Special Case Exception" is ticked | `registerBeneficiary.ts`, `updateBeneficiary.ts` |
| A verification covers 3 Ramzans: it ends after 3 years minus 45 days, or once 3 rations are taken in the cycle. Years imported from Excel count | `src/lib/cycle.ts` |
| A super admin can allow one more year (a 4th ration) per verification | `allowExtraYear` in `distributionActions.ts` |
| One ration per family per Ramzan, tracked in `distributedYears` by [Ramzan number](modules/distribution.md#ramzan-number) | `getRationYear` in `src/lib/cycle.ts` |
| Blacklisted families and completed cycles cannot check in | `checkInBeneficiary` |
| Renewing a cycle archives the old one in `pastCycles` and resets `distributedYears`; `distributionHistory` is kept | `renewVerificationCycle` |
| Token numbers restart each day, from an atomic counter `tokens-YYYY-MM-DD` | `checkInBeneficiary` |
| Handing over a kit reduces `RATION_KIT` stock by 1 | `markDistributed` |
| Collections use IST, and the dashboard's day starts at 5:30 AM | `collectionActions.ts` |
| Changing amounts while approving a challan requires an audit note | `collections/approve/page.tsx` |

## Main workflow

```
Register family -> Approve / blacklist -> Check-in (token) -> Live queue -> Kit handed over
                                              |                                  |
                                    expired? renew 3-year cycle          stock -1, history added
```

## Terms

- **Baitulmal**: community welfare fund. **Fitra**: Ramzan charity. **Challan**: a day's collection slip.
- **Kit**: one ration package. **Cycle**: the 3-year verification period.
- **Exception**: a family allowed although outside the eligible pincodes.
