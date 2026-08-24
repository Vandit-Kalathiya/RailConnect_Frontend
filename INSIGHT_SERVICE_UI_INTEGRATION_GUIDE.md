# Insight Service — Frontend Integration Guide

Everything in `insight-service` (AI Concierge, predictions, operational analytics) and its
`engagement/` module (real-time recommendation trigger engine), mapped onto **this exact
codebase's existing conventions** — no new architecture is introduced. Where something is
already scaffolded (and most of the pull-based AI surface already is), this guide tells you
precisely what's real vs. mock and what to change. Where something is new (the engagement
module's push-based feed), it follows the same `services/api/*.service.js` +
`executeRequest`/mock-fallback + Context API pattern you already use everywhere else.

> Backend reference: `backend/insight-service/AI_ARCHITECTURE.md`,
> `backend/insight-service/ENGAGEMENT_ARCHITECTURE.md`,
> `backend/insight-service/END_TO_END_TESTING_GUIDE.md`.

---

## 0. Feature map (what exists, what's real, what to build)

| Feature | Backend endpoint(s) | Frontend today | Status |
|---|---|---|---|
| AI Concierge chat | `POST /api/v1/ai/chat` | `aiService.chat()` | **Wired**, but `queryCopilot()` still has a canned-response fallback path used even when the real call could succeed - see §2 |
| Conversation history | `GET /api/v1/ai/conversations`, `GET /api/v1/ai/conversations/{id}/messages` | Not present - sessions are `localStorage`-only | **Missing** - see §2.3 |
| Pull recommendations | `GET /api/v1/ai/recommendations`, `POST /api/v1/ai/recommendations/generate` | `aiService.getRecommendations()` (GET only, mock data) | **Partially wired** - see §3 |
| Delay prediction | `GET /api/v1/ai/predict/delay` | `aiService.predictDelay()` | **Wired** - see §4 |
| Pricing prediction | `POST /api/v1/ai/predict/price` | `aiService.predictPrice()` | **Wired** - see §5 |
| Operational dashboard | `GET /api/v1/ai/analytics/dashboard` (role-gated) | `aiService.getAnalyticsDashboard()` | **Wired**, needs role gate + admin UI - see §6 |
| Operational AI insights | `GET /api/v1/ai/analytics/insights` (role-gated) | Not present | **Missing** - see §6 |
| AI provider status | `GET /api/v1/ai/providers/status` | Not present | **Missing** - see §7 |
| Real-time recommendations/suggestions | `GET /api/v1/recommendations/me`, `POST /{id}/impression\|click\|dismiss`, `GET /{id}/explanation`, WS via existing `insight.events` -> notification-service -> `/user/queue/insights` + `/topic/insights` | Not present; **WS channels already defined but unused** in `wsChannels.js` (`USER_INSIGHTS`, `TOPIC_INSIGHTS`) | **Missing** - see §8 (the main new work) |

**Everything in this table uses `notification-service`'s existing STOMP endpoint** (`ENV_CONFIG.WS_SOCKJS_URL`) - insight-service does not run its own WebSocket server. No new WS infrastructure is needed, only new subscriptions on the client you already have.

---

## 1. Conventions to follow (do not deviate)

