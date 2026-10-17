# UI refactor verification and release notes

## Implemented

- Complete shadcn/ui component foundation redesign using Radix UI primitives and class-variance-authority (CVA):
  - `Button` & `buttonVariants`: Variant-driven with slot, accessible loading, icon slots, deep teal primary.
  - `Badge` & `badgeVariants`: Semantic status badges for railway booking lifecycle (CNF, RAC, WL, CANCELLED).
  - `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
  - `Input` & `Textarea`: Accessible form controls with descriptive IDs and error alerts.
  - `Select`: Radix-inspired accessible select with optional search filter.
  - `Dialog` & `AlertDialog`: Radix primitives with portal rendering, background inertness, focus trapping, and keyboard Escape.
  - `Sheet`: Radix-based sliding drawer for mobile menu navigation and notifications drawer.
  - `Tabs`: Radix Tabs primitives (`TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`) with keyboard arrows navigation.
  - `Accordion`: Radix Accordion with animated trigger expansions for Help Center and Home FAQs.
  - `DropdownMenu`: Radix dropdown menu for user profile actions and theme switching.
  - `Progress`, `Separator`, `Avatar`, `Tooltip`, `SkeletonLoader`.
  - `ToastContainer` & `toast`: Sonner integration with ToastEmitter backwards compatibility.
- Journey-first home page with station autocomplete, swapping, date shortcuts, quota and class selectors.
- Restyled passenger booking journey: linear 3-step progress stepper, seat hold timer with Radix Progress, accessible passenger allocation forms, and zero-deduction cancellation fare summary.
- Multi-provider payment checkout and processing flow preserving critical invariants: `PENDING` is never `SUCCESS`, idempotency preservation, and status polling state machines.
- Trips & PNR status tracking: ticket inspection with print styles, tabular numeral layouts, and entire-booking cancellation scope.
- Account authentication & security: login, registration, passwordless OTP, and active session manager with deep teal brand styling.

## Verification

- **Automated Tests**: All 28 Node tests passing (`npm test`).
  - Journey validation, authenticator key requirements, booking DTO mapping, payment idempotency, money formatter, error mapping, and payment invariants.
- **ESLint**: 0 errors and 0 warnings across the entire codebase (`npm run lint`).
- **Production Build**: Built in ~1.10s without errors (`npm run build`).
- **Live Browser Verification**: Verified at `http://localhost:5173/` using Chromium subagent.
  - Verified homepage search, station swapping, theme toggle (light/dark), mobile layout at 390px, and Help Center FAQ accordion expansion.

## Release boundaries

This is a broad frontend refactor, not certification that the entire system is production-ready. Backend DTOs and integration boundaries were inspected; backend services were not changed.

- Live station data was unavailable during browser checks. Authenticated booking, cancellation, payment-provider and staff workflows still need end-to-end verification against a running backend, authorized test accounts and payment sandboxes.
- Legacy operations/admin screens still contain feature-specific placeholders or incomplete integrations. Their underlying capabilities must be verified individually before release; shared navigation improvements do not complete those features.
- Duplicate service adapters and unused legacy components remain. Consolidation needs API-contract regression coverage.
- My trips currently requests the first 50 bookings. Server pagination remains release work for accounts exceeding that size.
- Printing uses the browser's print dialog. This is a booking-details printout, not a generated official railway PDF.
- No deployment or production transaction was performed. Existing workspace changes were preserved.
