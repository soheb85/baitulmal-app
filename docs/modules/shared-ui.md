# Module: Shared UI

| File | Purpose |
|---|---|
| `src/app/layout.tsx` | Fonts (Outfit, Inter), theme provider, `AppShell` |
| `components/layout/AppShell.tsx` | Side menu on computers, bottom bar on phones. Entries: `constants/navigation.ts` |
| `src/app/globals.css` | Tailwind 4 import, `dark:` variant, fonts, default border colour, entry animations, `star-pattern`, `--bottom-nav` |
| `components/theme-provider.tsx`, `ThemeToggle.tsx` | Light and dark mode |
| `components/ui/NavigationLoader.tsx` | Full-screen loader with a `message` prop |
| `components/ui/Button.tsx` | Main button: `variant` primary, secondary, danger; `icon`; `loading` |
| `components/ui/IconButton.tsx` | Square 44px icon button; `label` is required for screen readers |
| `components/ui/TextField.tsx` | Input with label, icon, error, valid state, show/hide password |
| `components/ui/MenuCard.tsx` | Menu entry as a `row` or a `tile`, with a `tone` and optional `badge` |
| `components/ui/PageHeader.tsx` | Sticky title bar with a back button; buttons on the right as children |
| `components/ui/Card.tsx`, `DetailRow.tsx`, `Notice.tsx` | White box; label with value (inside `<dl>`); coloured status box |
| `components/ui/PageBody.tsx` | Content under the header: `wide` for lists, `narrow` for forms |
| `components/ui/Field.tsx` | `SelectField`, `TextAreaField`, `SwitchField` |
| `components/ui/Segmented.tsx` | One choice out of a few; also tabs |
| `components/ui/Pagination.tsx` | Page numbers, "1 to 10 of 63", page size |
| `components/ui/Badge.tsx`, `Stat.tsx`, `EmptyState.tsx`, `ListSkeleton.tsx`, `CopyButton.tsx` | Small label; number tile or filter; empty list; loading rows; number that copies on tap |
| `components/ui/ActionBar.tsx` | Buttons that stay at the bottom of the screen |
| `components/ui/Modal.tsx` | Pop-up on the browser's `<dialog>`: `box`, `wide`, or `panel` on the right |
| `components/ui/Feedback.tsx` | `showMessage()` and `askConfirm()`, see below |
| `components/ui/QrScanner.tsx` | Full-screen camera for ration cards |
| `components/beneficiary/FamilySearch.tsx` | Search box with the QR button |
| `components/beneficiary/FamilyDetails.tsx` | Cards showing a family's record: identity, decision, remarks, cycle, housing, income, members |
| `components/beneficiary/FamilyProfile.tsx` | The whole record in three tabs |
| `components/beneficiary/FamilyList.tsx` | A page of families |
| `components/beneficiary/DecisionPanel.tsx` | Approve and block, with authority, date and reason |
| `components/admin/` | Parts of the [advanced tools](advanced-tools.md) |
| `components/collections/` | Fund fields and challan details |
| `lib/format.ts` | How Aadhaar numbers, dates, rupees and labels are shown |
| `components/auth/AuthLayout.tsx` | Frame for login, sign up and forgot password |
| `hooks/useBackNavigation.ts` | Navigation with a loading state |
| `lib/utils.ts` | `cn()` to merge class names |

## `useBackNavigation(fallback)`

Returns `{ isNavigating, handleBack }`. `handleBack(route?)` picks the first that applies:

1. the route passed in (so it is also used for forward navigation);
2. `?returnTo=` in the URL;
3. removing `?edit=true`;
4. the fallback route.

## Messages and questions

Do not use the browser's `alert()` or `confirm()`. From any client code:

- `showMessage(text)` shows a red message for 8 seconds; `showMessage(text, "success")` a green one for 4.
- `await askConfirm(text, { confirmLabel, danger })` gives `true` or `false`. Always `await` it: without that the answer counts as yes. Esc and the back gesture mean no.

A message shows behind an open `Modal`, so close the box first.

## Style

The redesign goes module by module; [CHANGELOG](../CHANGELOG.md) says which are done. In redesigned screens:

- Anything stuck to the bottom uses `bottom-(--bottom-nav)`, so the phone's bar does not cover it.
- Use the shared components above before writing new markup.
- Green is the main colour. One main button per screen.
- Text is at least 14px (`text-sm`); inputs are 16px, or iPhones zoom in.
- Anything tappable is at least 44px high (`min-h-11`).
- Cards are `rounded-2xl` with a light border. Titles use normal capitals, not all caps.
- Every colour needs a `dark:` partner. Use `min-w-0` with `truncate` or `break-words` on long names; `break-all` cuts words in half.

Things in `globals.css` that must stay:

- `@custom-variant dark`: without it the theme button does nothing.
- The `animate-in`, `fade-in`, `zoom-in-*` and `slide-in-from-*` utilities are defined there, not in a package.