1. **Service layer**: one method per endpoint in `src/services/api/*.service.js`, each wrapped in `executeRequest(liveFn, mockFn)` (from `src/services/http/apiClient.js`) so the existing offline/demo-mode fallback keeps working automatically.
2. **Endpoints**: add new paths to `src/config/api.endpoints.js` (`API_ENDPOINTS`), never hardcode a path string inside a component or service method.
3. **State**: Context API only (no new state library). Extend `NotificationContext` for anything notification/insight-shaped; add one new `EngagementContext` (or fold into `NotificationContext` - see §8.4 for the trade-off) for the recommendation feed.
4. **Navigation**: there is no router. New surfaces are either (a) a widget embedded in an existing `currentView` page, or (b) a new `UIContext.currentView` enum value + a branch in `MainAppContent` (`App.jsx`). Do not introduce React Router for this.
5. **Design tokens**: use the existing `@theme` CSS variables in `src/index.css` (`--color-status-success/warning/error/info`, `--color-brand-*`) and the `.rc-card`/`.rc-card-elevated` utility classes - do not hardcode new hex colors (the `ToastContainer` already drifted from this; don't repeat that mistake).
6. **Icons**: `lucide-react`, sized `w-4 h-4`/`w-3.5 h-3.5`, with `dark:` variant classes alongside light ones, matching every other component.
7. **Auth headers**: you never set `X-User-Id` manually - the API Gateway derives it from the JWT (`Authorization: Bearer <token>`, already handled by `apiClient.js`'s interceptor). Role-gated endpoints (`analytics/dashboard`, `analytics/insights`) rely on the same JWT-derived `X-User-Roles`; gate the UI client-side too using `AuthContext`'s `isAdmin/isOperator/isAnalyst` flags so unauthorized users don't even see a 403 flash.

---

## 2. AI Concierge Chat

### 2.1 What's already correct
`aiService.chat({ message, sessionId })` calls `POST /api/v1/ai/chat` - matches the backend exactly (`ChatRequest{conversationId, message}` → note: **rename `sessionId` to `conversationId`** in the payload key, or map it, since the backend DTO field is literally `conversationId`, not `sessionId`).

### 2.2 Fix: stop silently falling back to canned text
`aiService.queryCopilot()` currently does:
```js
try {
  const response = await this.chat({ message: prompt });
  if (response && response.reply) { /* use it */ }
} catch { /* fall through to local intelligence parser */ }
```
This is fine as a *network-down* fallback, but today it also silently swallows a real backend
response shaped differently than expected. The backend's `ChatResponse` is:
```json
{ "conversationId": "...", "reply": "...", "toolsExecuted": ["searchTrainSchedules"] }
```
Update the mapping to surface `toolsExecuted` (this is genuine, LLM-invoked tool usage - see
`AI_ARCHITECTURE.md` §Tool calling - worth showing the user, e.g. a small "Checked live seat
availability" chip under the AI's message, the same way `AIChatMessage` already renders
`meta.model`/`meta.confidence`):
```js
async queryCopilot(prompt = '', conversationId) {
  try {
    const response = await this.chat({ message: prompt, conversationId });
    if (response?.reply) {
      return {
        data: {
          reply: response.reply,
          conversationId: response.conversationId,
          toolsExecuted: response.toolsExecuted || [],
          followUps: [] // backend doesn't produce these yet - keep empty, don't invent
        }
      };
    }
  } catch (err) {
    console.warn('AI chat unavailable, using offline responder', err);
  }
  // ...existing local fallback stays as the network-down path only
}
```
**UX**: render `toolsExecuted` as small `Badge` chips (existing `components/ui/Badge.jsx`) below
the AI message bubble, e.g. "🔍 Checked live schedules". If `toolsExecuted` is empty, render
nothing (never fabricate a badge).

### 2.3 New: persist conversations server-side (replace localStorage-only sessions)
Add to `api.endpoints.js`:
```js
AI: {
  // ...existing
  CONVERSATIONS: '/api/v1/ai/conversations',
  CONVERSATION_MESSAGES: (id) => `/api/v1/ai/conversations/${id}/messages`,
  PROVIDER_STATUS: '/api/v1/ai/providers/status',
  ANALYTICS_INSIGHTS: '/api/v1/ai/analytics/insights',
  GENERATE_RECOMMENDATIONS: '/api/v1/ai/recommendations/generate'
}
```
Add to `ai.service.js`:
```js
async getConversations() {
  return executeRequest(
    () => apiClient.get(API_ENDPOINTS.AI.CONVERSATIONS),
    () => Promise.resolve(this.getChatSessions()) // fall back to localStorage sessions
  );
},
async getConversationMessages(conversationId) {
  return executeRequest(
    () => apiClient.get(API_ENDPOINTS.AI.CONVERSATION_MESSAGES(conversationId)),
    () => Promise.resolve([])
  );
}
```
**UX migration path (don't break existing users mid-session)**: on `AIAssistantPage` mount, if
`ENV_CONFIG.USE_LIVE_BACKEND`, call `getConversations()` and merge/replace the
`localStorage`-sourced session list in `AIChatSidebar` (keep localStorage as the mock-mode
source of truth, matching the existing pattern everywhere else in the app). Each conversation
entry from the backend needs a title - the backend doesn't generate one, so derive it client-side
from the first message the same way `createNewSession` already truncates.

---

## 3. Pull recommendations (`/api/v1/ai/recommendations`)

Rename mentally: this is **user-requested, one-shot** recommendations (e.g. "show me a few good
trains for my usual route") - distinct from §8's **proactive, push** recommendations. Don't let
these two collide in the UI; give them different visual treatment (see §8.5).

Add the missing `generate` call:
```js
async generateRecommendations({ origin, destination, travelClass } = {}) {
  return executeRequest(
    () => apiClient.post(API_ENDPOINTS.AI.GENERATE_RECOMMENDATIONS, null, {
      params: { origin, destination, travelClass }
    }),
    () => this.getRecommendations()
  );
}
```
**Where to surface it**: `ProfilePage`'s `TravelInsights.jsx` currently renders **fully static**
numbers (per the frontend audit) - this is the best target. Replace its hardcoded content with
`aiService.getRecommendations()` on mount, `generateRecommendations()` behind a "Refresh
suggestions" button, and a `SkeletonLoader` while pending. Response shape per item:
```json
{ "trainId": "...", "trainNumber": "12951", "trainName": "...", "origin": "NDLS",
  "destination": "MMCT", "matchScore": 0.94, "reason": "..." }
```
Render `matchScore` as a small percentage badge (color via `--color-status-success` when
`>= 0.85`, `warning` otherwise), and always show `reason` as the card's subtext - this is the
"why" the backend already computes; don't hide it, it's the thing that makes an AI recommendation
trustworthy instead of arbitrary.

---

## 4. Delay prediction

`aiService.predictDelay({ trainNumber, origin, destination })` already matches
`GET /api/v1/ai/predict/delay`. Response:
```json
{ "trainNumber": "12951", "origin": "NDLS", "destination": "MMCT",
  "estimatedDelayMinutes": 5, "delayRisk": "LOW", "onTimeProbability": 0.94, "explanation": "..." }
```
**Where to surface it**: `TrainCard.jsx` (search results) and `TrainDetailsModal.jsx` are the
natural spots - passengers decide *which train to book* here. Add a small `DelayRiskBadge`
component:

```jsx
// components/common/DelayRiskBadge.jsx
const RISK_STYLES = {
  LOW: 'bg-[var(--color-status-success-bg)] text-[var(--color-status-success)]',
  MEDIUM: 'bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning)]',
  HIGH: 'bg-[var(--color-status-error-bg)] text-[var(--color-status-error)]',
  CRITICAL: 'bg-[var(--color-status-error-bg)] text-[var(--color-status-error)] font-semibold'
};
export function DelayRiskBadge({ risk, estimatedDelayMinutes }) {
  if (!risk) return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${RISK_STYLES[risk]}`}>
      {risk === 'LOW' ? '● On time' : `● ~${estimatedDelayMinutes} min delay risk`}
    </span>
  );
}
```
**Performance**: do **not** call `predictDelay` for every train in a search-results list on
render (N+1 network calls against an LLM-backed endpoint is expensive and slow - the backend
doc explicitly calls this out as a thing to avoid). Instead: (a) call it lazily on
`TrainDetailsModal` open (one train, user's actual intent), and (b) if you want it inline in the
list, debounce/limit to visible-viewport rows only (use an `IntersectionObserver`, matching the
"only fetch what's needed" principle used for impressions in §8.3).

---

## 5. Pricing prediction

`aiService.predictPrice({ trainId, travelDate, travelClass })` -> `POST /api/v1/ai/predict/price`.
Response:
```json
{ "trainId": "...", "travelClass": "3A", "baseFare": 1500.00, "predictedFare": 1875.00,
  "surgeMultiplier": 1.25, "demandLevel": "HIGH", "recommendation": "..." }
```
**Where to surface it**: `BookingFlowPage`'s fare-review step, right where the passenger sees the
price - a "why is this the price" moment matters most there. Render as an inline callout (not a
modal - don't block the flow):
```jsx
{demandLevel && demandLevel !== 'LOW' && (
  <div className="rc-card p-3 flex items-start gap-2 text-sm">
    <TrendingUp className="w-4 h-4 text-[var(--color-status-warning)] mt-0.5" />
    <div>
      <p className="font-medium text-text-title dark:text-white">
        {demandLevel} demand{surgeMultiplier > 1 ? ` — ${Math.round((surgeMultiplier - 1) * 100)}% above base fare` : ''}
      </p>
      <p className="text-text-muted dark:text-slate-400">{recommendation}</p>
    </div>
  </div>
)}
```
Call this once when the passenger reaches the fare step (not on every keystroke/re-render) -
cache the result per `(trainId, travelClass, travelDate)` in component state for the duration of
the booking flow.

---

## 6. Operational analytics & AI insights (Ops/Admin)

Both are `@RequireRoles(ADMIN, OPERATOR, ANALYST)` on the backend - **gate the UI the same way**,
using `AuthContext`'s existing `isAdmin`/`isOperator`/`isAnalyst` flags, so a passenger never even
sees a loading spinner for a call that will 403.

Add to `ai.service.js`:
```js
async getOperationalInsights() {
  return executeRequest(
    () => apiClient.get(API_ENDPOINTS.AI.ANALYTICS_INSIGHTS),
    () => Promise.resolve({
      summary: 'Network operating within normal parameters.',
      actionableRecommendations: [],
      networkEfficiencyScore: 0.9,
      topBottleneckCorridor: 'N/A'
    })
  );
}
```
**Where to surface it**: `AdminDashboardPage`'s `AdminOverview` tab already has dashboard-style
cards (currently likely fed by mock/static numbers per the audit) - wire
`getAnalyticsDashboard()` there directly. Add a **new admin tab "AI Insights"** (extend
`UIContext.activeAdminTab` enum + `AdminSidebar`) rendering `getOperationalInsights()`'s
`actionableRecommendations` as a bulleted list and `networkEfficiencyScore` as a radial/gauge
metric using the existing `MetricCard` component pattern. This is generated by an LLM
(`AnalyticsService.getAiOperationalInsights()`), so treat it like the chat surface - it can be
momentarily unavailable; show a "Insights temporarily unavailable" `SkeletonLoader`-style
placeholder, not an error toast (this isn't a user-facing failure worth alarming an ops user
over).

---

## 7. AI provider status (small, admin-only)

Add:
```js
async getProviderStatus() {
  return executeRequest(
    () => apiClient.get(API_ENDPOINTS.AI.PROVIDER_STATUS),
    () => Promise.resolve({ activeProvider: 'GEMINI', activeModel: 'gemini-3.5-flash', geminiEnabled: true, openaiEnabled: true })
  );
}
```
**Where to surface it**: a small pill in `AdminOverview` or a system-health page (Ops Control
Room already has `SystemHealthPage.jsx` for microservice health - add an "AI Providers" card
there): `● GEMINI (gemini-3.5-flash)` in brand color when `activeProvider !== 'NONE'`, red/`NONE`
with a "No AI provider configured" message otherwise. This is a debugging/ops tool, not
passenger-facing - keep it minimal.

---

## 8. Real-time recommendations & suggestions (the engagement module) — main new work

This is the part with no scaffolding yet. It has two halves: **push** (WebSocket, instant) and
**pull** (REST catch-up feed, `/api/v1/recommendations/me`) - build both, they're complementary,
not alternatives (a user who was offline when a recommendation was generated must still see it).

### 8.1 New service file: `src/services/api/engagement.service.js`
```js
import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const engagementService = {
  async getMyRecommendations(page = 0, size = 20) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.ENGAGEMENT.RECOMMENDATIONS_ME, { params: { page, size } }),
      () => Promise.resolve({ content: [], pageNumber: 0, pageSize: size, totalElements: 0, totalPages: 0, first: true, last: true })
    );
  },
  async recordImpression(id) {
    return executeRequest(() => apiClient.post(API_ENDPOINTS.ENGAGEMENT.IMPRESSION(id)), () => Promise.resolve());
  },
  async recordClick(id) {
    return executeRequest(() => apiClient.post(API_ENDPOINTS.ENGAGEMENT.CLICK(id)), () => Promise.resolve());
  },
  async recordDismiss(id) {
    return executeRequest(() => apiClient.post(API_ENDPOINTS.ENGAGEMENT.DISMISS(id)), () => Promise.resolve());
  },
  async getExplanation(id) {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.ENGAGEMENT.EXPLANATION(id)), () => Promise.resolve(null));
  }
};
export default engagementService;
```
Add to `api.endpoints.js`:
```js
ENGAGEMENT: {
  RECOMMENDATIONS_ME: '/api/v1/recommendations/me',
  IMPRESSION: (id) => `/api/v1/recommendations/${id}/impression`,
  CLICK: (id) => `/api/v1/recommendations/${id}/click`,
  DISMISS: (id) => `/api/v1/recommendations/${id}/dismiss`,
  EXPLANATION: (id) => `/api/v1/recommendations/${id}/explanation`
}
```
Response shape for `RECOMMENDATIONS_ME` (a `PageResponse<RecommendationCardDto>`, the exact same
envelope shape `booking.service.js` already parses elsewhere):
```json
{ "content": [{ "id": "...", "category": "DELAY_IMPACT", "title": "Your train is delayed 25 min",
  "body": "Train 12951 is currently running approximately 25 minutes behind schedule.",
  "reason": "Because a train you're booked on is currently delayed.", "createdAt": "..." }],
  "pageNumber": 0, "pageSize": 20, "totalElements": 3, "totalPages": 1, "first": true, "last": true }
