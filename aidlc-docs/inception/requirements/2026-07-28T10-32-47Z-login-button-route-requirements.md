# Requirements — Login button not working / should route to separate login page

Run: `2026-07-28T10-32-47Z-login-button-route`
Mode: **HEADLESS** (no human reviewer in-session). All open axes were self-answered under the Follow-up/Anti-Invention protocol and are listed in **Assumptions** below with full traceability to the answered questions file: `2026-07-28T10-32-47Z-login-button-route-requirement-verification-questions.md`.

## 1. Intent Analysis

- **Clarity**: Vague — the one-line report ("Login button not working. it should route to a separate login page") does not specify which control, what "not working" means concretely, or confirm awareness that a separate login page already exists. [Source: Q1, Q2, Q3 answers]
- **Type**: Bug Fix (navigation/routing defect), bordering on Enhancement (hardening + regression test).
- **Scope**: Single Component — the header nav block in `frontend/src/App.js` (lines 36–41). [Source: Q2 answer]
- **Complexity**: Simple. No backend, state-management, or data-model changes required. [Source: Q4 answer]
- **Depth selected**: `standard` — request is Vague per classification, but complexity is Simple and scope is Single Component; not escalated to `comprehensive` because the codebase inspection (RE-lite via direct file reads, since no formal `reverse-engineering` artifacts exist yet for this workspace and this is a small brownfield touch) resolved most technical unknowns quickly. Escalation trigger (Vague+Complex+High risk) not met.

## 2. Problem Statement

**Reported behavior**: User states the "Login button" does not work and expects it to route to a separate login page.

**Current behavior found in code** [Source: RE-lite read of `frontend/src/App.js` L36-41, `frontend/src/screens/SigninScreen.js`]:
- A separate login page already exists: `SigninScreen` component, mounted at route `/signin` via `<Route path="/signin" component={SigninScreen} />` (`App.js` L80).
- The header's logged-out nav control is `<Link to="/signin">Sign In</Link>` (`App.js` L41), which uses `react-router-dom`'s `<Link>` — this performs correct client-side, non-reloading navigation to `/signin` when rendered inside the surrounding `<BrowserRouter>`.
- At the source level, this control **already** satisfies the literal request ("should route to a separate login page") — `/signin` is separate and `<Link>` performs a proper client-side route change.
- **However**, the header's adjacent `Cart` control at L37 is `<a href="cart.html">Cart</a>` — a raw anchor to a static HTML path that does not exist in this SPA. Clicking it triggers a full browser navigation and would 404 (or otherwise fail) under both the CRA dev server and any static/SPA-fallback deployment. This is the textbook "button not working, doesn't route" pattern in this codebase, and is the most likely root cause pattern behind a "login button not working" style report if the report was based on a stale build, a different branch, or user confusion between Cart and Sign In. [Source: RE-lite read L37]

**Expected behavior** (per user request, resolved via Q1/Q3 answers): The Sign In control in the header must reliably and visibly route the user, via client-side navigation (no full page reload, no 404), to the existing separate `/signin` page (`SigninScreen`), in both a fresh assessment and as a protected-against-regression guarantee.

**Gap this requirement closes**: Even though the current `Sign In` `<Link>` appears correct, there is no automated test asserting this behavior, so a future edit (e.g. someone "fixing" it by copying the Cart anchor pattern, or a merge conflict) could silently reintroduce the exact bug being reported, with no CI signal. The fix scope is therefore: (a) verify/confirm the existing Sign In control is correct, (b) make the intent explicit and regression-proof, and (c) flag — but not fix — the Cart anchor as a related, out-of-scope finding.

## 3. Functional Requirements

FR1. The header (logged-out state) MUST render a clearly labeled "Sign In" control ("Login"-equivalent) inside the app's `<BrowserRouter>` context. [Source: Q2, Q7 answers]

FR2. The Sign In control MUST be implemented using client-side routing (react-router `<Link to="/signin">` or equivalent `history.push('/signin')`), NOT a plain `<a href>`/static anchor. [Source: Q6 answer]

FR3. Clicking the Sign In control MUST navigate the browser to the existing `/signin` route without a full page reload and without a 404, and MUST render the existing `SigninScreen` component (login form: email, password, Sign-In submit button, link to Register). [Source: Q3, Q7 answers]

FR4. The fix MUST NOT introduce a new page/route, MUST NOT rename `/signin`, and MUST NOT alter `SigninScreen`'s existing behavior (email/password fields, `redirect` query-string handling, link to `/register`). [Source: Q3, Q4 answers]

FR5. When the user is already authenticated (`userInfo` present in Redux `userSignin` state), the header continues to show the user's name linking to `/profile` instead of Sign In (existing behavior, must not regress). [Source: RE-lite read L38-40; edge case captured per Acceptance below]

FR6. The related `Cart` anchor (`<a href="cart.html">Cart</a>`) is explicitly OUT OF SCOPE for this fix and MUST be left unmodified; it is documented here as a related observation for a separate follow-up ticket. [Source: Q5 answer]

## 4. Non-Functional Requirements

NFR1. **Reliability/Regression-safety**: Add or confirm a test (unit/component test via React Testing Library, or an existing test suite entry) asserting that clicking the Sign In control results in a route change to `/signin` without a full-page navigation event. [Source: Q7 answer]

