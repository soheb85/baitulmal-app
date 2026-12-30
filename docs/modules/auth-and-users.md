# Module: Auth and users

| Screen | File |
|---|---|
| `/login` | `src/app/login/page.tsx` |
| `/login/forget-password` | `src/app/login/forget-password/page.tsx` |
| `/register-user` | `src/app/register-user/page.tsx` |
| `/admin/users` | `src/app/admin/users/page.tsx` |

Actions: `authActions.ts`, `userActions.ts`. Model: `User`. Session and role checks: `src/lib/auth.ts`. Login redirect: `src/proxy.ts`.

## Flows

- **Sign up**: `registerUser` creates a `USER` with `isApproved: false` and no collection rights. The username is the 10-digit mobile number. The form checks availability live.
- **Approve**: a super admin opens `/admin/users` and sets approval, role (USER or ADMIN) and collection flags through `updateUserAdmin`.
- **Login**: `loginUser` checks approval and password, then creates a 6-hour session. 10 attempts per account in 15 minutes; a correct login or a password reset clears the count.
- **Forgot password**: `requestPasswordReset` emails a 6-digit PIN valid for 15 minutes; `resetPassword` checks it, saves the new hash and logs out every device. Five wrong PINs lock the reset until the PIN expires.
- **Waiting accounts**: the home page shows super admins how many there are ([dashboard](dashboard.md)).

## Notes

- No screen creates a `SUPER_ADMIN`; the role must be set directly in the database. Super admins are hidden from the user list.