```

### 8.2 WebSocket wiring — activate the channels that already exist
Add helpers to `wsChannels.js` (both channels are already declared, just unused):
```js
subscribeToUserInsights(callback) {
  return wsService.subscribe(WS_CHANNELS.USER_INSIGHTS, callback);
},
subscribeToInsightBroadcasts(callback) {
  return wsService.subscribe(WS_CHANNELS.TOPIC_INSIGHTS, callback);
}
```
Then in `NotificationContext.jsx`, alongside the existing three subscriptions in the
`isAuthenticated` effect:
```js
const subInsightsId = wsChannels.subscribeToUserInsights((insight) => {
  const formatted = formatNotificationItem({
    id: insight.insightId || insight.id || `insight_${Date.now()}`,
    subject: insight.title, message: insight.summary || insight.message,
    category: insight.category || insight.type, eventType: insight.type,
    createdAt: insight.createdAt
  });
  if (formatted) {
    setNotifications((prev) => [formatted, ...prev.filter((n) => n.id !== formatted.id)]);
    showToast(severityToToastType(insight.severity), formatted.title, formatted.message);
  }
});
```
with a tiny mapper (`severityToToastType`) since the backend's `InsightEventPayload.severity` is
`INFO|WARNING|CRITICAL|SUCCESS` while `ToastContainer` expects `success|warning|error|info`:
```js
const severityToToastType = (s) => ({ CRITICAL: 'error', WARNING: 'warning', SUCCESS: 'success', INFO: 'info' }[s] || 'info');
```
Don't forget `wsService.unsubscribe(subInsightsId)` in the effect's cleanup, matching the other
three subscriptions right above it.

**Payload note**: the backend field is `InsightEventPayload.summary`/`title`/`type`/`severity`,
*not* `RecommendationCardDto`'s `body`/`category`/`reason` - the WS push and the REST catch-up
feed are deliberately two different shapes (the WS payload is a lightweight notification; the
REST feed is the full, explainable record). Normalize both into one internal shape in
`formatNotificationItem` rather than branching UI components on which source produced it.

### 8.3 Impression/click/dismiss - closing the feedback loop
This is what makes the backend's `HistoricalFeedbackRankingStrategy` actually learn (see
`ENGAGEMENT_ARCHITECTURE.md`). Wire it wherever a recommendation card renders, whether it came
from the WS push (as a toast/drawer item) or the REST feed:

- **Impression**: fire once, when the card genuinely becomes visible - not on mount if it's below
  the fold. Use `IntersectionObserver` (a `useOnScreen(ref)` hook is a good, minimal addition to
  `src/utils/` following the existing hook-free-utils convention, or a small custom hook file if
  you introduce a `hooks/` folder):
  ```jsx
  const ref = useRef(null);
  const seen = useOnScreen(ref, { threshold: 0.5 });
  useEffect(() => {
    if (seen && !impressionSent.current) {
      engagementService.recordImpression(recommendation.id);
      impressionSent.current = true; // never double-fire
    }
  }, [seen]);
  ```
- **Click**: fire on the card's primary CTA click, *before* navigating away (fire-and-forget,
  don't block navigation on the response).
- **Dismiss**: fire on an explicit "X" dismiss control - this is a real, distinct signal from
  "never saw it," so give every recommendation card a dismiss affordance even outside the
  notification drawer (e.g. a small `X` top-right on an inline banner variant).

### 8.4 Where recommendations should live in the UI (information architecture)
Don't just dump everything into the existing generic `NotificationDrawer` - the backend already
gives you a `category` (`DELAY_IMPACT`/`WAITLIST_PROMOTION`/`ABANDONED_SEAT_HOLD`/
`POST_CANCELLATION_REBOOK`/`POST_JOURNEY_REVIEW`) and a `reason` string precisely so you *can*
differentiate. Recommended layering:

1. **Toast** (`ToastContainer`, already wired via §8.2) — the instant, glanceable version. Every
   push notification gets one, regardless of category.
2. **Notification Drawer** (`NotificationDrawer`, extend the existing `getNotificationIcon`/
   `getCategoryLabel` heuristics with explicit cases for the 5 category values instead of
   keyword-guessing - you have the real enum now, use it) — the persistent inbox. This is where
   `TOPIC_INSIGHTS` broadcasts and `USER_INSIGHTS` private pushes both land, merged with ordinary
   notifications by recency.
3. **Dedicated "For You" panel** (new, on `HomePage` and/or `ProfilePage`) — the REST catch-up
   feed (`GET /recommendations/me`), rendered as a small horizontally-scrollable card row (reuse
   the visual language of `PopularRoutes`/recommendation cards already on `HomePage`, not a new
   pattern), each card carrying the `reason` as a one-line subtext and an "ℹ️" that opens the
   `ExplanationModal` below. Paginate with the existing `PageResponse` fields - don't fetch all
   pages at once; a simple "Load more" button using `pageNumber+1`/`last` is enough (no need for
   infinite-scroll virtualization at this data volume).
4. **Explanation modal** (new, small) — reuses `components/ui/Modal.jsx`:
   ```jsx
   <Modal isOpen={open} onClose={close} size="sm" title="Why am I seeing this?">
     <p className="text-sm text-text-body dark:text-slate-300">{explanation.reason}</p>
     <details className="mt-3 text-xs text-text-muted">
       <summary className="cursor-pointer">Score breakdown</summary>
       <ul className="mt-1 space-y-0.5">
         {Object.entries(explanation.scoreBreakdown).map(([k, v]) => (
           <li key={k} className="flex justify-between"><span>{k}</span><span className="rc-number">{v.toFixed(2)}</span></li>
         ))}
       </ul>
     </details>
   </Modal>
   ```
   Fetch lazily via `engagementService.getExplanation(id)` only when the modal opens - never
   pre-fetch explanations for a whole feed page.

Keep §3's pull recommendations visually distinct (e.g. a "✨ Suggested for you" label, no
category badge) from §8's proactive ones (which always show a category badge and a `reason`) -
conflating "you asked, here's an answer" with "we noticed something and acted" will confuse users
about why they're being messaged, which undermines the whole trust point of having a `reason` at
all.

### 8.5 Unread count & badge
`NotificationContext.unreadCount` already exists and is already wired to the Navbar bell -
recommendations merged into the same `notifications[]` array (per §8.2) get counted for free. No
separate badge system needed.

---

## 9. Loading / empty / error states (apply consistently to everything above)

- **Loading**: reuse `SkeletonLoader` - never a blank flash, never a full-page spinner for a
  small widget (delay badge, pricing callout).
- **Empty**: hand-build a small centered icon + one-line message block matching
  `NotificationDrawer`'s existing "No Notifications Yet" pattern (icon, heading, muted subtext) -
  don't leave a blank card. For the "For You" panel specifically: "No recommendations right now —
  check back after your next booking."
- **Error**: AI-backed endpoints (chat, predictions, insights) can be legitimately unavailable
  (see `AI_ARCHITECTURE.md`'s graceful-failure design) - the backend already returns a clear,
  human-readable message in these cases (e.g. `explanation`/`recommendation` text says
  "Rule-based estimate..." when AI is down) rather than an HTTP error. Render that text as-is, do
  **not** show a red error toast for a 200-OK response with degraded content - only toast/alert on
  actual HTTP failures (`ApiError`).
- **Accessibility**: any toast/insight pushed via WebSocket should be announced via
  `aria-live="polite"` on the toast container (check `ToastContainer` already has this; add it if
  not) so screen-reader users aren't only relying on visual toasts for time-sensitive alerts like
  `DELAY_IMPACT`.

---

## 10. Verification checklist

Cross-reference with `backend/insight-service/END_TO_END_TESTING_GUIDE.md` §6 for how to
trigger each scenario from the backend side (Kafka producer commands) while watching the UI:

- [ ] Chat sends `conversationId` (not `sessionId`) and renders `toolsExecuted` chips.
- [ ] Conversation list loads from `GET /conversations` when live backend is on.
- [ ] Pull recommendations render `matchScore` + `reason`, "Refresh" calls `generate`.
- [ ] Delay badge appears on train cards without one network call per row (lazy/viewport-gated).
- [ ] Pricing callout appears once per fare-review step, not per render.
- [ ] Admin "AI Insights" tab is invisible to non-`ADMIN/OPERATOR/ANALYST` users.
- [ ] Publishing a `BookingConfirmed` + delayed `simulation.delay.event` (per the backend guide)
      produces: a toast, a drawer entry, and a "For You" feed entry with a working explanation
      modal - all three, from one backend event.
- [ ] Impression fires once per card (verify via network tab - no duplicate POSTs on re-render).
- [ ] Dismissing a recommendation removes it from the panel and doesn't reappear on refresh.

---

## 11. Component Hierarchy & File Structure

Here is the exact frontend component structure for the intelligence layer:

```
src/
├── config/
│   ├── api.endpoints.js               # [MODIFY] Registered AI & ENGAGEMENT endpoint constants
│   └── wsChannels.js                  # [MODIFY] Subscriptions for USER_INSIGHTS & TOPIC_INSIGHTS
├── services/
│   └── api/
│       ├── ai.service.js              # [MODIFY] AI Concierge, predictions, ops analytics
│       └── engagement.service.js      # [NEW] Proactive recommendations, feedback & explainability
├── hooks/
│   └── useOnScreen.js                 # [NEW] IntersectionObserver for recommendation impression telemetry
├── components/
│   ├── ai/
│   │   ├── AIChatMessage.jsx          # [MODIFY] Support toolsExecuted chip rendering
│   │   ├── AiProviderStatusBadge.jsx  # [NEW] Active LLM provider & health status indicator
│   │   └── DelayRiskBadge.jsx         # [NEW] Real-time delay risk indicator for search results
│   ├── booking/
│   │   └── SurgePricingCallout.jsx    # [NEW] Dynamic pricing & demand surge alert in booking funnel
│   ├── engagement/
│   │   ├── RecommendationCard.jsx     # [NEW] Proactive suggestion card with telemetry tracking
│   │   ├── RecommendationExplanationModal.jsx # [NEW] "Why am I seeing this?" modal
│   │   └── ForYouPanel.jsx            # [NEW] "For You" proactive suggestion shelf on Home/Profile
│   ├── profile/
│   │   └── TravelInsights.jsx         # [MODIFY] Wire to live aiService.getRecommendations()
│   └── admin/
│       └── AiStrategicBriefing.jsx    # [NEW] Executive ops briefing & bottleneck detector
└── context/
    └── NotificationContext.jsx        # [MODIFY] Ingest insight.events from WebSocket stream