NFR2. **No backend impact**: No changes to `backend/server.js`, authentication endpoints, or JWT handling. [Source: Q4 answer]

NFR3. **No styling/UX redesign**: Visual styling of the Sign In control and SigninScreen form is unchanged; only navigation correctness is in scope. [Source: Q4 answer]

NFR4. **Minimal diff / low risk**: Change should be the smallest diff that satisfies FR1–FR3 (e.g., confirming/adding a test, or a one-line fix if any subtle issue is found in the Link component during implementation review — none identified from static reading, but Construction phase code-generator must re-verify at implementation time rather than assuming this doc is exhaustive).

NFR5. **Property-based testing**: Not enforced for this change — UI navigation fix has no data-transformation/serialization logic. [Source: extension opt-in answer]

NFR6. **Security baseline**: Not enforced as blocking for this change — no auth-logic, credential, or endpoint changes are involved. [Source: extension opt-in answer]

## 5. Scope & Non-Goals

**In scope**:
- The header Sign In control in `frontend/src/App.js` and its navigation to `/signin`.
- A regression test/assertion for that navigation behavior.

**Explicitly out of scope (non-goals)**:
- Redesigning or restyling `SigninScreen` or the Sign In control.
- Any backend/auth logic changes (`backend/server.js`, `frontend/src/actions/userActions.js`).
- Fixing the sibling `Cart` anchor bug pattern (`<a href="cart.html">`) — noted as a related finding only, tracked separately.
- Renaming routes, adding new pages, or changing the `/signin` URL contract (e.g. `SigninScreen`'s `redirect` query param usage by `RegisterScreen` and others must remain intact).

## 6. Acceptance Criteria

AC1. Given a logged-out user on any page, when they click the "Sign In" header control, then the browser URL changes to `/signin` and the `SigninScreen` form renders, with NO full-page reload (verifiable by absence of a browser navigation/network document request — i.e., SPA history push only).

AC2. Given a logged-out user, the Sign In control is rendered using `<Link>` (or equivalent SPA navigation), not a raw `<a href>` pointing at a non-existent static path.

AC3. Given an already-logged-in user (`userInfo` truthy in `userSignin` Redux state), the header shows the user's name linking to `/profile`, and no "Sign In" control is shown (existing behavior preserved, not broken by this change).

AC4. The `SigninScreen` login form (email/password fields, Signin submit button, link to Register) continues to function exactly as before — this fix touches navigation only.

AC5. The `Cart` control's `<a href="cart.html">` remains untouched by this change (verifiable via diff review) — the fix's diff footprint does not extend beyond the Sign In control and its test.

AC6. A test exists (new or already-passing) that fails if the Sign In control regresses to a plain anchor / broken route.

## 7. Edge Cases

- User is logged out, navigates directly to `/signin` via URL (not via the button) — should still render `SigninScreen` (existing `<Route>` behavior, unaffected by this fix).
- User is logged in, then logs out (state transition) — header must switch from `{userInfo.name} → /profile` back to `Sign In → /signin` without a page reload (Redux state-driven, already existing behavior; call out in test if convenient, not mandatory for this fix's minimal scope).
- Mobile/sidebar menu — the sidebar menu (`.sidebar`) is a separate nav element from the header Sign In link; this fix's scope is the header control only, not the sidebar menu, since the user's report says "button," not "menu item," and the sidebar has no independent login link. [Source: RE-lite read L58-71]

## 8. Assumptions (headless self-answers — ALL derived from `2026-07-28T10-32-47Z-login-button-route-requirement-verification-questions.md`)

1. **[Q1]** "Login button not working" refers to the header Sign In control possibly being affected by the same broken-anchor pattern visible on the adjacent Cart control; at the source level the Sign In control is currently implemented correctly via `<Link>`.
2. **[Q2]** "Login button" = the existing header "Sign In" `<Link>` in `App.js`; there is no other login-labeled control in the codebase.
3. **[Q3]** "Separate login page" = the existing `/signin` route (`SigninScreen`) — no new page or route rename is required.
4. **[Q4]** Fix is limited to routing/navigation; no backend, auth-logic, or form-redesign changes.
5. **[Q5]** The Cart anchor bug (`<a href="cart.html">`) is a related but out-of-scope observation, not part of this fix's deliverable.
6. **[Q6]** The risk pattern under discussion (full-page reload / 404 from a raw anchor instead of `<Link>`) is the reason this fix requires explicit verification + regression test rather than just closing the ticket as "already works."
7. **[Q7]** Acceptance is defined as: URL changes to `/signin`, `SigninScreen` renders, no full reload/404 — testable via component/integration test.
8. **[Q8]** No specific repro environment was given; the currently committed source is treated as ground truth, and the requirement is framed as "verify and harden," not "rewrite a confirmed-broken link."
9. **[Extension: PBT]** Not applicable/not enforced — no data transformation or business logic in this change.
10. **[Extension: Security baseline]** Not enforced as blocking — no auth/credential/endpoint surface touched by this change.

## 9. Traceability / Invention Audit

All 8 core requirement questions + 2 extension opt-in questions were answered and are traced above with `[Source: Qn answer]` tags. No requirement in this document rests on an unsourced claim.

`[InventionAudit] claims: 10 total, 10 traced, 0 untraceable → converted`
