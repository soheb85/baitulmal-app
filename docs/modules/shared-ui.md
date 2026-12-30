# Module: Shared UI

| File | Purpose |
|---|---|
| `src/app/layout.tsx` | Fonts (Outfit, Inter), theme provider, `AppShell` |
| `components/layout/QuickSearch.tsx` | Search over any screen, see below |
| `components/layout/Logo.tsx` | The star mark |
| `components/layout/AppShell.tsx` | Side menu on computers, bottom bar on phones. Entries: `constants/navigation.ts` |
| `src/app/globals.css` | Tailwind 4 import, `dark:` variant, fonts, default border colour, the app's colours, entry animations, `surface`, `hero`, `skeleton`, `--bottom-nav` |
| `components/theme-provider.tsx`, `ThemeToggle.tsx` | Light and dark mode |
| `components/ui/NavigationLoader.tsx` | Outline of a page with a moving line at the top, and a `message` |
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
| `components/ui/Avatar.tsx` | Initials of a person, next to the name |
| `components/ui/ActionBar.tsx` | Buttons that stay at the bottom of the screen |
| `components/ui/Modal.tsx` | Pop-up on the browser's `<dialog>`: `box` (a sheet at the bottom on phones), `wide`, `panel` on the right, or `search` near the top |
| `components/ui/Feedback.tsx` | `showMessage()` and `askConfirm()`, see below |
| `components/ui/QrScanner.tsx` | Full-screen camera for ration cards |
| `components/beneficiary/FamilySearch.tsx` | Search box with the QR button |
| `components/beneficiary/FamilyDetails.tsx` | Cards showing a family's record: identity, decision, remarks, cycle, housing, income, members |
| `components/beneficiary/FamilyProfile.tsx` | The whole record in three tabs |
| `components/beneficiary/FamilyList.tsx` | A page of families |
| `components/beneficiary/RationDots.tsx` | Rations of the cycle as dots with "2 of 3 rations" |
| `components/beneficiary/DecisionPanel.tsx` | Approve and block, with authority, date and reason |
| `components/admin/` | Parts of the [advanced tools](advanced-tools.md) |
| `components/collections/` | Fund fields and challan details |
| `lib/format.ts` | How Aadhaar numbers, dates, rupees and labels are shown |
| `components/auth/AuthLayout.tsx` | Login, sign up and forgot password: the form beside a green panel on computers |
| `hooks/useBackNavigation.ts` | Navigation with a loading state |
| `lib/utils.ts` | `cn()` to merge class names |

## `useBackNavigation(fallback)`

Returns `{ isNavigating, handleBack }`. `handleBack(route?)` picks the first that applies:

1. the route passed in (so it is also used for forward navigation);
2. `?returnTo=` in the URL;
3. removing `?edit=true`;
4. the fallback route.

## Quick search

Ctrl+K (Cmd+K on a Mac), the button in the menu, or `openQuickSearch()` from any code. It lists the screens the person may open (`getNavGroups`) and, from 2 letters on, families through `searchFamilies`. Arrow keys and Enter work. It does not open over another pop-up.

## Messages and questions

Do not use the browser's `alert()` or `confirm()`. From any client code:

- `showMessage(text)` shows a red message for 8 seconds; `showMessage(text, "success")` a green one for 4.
- `await askConfirm(text, { confirmLabel, danger })` gives `true` or `false`. Always `await` it: without that the answer counts as yes. Esc and the back gesture mean no.

A message shows behind an open `Modal`, so close the box first.

## Style

- **Colours**: `@theme` in `globals.css` replaces Tailwind's gray and green with the app's own. Use `gray-*` and `green-*` as usual.
- **`surface`** is the white box (border, rounding, shadow, dark mode); add `surface-hover` when it can be tapped. **`hero`** is the dark green area: at most one large one per screen. **`text-gold`** only on dark green, for the one thing to look at. Amber means a warning.
- **Chart colours** are checked for contrast and colour blindness. Check new ones the same way, and always show the value as text.
- Anything stuck to the bottom uses `bottom-(--bottom-nav)`, so the phone's bar does not cover it.
- Use the shared components above before writing new markup.
- Green is the main colour. One main button per screen.
- Text is at least 14px (`text-sm`); inputs are 16px, or iPhones zoom in.
- Anything tappable is at least 44px high (`min-h-11`).
- Cards use `surface`. Titles use normal capitals, not all caps.
- Every colour needs a `dark:` partner. Use `min-w-0` with `truncate` or `break-words` on long names; `break-all` cuts words in half.

Things in `globals.css` that must stay:

- `@custom-variant dark`: without it the theme button does nothing.
- The `animate-in`, `fade-in`, `zoom-in-*` and `slide-in-from-*` utilities are defined there, not in a package.
