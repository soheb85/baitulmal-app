# Module: Dashboard

Screen: `/` in `src/app/page.tsx`, charts in `components/home/`. Actions: `getHomeData`, `getSession`, `getAppStatus`.

## Contents, in screen order

1. **Notices**: maintenance mode (super admins only) and the announcement from the app settings.
2. **Today**: rations given, families waiting, kits left, and how many of today's tokens are served.
3. **Needs attention**, only entries above zero:

| Entry | Who sees it | Opens |
|---|---|---|
| Low stock (below `LOW_STOCK`) | everyone | the stock page; the queue for volunteers |
| Accounts to approve | super admins | users |
| Challans to approve | people with the approve right | approvals |
| Re-verification due | everyone | the family list with that filter |

4. **Figures**: families, new today, rations given in all years, blocked.
5. **Charts**: rations given per year (last 6 years, from `distributionHistory`), and ACTIVE families by `distributedYears` length (0, 1, 2, 3 or more).
6. Register and family list. Every other screen is in the menu and in the [quick search](shared-ui.md#quick-search).

Visitors who are not logged in see the name of the masjid, the announcement and a Login button. `getHomeData` returns `null` for them.

## Notes

- "Today" starts at midnight in the server's timezone.
- "Re-verification due" opens the list by writing its saved filter (`familyListState` in `sessionStorage`).
