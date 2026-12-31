# Data model

MongoDB database `baitulmal`. Schemas are in `src/models/`.

## Beneficiary (`beneficiaries`)

| Group | Fields |
|---|---|
| Identity | `fullName`, `aadharNumber` (unique, 12 digits), `mobileNumber` (unique, 10 digits), `gender` MALE/FEMALE, `husbandStatus` |
| Income | `isEarning`, `occupation`, `monthlyIncome` |
| Address | `currentAddress`, `area`, `currentPincode`, `aadharPincode` (6 digits each), `isException` |
| Family | `familyMembersDetail[]`, `sons`, `daughters`, `otherDependents`, `earningMembersCount`, `totalFamilyIncome` |
| Housing | `housingType` OWN/RENT, `rentAmount` |
| Status | `status` ACTIVE/BLACKLISTED/ON_HOLD, `approvedBy`, `approvedAt`, `rejectionReason`, `rejectionBy`, `problems[]`, `comments`, `referencedBy`, `createdBy` |
| Cycle | `verificationCycle` {`startDate`, `endDate`, `isFullyVerified`, `extraYear`, `extraYearBy`}, `pastCycles[]` {`startDate`, `endDate`, `distributedYears`} |
| Distribution | `distributedYears[]`, `distributionHistory[]` {`date`, `year`, `status`, `tokenNumber`} |
| Queue | `todayStatus` {`date`, `queueDate`, `year`, `status` CHECKED_IN/COLLECTED/null, `tokenNumber`, `tempNote`} |
| Dates | `registerDateManual`, `createdAt`, `updatedAt` |

- `husbandStatus`: ALIVE, WIDOW, ABANDONED, DIVORCED, DISABLED, NOT_MARRIED, OTHERS.
- Family member: `name`, `relation` (SON, DAUGHTER, HUSBAND, WIFE, FATHER, MOTHER), `age` (string), `maritalStatus`, `livesWithFamily`, `isEarning`, `occupation`, `monthlyIncome` (string), `isStudying`, `schoolName`, `classStandard`, `memberNotes`.
- The family counts and income totals are calculated in `RegisterForm`, not by the server.
- **Pre-save hook**: when `endDate` is missing, sets it to 3 years minus 45 days after the start. It does not run for `findByIdAndUpdate` or `updateMany`.

The years in `distributedYears` and `distributionHistory` are [Ramzan numbers](modules/distribution.md#ramzan-number), not always the calendar year. `distributedYears` covers the current cycle only. `distributionHistory` is the lifetime record.

## Counter (`counters`, defined in `Beneficiary.ts`)

`_id` = `tokens-YYYY-MM-DD` (UTC date), `seq` = last token issued.

## User (`users`)

`name`, `username` (unique; the 10-digit mobile number), `email` (unique), `password` (bcrypt), `role` SUPER_ADMIN/ADMIN/USER, `isApproved`, `hasCollectionAccess`, `canSubmitCollection`, `canApproveCollection`, `resetToken`, `resetTokenExpiry`, `resetAttempts`, `loginAttempts`, `loginWindowEnd`.

## Session (`sessions`)

`tokenHash` (SHA-256 of the cookie token), `userId`, `expiresAt` (MongoDB deletes the document after this time).

## DailyChallan (`dailychallans`)

- `challanNumber` (unique, `CHL-YYYYMMDD-NNN`, from the counter `challan-YYYYMMDD`), `collectionDate`, `notes` (submitter)
- `baitulmal*` and `madarsa*`: `ReceiptBookNumber`, `From`, `To`, `Cash`, `Online`; `fitraCash`, `fitraOnline`
- `totalCashSubmitted`, `totalOnlineSubmitted`, `grandTotal`: calculated in `collectionActions.ts` (the model hook is commented out)
- `receiptBreakdown[]`: `receiptBookNumber`, `receiptNumber`, `fundCategory`, `paymentMode`, `amount`, `donorName`
- `submittedBy`, `submittedByName`, `submittedAt`; `status` PENDING/APPROVED/REJECTED; `approvedBy`, `approvedByName`, `approvedAt` (also filled on rejection); `adminNotes`

## Inventory (`inventories`)

One document, `type: "RATION_KIT"`, with `count` and `lastUpdatedBy`.

## AuditLog (`auditlogs`)

`action`, `performedBy`, `beneficiaryName`, `details`, `timestamp`. **MongoDB deletes entries after 10 days** (TTL index).

## WebConfig (`webconfigs`)

One document, `_id: "GLOBAL_CONFIG"`: `isQueueOpen`, `maxDailyTokens`, `activeDistributionYear`, `maintenanceMode`, `systemAnnouncement`, `allowNewRegistrations`, `isActive`. `maxDailyTokens` 0 means no limit. The settings count only when `isActive` is true (set by the first save); `activeDistributionYear` is unused.

## SchemaField (`schemafields`)

Help text for the bulk override guide: `category`, `colorTheme`, `fieldKey`, `fieldType`, `hint`. Seeded automatically when empty.

## Backup collections

`<collection>_backup_<timestamp>`, created by the migration tool.