```

---

## 12. Full Component Source Code & Implementation Blueprints

### 12.1 Viewport Telemetry Hook: `src/hooks/useOnScreen.js`
Ensures impression events only fire when a recommendation card is genuinely visible to the user:

```javascript
import { useState, useEffect } from 'react';

/**
 * Tracks if an element is visible in the viewport using IntersectionObserver.
 * @param {React.RefObject} ref 
 * @param {IntersectionObserverInit} options 
 * @returns {boolean} isIntersecting
 */
export function useOnScreen(ref, options = { threshold: 0.5 }) {
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);
    return () => observer.unobserve(element);
  }, [ref, options]);

  return isIntersecting;
}
```

---

### 12.2 Proactive Suggestion Card: `src/components/engagement/RecommendationCard.jsx`
Handles all 5 backend trigger categories (`DELAY_IMPACT`, `WAITLIST_PROMOTION`, `ABANDONED_SEAT_HOLD`, `POST_CANCELLATION_REBOOK`, `POST_JOURNEY_REVIEW`), tracks impressions/clicks, and offers dismiss and explainability actions:

```jsx
import React, { useRef, useEffect } from 'react';
import { Clock, ShieldAlert, Sparkles, ArrowRight, X, HelpCircle, RefreshCw } from 'lucide-react';
import { useOnScreen } from '../../hooks/useOnScreen.js';
import { engagementService } from '../../services/api/engagement.service.js';

