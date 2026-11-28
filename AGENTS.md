# AGENTS.md

Guidance for AI coding agents (and humans) working in the RailConnect **frontend** repository.

> Items marked **[CONFIRM]** are assumptions. Check them against `package.json` and the project config, then correct this file.

---

## 1. Working style (read first)

- **Plan first:** before editing, write a short plan (max 5 bullets) listing the files you expect to touch. Then execute it.
- Make the smallest change that solves the task. Don't refactor, rename, or reformat unrelated code.
- If the task is ambiguous, ask one clarifying question instead of exploring the repo to guess.
- **Searching:** don't scan the whole repo. Use targeted `grep`/`rg` for the symbol or file first. Read only needed line ranges. Never re-read a file unless it changed.
- Never read or search: `node_modules/`, `dist/`, `build/`, `.next/`, `coverage/`, `.git/`, `*.log`, lockfiles, generated code (including generated API types), minified files, source maps, images, fonts, binaries.
- **Output:** always limit it (`head`, `tail`, `grep`). For builds/tests/lint run quietly and show only failures. Run a single relevant test file until final verification.
- **Loops:** if the same error appears twice, stop and re-think. After 3 failed attempts on one problem, stop and report what you tried, the error, and your best hypothesis. No speculative edits "to see if it helps".
- **Limits:** aim to finish within ~40 steps; past ~60 steps, stop and summarize progress and blockers. List unrelated improvements at the end instead of doing them.
- **Verification:** run type-check, lint, and the relevant tests once after the change is complete, plus once per distinct failure you are fixing. Not after every small edit.
- **Final response:** brief. What changed, which files, how it was verified, what is left open.
- **Commit message (required whenever you changed the codebase):** end every final response with a ready-to-use commit message. Do not run `git commit` or `git push` yourself; only provide the message.
  - Analyze **all** current changes, not just this task: run `git status --short` and `git diff HEAD --stat`, then read `git diff HEAD` for the files that matter (limit output as above). Include staged, unstaged, and untracked files.
  - Format (Conventional Commits): `<type>(<scope>): <summary>` where type is `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `build`, `ci`, or `chore`; scope is the feature or area (e.g. `booking`, `simulation`, `auth`, `api-client`, `ui`); summary is imperative, lowercase, no period, max ~72 chars.
  - Add a short body (bullets) explaining what changed and why, grouped by feature. Mention new env vars, new routes, new API calls, and dependency changes explicitly.
  - If the changes span unrelated concerns, propose separate commit messages with the files each one covers.
  - If there are no changes, say so and omit the commit message.
- Use the skills, agents, rules and workflows in `.agents/` when relevant (for example React, TypeScript, testing, and code-review skills).

---

## 2. What this repository is

The web client for **RailConnect**, an enterprise railway reservation, operations, and real-time transit simulation platform. This repo is the **frontend only**. The backend (9 Spring Boot services behind an API Gateway) is a separate repository.

| Property | Value |
| :--- | :--- |
| Framework | React **[CONFIRM: version]** |
| Language | TypeScript **[CONFIRM: or JavaScript]** |
| Bundler / dev server | **[CONFIRM: Vite / CRA / Next.js]** |
| Package manager | **[CONFIRM: npm / pnpm / yarn]**; use only one, never mix lockfiles |
| Backend entry point | API Gateway at `http://localhost:4000` (only entry point) |
| Realtime | STOMP over WebSocket via the gateway |

---

## 3. Hard rules (do not break these)

