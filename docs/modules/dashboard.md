# Module: Dashboard

Screen: `/` in `src/app/page.tsx`. Actions: `getDashboardStats`, `getCycleStats`, `getSession`, `getPendingUsersCount`.

## Contents, in screen order

1. **Stats**: total families, new today, given today, kits all time (sum of `distributionHistory`), rejected.
2. **Daily work**: check-in, queue, register, families.
3. **3-Year Cycle**: ACTIVE families grouped by `distributedYears` length (0 = new, 1, 2, 3 or more).
4. **Everything else** the user may open, from `getNavGroups` in `constants/navigation.ts`, which also fills the menu. The users card shows how many await approval.

Visitors who are not logged in see the figures, the daily work tiles (which lead to the login) and a Login button.

## Notes

- This page is public, so statistics are visible without login.
- "Today" starts at midnight in the server's timezone.
- `getCycleStats` loads every ACTIVE beneficiary into memory; an aggregation would scale better.