const CATEGORY_CONFIG = {
  DELAY_IMPACT: {
    label: 'Delay Assist',
    icon: Clock,
    borderClass: 'border-l-4 border-l-amber-500',
    bgClass: 'bg-amber-500/5 dark:bg-amber-500/10',
    iconColor: 'text-amber-500'
  },
  WAITLIST_PROMOTION: {
    label: 'Seat Confirmed',
    icon: Sparkles,
    borderClass: 'border-l-4 border-l-emerald-500',
    bgClass: 'bg-emerald-500/5 dark:bg-emerald-500/10',
    iconColor: 'text-emerald-500'
  },
  ABANDONED_SEAT_HOLD: {
    label: 'Expiring Hold',
    icon: ShieldAlert,
    borderClass: 'border-l-4 border-l-blue-500',
    bgClass: 'bg-blue-500/5 dark:bg-blue-500/10',
    iconColor: 'text-blue-500'
  },
  POST_CANCELLATION_REBOOK: {
    label: 'Rebook Alternative',
    icon: RefreshCw,
    borderClass: 'border-l-4 border-l-purple-500',
    bgClass: 'bg-purple-500/5 dark:bg-purple-500/10',
    iconColor: 'text-purple-500'
  },
  POST_JOURNEY_REVIEW: {
    label: 'Trip Feedback',
    icon: Sparkles,
    borderClass: 'border-l-4 border-l-slate-400',
    bgClass: 'bg-slate-500/5 dark:bg-slate-500/10',
    iconColor: 'text-slate-400'
  }
};