1. **Only talk to the API Gateway** (`http://localhost:4000` locally). Never call a service directly on ports 4001-4008.
2. **Never hardcode URLs, ports, keys, or tokens.** Read the base URL and feature flags from env. Add every new variable to `.env.example` with a safe placeholder.
3. **Never commit `.env`** or any real secret. Frontend env vars are bundled into public JS, so they must never hold secrets (payment provider secret keys, signing keys, DB credentials). Only public keys belong here.
4. **Never trust the client for authorization.** Hiding a button by role is UX only. The backend enforces access; always handle `401` and `403` responses.
5. **Do not store the JWT in `localStorage` unless the existing auth module already does.** Follow the current auth storage pattern **[CONFIRM: where tokens live]** and don't spread token access across components.
6. **Never log tokens, passwords, MFA codes, or card data** (`console.log`, error trackers, analytics).
7. **Never render server or user text with `dangerouslySetInnerHTML`** unless it is sanitized and there is no alternative.
8. **Do not hand-edit generated or build output** (`dist/`, `build/`, generated API types, `node_modules/`).
9. **Do not add a dependency casually.** Check whether an existing dependency or utility already covers it. State the reason for any new package in the commit body.
10. **Write files as UTF-8.** Do not copy mojibake characters forward.
11. **Shell is PowerShell 7+** (Windows). Commands below run from the repo root.

---

## 4. Backend contract (what the frontend must respect)

### Response envelope

Every backend response is wrapped in `ApiResponse<T>`:

```ts
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  error: { code: string; message: string } | null;
  timestamp: string;
  correlationId: string;
}
```

- Paged data uses `PageResponse<T>` inside `data`.
- Unwrap the envelope **in one place** (the API client layer), not in every component.
- Branch on `error.code`, never on the human-readable `message`.
- Keep `correlationId` with errors so support can trace them. Show it in error details when useful.

### HTTP status handling

| Status | Meaning | Frontend behaviour |
| :--- | :--- | :--- |
| 400 / 422 | Validation or unprocessable | Show field-level errors |
| 401 | Unauthenticated or expired JWT | Try refresh once, else go to login |
| 403 | Authenticated but not allowed | Show a forbidden state; don't retry |
| 404 | Missing resource | Not-found state |
| 409 | Conflict or business rule (e.g. seat unavailable, hold expired) | Show the backend message; refresh the data |
| 429 | Rate limited by the gateway | Back off; don't hammer retries |
| 5xx | Unexpected | Generic error with the correlation id |

### Gateway path prefixes (base `/api/v1`)

| Area | Prefixes |
| :--- | :--- |
| Auth / users | `/auth/**`, `/users/**`, `/roles/**` |
| Catalog | `/trains`, `/stations`, `/availability`, `/inventory`, `/waitlist`, `/rac`, `/catalog`, `/seat-allocations` |
| Bookings | `/bookings/**` |
| Payments | `/payments/**` |
| Notifications | `/notifications/**` |
| Feedback | `/feedback/**` |
| AI / insights | `/ai/**`, `/recommendations/**` |
| Simulation | `/simulations`, `/simulation`, `/dispatch`, `/copilot`, `/analytics`, `/passenger` |

Don't guess a path. The gateway aggregates OpenAPI docs at `/v3/api-docs/<service>`; use them (or `docs/api/API_INTEGRATION_GUIDE.md` in the backend repo) to confirm request and response shapes.

### Headers

- `Authorization: Bearer <jwt>` on protected calls.
- `X-Correlation-Id`: generated at the edge if absent. Sending your own per request helps tracing **[CONFIRM: whether the client does this]**.
- `X-User-*` headers are injected by the gateway. The frontend **never** sets them.

### Roles

`ROLE_USER`, `ROLE_ADMIN`, `ROLE_OPERATOR`, `ROLE_DISPATCHER`, `ROLE_STATION_MASTER`, `ROLE_SUPPORT`, `ROLE_ANALYST`, `ROLE_SYSTEM`. Use them for route guards and conditional UI, with the caveat in hard rule 4.

### Realtime (WebSocket / STOMP)

| Endpoint | Purpose |
| :--- | :--- |
| `/ws-notify` | User notifications (messages arrive as `RealtimePushMessage`) |
| `/ws/simulation` | Live simulation state: train positions, delays, dispatch decisions |

