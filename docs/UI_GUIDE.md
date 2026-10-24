# RailConnect interface conventions

## Structure

- `src/components/ui`: reusable shadcn/ui and Radix-based interaction primitives. Includes CVA `buttonVariants` / `Button`, `badgeVariants` / `Badge`, `Card`, `Input`, `Select`, `Dialog`, `AlertDialog`, `Sheet`, `Tabs`, `Accordion`, `DropdownMenu`, `Progress`, `Separator`, `Avatar`, `Tooltip`, `SkeletonLoader`, `ToastContainer` and sonner `toast`. Keep booking, payment and API logic out of these components.
- `src/components/navigation` and `src/components/shell`: passenger and operations navigation. Built with Radix `DropdownMenu`, `Sheet`, and accessible nav items. Navigation must not silently clear booking state.
- `src/features/<domain>`: pages and domain-specific components. Keep feature validation beside its feature; `home/journey.js` contains calendar-date and journey validation.
- `src/services`: transport and API adapters. Components should not introduce another HTTP client or embed gateway URLs in error messages.
- `src/context`: shared state with explicit lifetime. Simulation state is mounted only inside the authorized operations workspace.
- `src/App.jsx`: routing, authentication boundaries and lazy page imports. Existing route aliases remain compatible.

## Visual language & Design Tokens

RailConnect's design system ("clarity in motion") is built on Tailwind CSS v4 and standard CSS custom properties defined in `src/index.css`:
- **Primary Brand Color**: Deep Teal (`#0F766E`, hover `#115E59`, active `#0D5A54`) with dark cyan highlights (`#14B8A6`).
- **Surfaces**: Light mode warm neutral (`#F7F9F8` / `#FFFFFF`), Dark mode deep slate (`#0B1220` / `#07151C`).
- **Wayfinding & Alerts**: Restrained amber (`#D97706`) for station alerts, emerald (`#059669`) for confirmed reservations, rose (`#DC2626`) for delays/failures.
- **Typography Pairing (`Poppins` + `Lora` + `JetBrains Mono`)**:
  - **Poppins (`font-sans`)**: Global primary UI typeface for body text, navigation, forms, inputs, buttons, badges, chips, tabs, micro-interactions, and tabular data labels.
  - **Lora (`font-serif` / `font-display`)**: Contemporary editorial serif for hero headlines, major page titles (Confirmation, PNR tracker, My Trips, Auth, Help Center, Dialog titles), passenger testimonials & quotes, and prestigious train brand names.
  - **JetBrains Mono (`font-mono` / `tabular-nums`)**: Tabular numbers for fares, dates, seat codes, PNRs, train numbers, and operational telemetry.
- **Tabular Numerals**: `tabular-nums font-mono` applied to all fares, dates, seat counts, PNRs, and train numbers for alignment and scanability.
- **Micro-Interactions**: Railway line route art, smooth drawer sliding, focus rings (`focus-visible:ring-2 focus-visible:ring-teal-500`), and accessible contrasts meeting WCAG 2.2 AA.

## Interaction contracts

- `Button` (`src/components/ui/Button.jsx`): CVA-powered with Radix `Slot` (`asChild`). Supports `variant` (`primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`), `size`, `isLoading` (with accessible spinner and `aria-busy`), `leftIcon`, and `rightIcon`.
- `Badge` (`src/components/ui/Badge.jsx`): CVA-powered with semantic variants (`default`, `secondary`, `outline`, `destructive`, `success`, `warning`, `info`, `teal`, `amber`). `StatusBadge` adapts booking statuses (CONFIRMED, RAC, WL, CANCELLED).
- `Card` (`src/components/ui/Card.jsx`): Semantic `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, and `CardFooter`.
- `Input` (`src/components/ui/Input.jsx`): Stable ID from `useId`; accessible label, helper text, and error alert. Supports `error`, `helperText`, `startIcon`, and `endIcon`.
- `Select` (`src/components/ui/Select.jsx`): Native accessible select with optional search filter for label matching. Works seamlessly on touch and desktop.
- `Dialog` & `AlertDialog` (`src/components/ui/Dialog.jsx`, `AlertDialog.jsx`): Radix primitives with portal rendering, background inertness, focus trapping, Escape dismissal, and return focus.
- `Sheet` (`src/components/ui/Sheet.jsx`): Radix-based sliding drawers for mobile navigation and notifications drawer.
- `Tabs` (`src/components/ui/Tabs.jsx`): Radix Tabs primitives (`TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`) alongside backwards-compatible `Tabs` component.
- `Accordion` (`src/components/ui/Accordion.jsx`): Radix Accordion with animated collapsible items and keyboard control.
- `DropdownMenu` (`src/components/ui/DropdownMenu.jsx`): Radix dropdown menu for user profiles and quick actions.
- `Toast` (`src/utils/toast.js`, `ToastContainer.jsx`): Powered by `sonner` with backwards-compatible toast emitter methods.
- Stale asynchronous results are rejected with request-lifetime guards.
- Preserve local calendar dates; do not derive a travel date by slicing a UTC timestamp.
- Respect reduced motion (`motion-reduce`). Touch targets meet minimum 44px (48px for mobile bottom bar).

## Verification

From `frontend`:

```sh
npm run build
npm test
npm run lint
```

If the machine's npm launcher is broken but Node and dependencies are present:

```sh
node node_modules/vite/bin/vite.js build
node --test src/features/home/journey.test.js src/features/auth/utils/mfaSetup.test.js src/features/trips/bookingViewModel.test.js src/features/payment/__tests__/*.test.js
node node_modules/eslint/bin/eslint.js .
```

Use a running backend and authorized test accounts to check passenger, staff and administrator flows. Validate booking hold expiry, payment uncertainty, refund status, session expiry and role restrictions with sandbox data before release. Never bypass route guards to make a visual test pass.

## Shared state and data contracts

Import context hooks from `src/context/useAuth.js`, `useBooking.js`, `useUI.js`, `useNotification.js` and `useSimulation.js`. Providers remain in their corresponding `*Context.jsx` files. Pure model and navigation helpers have separate modules.

Use `useAsyncResource` with a stable `useCallback` loader and an `enabled` condition for read-only data. Its return contract is `{ data, loading, error, refresh }`. Use a stable initial value; do not pass a newly allocated array as `initialData`. Mutation handlers remain explicit and must preserve errors until the user can recover.

The trips `bookingViewModel.js` adapts backend DTO fields without inventing schedules, seats or fares. Missing data is unavailable; zero is a valid fare. Cancellation currently applies to the entire booking. A refund request or processing status is never completed money.

Use `ConfirmDialog` for destructive confirmations. Keep pending mutations from dismissing their dialog. Show failure near the action. Use `cn` from `src/utils/cn.js` to merge configurable utility classes.