export function RecommendationCard({ recommendation, onAction, onDismiss, onExplain }) {
  const cardRef = useRef(null);
  const isVisible = useOnScreen(cardRef, { threshold: 0.6 });
  const impressionRecorded = useRef(false);

  const config = CATEGORY_CONFIG[recommendation.category] || CATEGORY_CONFIG.DELAY_IMPACT;
  const CategoryIcon = config.icon;

  // Closed-loop impression feedback
  useEffect(() => {
    if (isVisible && !impressionRecorded.current && recommendation.id) {
      engagementService.recordImpression(recommendation.id);
      impressionRecorded.current = true;
    }
  }, [isVisible, recommendation.id]);

  const handleCtaClick = () => {
    engagementService.recordClick(recommendation.id);
    if (onAction) onAction(recommendation);
  };

  const handleDismiss = (e) => {
    e.stopPropagation();
    engagementService.recordDismiss(recommendation.id);
    if (onDismiss) onDismiss(recommendation.id);
  };

  return (
    <div
      ref={cardRef}
      className={`rc-card p-4 transition-all duration-200 hover:shadow-md relative overflow-hidden flex flex-col justify-between ${config.borderClass} ${config.bgClass}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`p-1.5 rounded-lg bg-surface-card dark:bg-slate-800 shadow-2xs ${config.iconColor}`}>
              <CategoryIcon className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-title dark:text-slate-200">
              {config.label}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onExplain(recommendation.id)}
              title="Why am I seeing this?"
              className="p-1 rounded-md text-text-muted hover:text-text-title dark:hover:text-white transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDismiss}
              title="Dismiss suggestion"
              className="p-1 rounded-md text-text-muted hover:text-rose-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h4 className="mt-2.5 text-sm font-semibold text-text-title dark:text-white leading-snug">
          {recommendation.title}
        </h4>
        <p className="mt-1 text-xs text-text-body dark:text-slate-300 line-clamp-2 leading-relaxed">
          {recommendation.body}
        </p>

        {recommendation.reason && (
          <p className="mt-2 text-[11px] text-text-muted dark:text-slate-400 italic">
            💡 {recommendation.reason}
          </p>
        )}
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-border-subtle/40 dark:border-slate-700/40 flex justify-end">
        <button
          onClick={handleCtaClick}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary dark:text-blue-400 hover:underline"
        >
          View Details <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
```

---

### 12.3 Explainability Modal: `src/components/engagement/RecommendationExplanationModal.jsx`
Provides complete transparency into why a recommendation was generated and scored:

```jsx
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal.jsx';
import { engagementService } from '../../services/api/engagement.service.js';
import { CheckCircle2, Sliders, ShieldCheck } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';

export function RecommendationExplanationModal({ isOpen, onClose, recommendationId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && recommendationId) {
      setLoading(true);
      engagementService.getExplanation(recommendationId)
        .then(res => setData(res.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false));
    }
  }, [isOpen, recommendationId]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Why am I seeing this?" size="md">
      {loading ? (
        <div className="space-y-3 p-2">
          <SkeletonLoader className="h-4 w-3/4 rounded" />
          <SkeletonLoader className="h-16 w-full rounded" />
          <SkeletonLoader className="h-20 w-full rounded" />
        </div>
      ) : data ? (
        <div className="space-y-4 text-sm text-text-body dark:text-slate-300">
          <div className="p-3.5 rounded-xl bg-surface-muted dark:bg-slate-800/60 border border-border-subtle dark:border-slate-700">
            <h5 className="text-xs font-semibold text-text-title dark:text-white uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Trigger Reason
            </h5>
            <p className="text-xs leading-relaxed text-text-body dark:text-slate-200">
              {data.reason}
            </p>
          </div>

          {data.scoreBreakdown && (
            <div className="p-3.5 rounded-xl bg-surface-muted dark:bg-slate-800/60 border border-border-subtle dark:border-slate-700">
              <div className="flex items-center justify-between mb-2.5">
                <h5 className="text-xs font-semibold text-text-title dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-blue-500" /> Ranking Score Breakdown
                </h5>
                <span className="text-xs font-bold text-brand-primary dark:text-blue-400">
                  Match: {Math.round((data.score || 0) * 100)}%
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {Object.entries(data.scoreBreakdown).map(([metric, val]) => (
                  <div key={metric}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="capitalize">{metric.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                      <span className="font-semibold font-mono">{Math.round(val * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-primary dark:bg-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, val * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 text-[11px] text-text-muted dark:text-slate-400 p-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              Generated deterministically using live railway operation events and your active preferences.
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-text-muted p-4 text-center">Explanation details currently unavailable.</p>
      )}
    </Modal>
  );
}
```

---

### 12.4 "For You" Suggestion Shelf: `src/components/engagement/ForYouPanel.jsx`
Renders the proactive recommendation feed on `HomePage` or `ProfilePage`:

```jsx
import React, { useState, useEffect } from 'react';
import { engagementService } from '../../services/api/engagement.service.js';
import { RecommendationCard } from './RecommendationCard.jsx';
import { RecommendationExplanationModal } from './RecommendationExplanationModal.jsx';
import { Sparkles, ChevronRight } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';

export function ForYouPanel({ onSelectRecommendation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [explainingId, setExplainingId] = useState(null);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const res = await engagementService.getMyRecommendations(0, 5);
      setItems(res?.data?.content || []);
    } catch (err) {
      console.warn('Could not load recommendation feed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleDismiss = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  if (loading) {
    return (
      <div className="my-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-brand-primary" />
          <h3 className="text-sm font-semibold text-text-title dark:text-white">Smart Rail Assist</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <SkeletonLoader className="h-32 rounded-xl" />
          <SkeletonLoader className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="my-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-primary animate-pulse" />
          <h3 className="text-sm font-bold text-text-title dark:text-white">Smart Rail Assist</h3>
          <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-brand-primary/10 text-brand-primary">
            For You
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => (
          <RecommendationCard
            key={item.id}
            recommendation={item}
            onAction={onSelectRecommendation}
            onDismiss={handleDismiss}
            onExplain={(id) => setExplainingId(id)}
          />
        ))}
      </div>

      <RecommendationExplanationModal
        isOpen={Boolean(explainingId)}
        onClose={() => setExplainingId(null)}
        recommendationId={explainingId}
      />
    </section>
  );
}
```

---

### 12.5 Real-Time Delay Risk Badge: `src/components/ai/DelayRiskBadge.jsx`

```jsx
import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';

const RISK_CONFIG = {
  LOW: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-500/30',
    icon: ShieldCheck,
    label: 'On Time'
  },
  MEDIUM: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
    icon: AlertTriangle,
    label: 'Moderate Delay Risk'
  },
  HIGH: {
    bg: 'bg-rose-500/10 dark:bg-rose-500/20',
    text: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-500/30',
    icon: AlertOctagon,
    label: 'High Delay Risk'
  }
};

export function DelayRiskBadge({ risk = 'LOW', estimatedDelayMinutes = 0, onTimeProbability, showProbability = false }) {
  const config = RISK_CONFIG[risk?.toUpperCase()] || RISK_CONFIG.LOW;
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>
        {estimatedDelayMinutes > 0 ? `~${estimatedDelayMinutes}m delay expected` : config.label}
      </span>
      {showProbability && onTimeProbability != null && (
        <span className="opacity-75 text-[10px] pl-1 border-l border-current/30 font-mono">
          {Math.round(onTimeProbability * 100)}%
        </span>
      )}
    </div>
  );
}
```

---

### 12.6 Operations AI Strategic Briefing: `src/components/admin/AiStrategicBriefing.jsx`

```jsx
import React, { useState, useEffect } from 'react';
import { aiService } from '../../services/api/ai.service.js';
import { Sparkles, AlertTriangle, CheckCircle } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';

export function AiStrategicBriefing() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiService.getOperationalInsights()
      .then(res => setInsights(res.data))
      .catch(() => setInsights(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonLoader className="h-44 w-full rounded-2xl" />;
  if (!insights) return null;

  return (
    <div className="rc-card p-6 bg-gradient-to-br from-brand-primary/5 via-transparent to-blue-500/5 border border-brand-primary/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-brand-primary text-white">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-bold text-text-title dark:text-white text-base">
              AI Operational Strategic Copilot
            </h3>
            <p className="text-xs text-text-muted dark:text-slate-400">
              Grounded real-time analysis across network dispatch & telemetry
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-text-muted">Network Efficiency</span>
          <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            {Math.round(insights.networkEfficiencyScore * 100)}%
          </div>
        </div>
      </div>

      <p className="text-sm text-text-body dark:text-slate-200 leading-relaxed font-medium">
        {insights.summary}
      </p>

      {insights.topBottleneckCorridor && (
        <div className="mt-3.5 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span><strong>Critical Bottleneck:</strong> {insights.topBottleneckCorridor}</span>
        </div>
      )}

      {insights.actionableRecommendations?.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border-subtle dark:border-slate-700/60">
          <h4 className="text-xs font-semibold text-text-title dark:text-white uppercase tracking-wider mb-2">
            Recommended Dispatch Actions
          </h4>
          <ul className="space-y-2">
            {insights.actionableRecommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-text-body dark:text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

---

## 13. State Management & Navigation Flow

1. **Routing Strategy:** RailConnect uses a state-driven view manager (`UIContext.currentView`) without React Router. All insight widgets are embedded components inside views (`HOME`, `SEARCH_RESULTS`, `BOOKING_FLOW`, `PROFILE`, `ADMIN_DASHBOARD`, `ASSISTANT`).
2. **WebSocket Lifecycle:** STOMP subscriptions are initiated in `NotificationContext.jsx` upon user authentication and cleaned up when unmounting.
3. **Role Gating:** The AI Analytics & Strategic Briefing features are gated using `AuthContext.isAdmin`, `AuthContext.isOperator`, or `AuthContext.isAnalyst`. Unauthorized roles never make calls to `/api/v1/ai/analytics/*`.

---

## 14. UX Micro-Interactions, Design System & Accessibility

- **Design Tokens:** Use CSS variables defined in `src/index.css` (`--color-brand-primary`, `--color-status-success`, `--color-status-warning`, `--color-status-error`).
- **Cards & Elevation:** Use `.rc-card` and `.rc-card-elevated` for smooth dark-mode compatibility.
- **Accessibility:** Ensure all incoming WebSocket toasts are announced to assistive technology with `aria-live="polite"`.

---

*End of complete RailConnect Insight Service UI Integration Guide.*