- Open one connection per feature and clean it up on unmount (unsubscribe and disconnect). No leaked subscriptions.
- Reconnect with backoff, and re-subscribe after reconnect.
- The gateway handles CORS and strips `Origin` on these routes. Don't add workarounds for it in the client.

---

## 5. Product rules that affect the UI

- **Booking flow:** seat availability can change between search and payment. Handle `409` (seat unavailable, hold expired) by refreshing availability and telling the user clearly. Never assume a held seat stays held.
- **Booking states:** PNR lifecycle includes confirmed, RAC, and waitlist (WL). Display the state accurately; don't present RAC or WL as confirmed.
- **Payments:** the provider checkout runs through the backend orchestration (Razorpay/Cashfree). Never compute or trust a payment result on the client. Show the final state from the backend (webhook-confirmed), and handle pending and failed states.
- **MFA:** auth supports MFA. Respect the MFA-required step in the login flow and never bypass or cache MFA completion on the client.
- **Simulation:** the clock runs 1.0x to 60.0x with pause, resume, and reset. AI copilot output is **advisory**. The UI must present it as a recommendation, and any applied action goes through the dispatch endpoints, which the backend validates. Never present AI output as an executed decision.
- **Time:** the backend uses UTC (`Instant`). Convert to the user's or station's local time only at display time.

---

## 6. Configuration

- Env vars are read through **one config module**. Components never touch `import.meta.env` / `process.env` directly **[CONFIRM: env mechanism and prefix]**.
- Every variable has a documented placeholder in `.env.example` and a sensible local default (gateway at `http://localhost:4000`).
- Keep dev, staging, and prod differences in env, never in `if (window.location...)` checks.

---

## 7. Project structure

**[CONFIRM: match the actual layout.]** Follow the existing structure rather than inventing a new one. A typical feature-oriented layout:

```
src/
├── api/            API client, envelope unwrapping, per-service request modules
├── auth/           login, MFA, token handling, route guards
├── features/       booking, catalog, payments, notifications, feedback, insights, simulation
├── components/     shared, presentational UI components
├── hooks/          shared hooks
├── realtime/       STOMP/WebSocket client and subscriptions
├── routes/         route definitions and guards
├── utils/          pure helpers (dates, formatting)
├── types/          shared types
└── config/         env/config module
```

- Match the module you edit. Do not move files or restructure folders unless the task says so.
- Keep API calls out of components: components call hooks, hooks call the `api/` layer.

---

## 8. Build, run, and test commands

**[CONFIRM: scripts in `package.json`.]** Use the exact script names defined there.

```powershell
npm install               # install dependencies (use the project's package manager)
npm run dev               # local dev server
npm run build             # production build
npm run lint              # lint
npm run typecheck         # TypeScript check (if defined)
npm test                  # unit tests
npm test -- <file>        # a single test file
```

- The backend must be running (gateway on 4000) for realtime and end-to-end flows. For UI work, prefer mocking the API in tests.
- Don't commit lockfile changes unless you actually changed dependencies.

---

## 9. Coding conventions

- **Components:** small, single-purpose, functional components with hooks. No class components in new code.
- **TypeScript:** no `any`; type API responses against the envelope. Prefer `unknown` plus narrowing over casting. Don't silence errors with `@ts-ignore` without a reason in a comment.
- **State:** keep server state (fetched data) separate from UI state. Use the project's existing data-fetching and state approach **[CONFIRM: React Query / Redux / Context]**, and don't introduce a second one.
- **Effects:** every `useEffect` with a subscription, timer, or listener returns a cleanup. Declare dependencies correctly; don't disable the exhaustive-deps rule.
- **Forms:** validate on the client for UX, but treat backend validation errors as the source of truth and map them to fields.
- **Loading, empty, and error states** are required for every data-driven view. No blank screens or unhandled promise rejections.
- **Styling:** use the existing styling approach **[CONFIRM: Tailwind / CSS Modules / MUI / etc.]**. No inline style sprawl, no new global CSS without need.
- **Accessibility:** semantic HTML, labels on inputs, keyboard-operable controls, sufficient contrast, `alt` text, and visible focus states. Booking and payment flows must be fully keyboard accessible.
- **Performance:** lazy-load heavy routes (e.g. simulation views); memoize only where it measurably helps; paginate large lists using `PageResponse`; avoid re-render storms from high-frequency simulation messages (batch or throttle updates).
- **Imports:** no deep relative chains (`../../../`); use the configured path alias if one exists. No circular imports.
- **Dead code:** remove unused imports, variables, and commented-out blocks you touch. Don't leave `console.log` behind.

---

## 10. Testing

**[CONFIRM: test runner and libraries.]** Expected: Jest or Vitest with React Testing Library.

- Test behaviour from the user's perspective (what is rendered and what happens on interaction), not implementation details.
- Mock the API client layer, not `fetch` internals. Never depend on a live backend, Kafka, or a real WebSocket in unit tests; mock the realtime client.
- Cover the non-happy paths: `401` / `403` / `409` / `429`, empty results, network failure, and loading states.
- New components and hooks need at least one test. A bug fix needs a regression test.
- Do not claim "all green" without running the relevant tests.

---

## 11. Security

- Sanitize anything rendered as HTML; prefer plain text rendering.
- Don't put secrets or sensitive personal data in URLs, query strings, or logs.
- Don't persist payment card data, MFA secrets, or passwords anywhere on the client.
- Open external links with `rel="noopener noreferrer"`.
- Validate redirect targets (e.g. post-login `returnTo`) so they stay in-app.
- Treat any data from WebSocket messages as untrusted input; validate its shape before use.

---

## 12. Task recipes

- **New API call:** confirm the path and shape from OpenAPI or the integration guide; add a typed function in `api/`; unwrap the envelope there; expose it via a hook; handle loading, error, and empty states; add a test with the API mocked.
- **New page or route:** add the route in `routes/`; apply the role guard if needed; lazy-load it if heavy; add loading, error, and not-found states; keep it keyboard accessible.
- **New realtime subscription:** add it in `realtime/`; subscribe on mount and unsubscribe on unmount; handle reconnect; validate message shape; throttle UI updates if high-frequency.
- **New env variable:** add it to the config module and `.env.example`; document the placeholder; never put a secret in it.
- **Fix a UI bug:** reproduce it with a failing test first when practical; make the minimal fix; confirm the regression test passes.

---

## 13. Troubleshooting

| Symptom | Likely cause and fix |
| :--- | :--- |
| Network errors or CORS errors | Calling a service directly or the wrong base URL. Use the gateway (`http://localhost:4000`). CORS is configured in the gateway only |
| `401` right after login | Token not attached, expired, or the refresh flow failed. Check the auth module and the `Authorization` header |
| `403` on a page that should work | The user lacks the role. Verify the role claim and the route guard |
| Realtime updates stop | Subscription not re-established after reconnect, or the connection was cleaned up on unmount |
| Empty data in local dev | The backend seed data was not loaded. Run the backend seed scripts |
| Env var is `undefined` | Missing from `.env`, wrong prefix, or the dev server wasn't restarted after the change |
| Many re-renders on the simulation page | High-frequency WebSocket messages are updating state directly. Batch or throttle |
| Type errors after a backend change | API shape changed. Re-check the OpenAPI definition and update the types |

---

## 14. Quick reference

| Thing | Value |
| :--- | :--- |
| Gateway | `http://localhost:4000` |
| WebSockets | `/ws-notify`, `/ws/simulation` (via the gateway) |
| OpenAPI per service | `http://localhost:4000/v3/api-docs/<service>` |
| Backend repo docs | `docs/api/API_INTEGRATION_GUIDE.md`, `docs/security/AUTHENTICATION_AND_MFA.md`, `docs/security/RBAC_SPECIFICATION.md` |