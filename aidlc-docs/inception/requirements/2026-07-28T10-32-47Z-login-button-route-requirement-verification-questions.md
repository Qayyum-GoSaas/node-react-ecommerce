# Requirement Verification Questions — Login button not working / should route to separate login page

Run: `2026-07-28T10-32-47Z-login-button-route`
Mode: **HEADLESS** — no human available in this session. Every question below is self-answered by the requirements-analyst and marked `ASSUMED — headless`. If a human later reviews this run, any answer can be corrected via a follow-up round.

---

<!-- axis: Purpose -->
## Question 1
What is the actual goal behind "login button not working"?

A) The Sign In link/button is missing or not rendered at all
B) The Sign In control is visible but clicking it does nothing / navigates incorrectly (e.g. full reload, 404, wrong target)
C) The Sign In control works but the sign-in *form* itself fails to authenticate
D) A brand-new "Login" concept distinct from the existing `/signin` page is wanted
X) Other

[Answer]: B — ASSUMED — headless. Codebase inspection (`frontend/src/App.js` lines 36-41) shows a working `<Link to="/signin">Sign In</Link>` using react-router. However, the sibling `Cart` control at line 37 is a raw `<a href="cart.html">Cart</a>`, which is the classic "button not working" symptom (full-page reload / 404 under CRA dev server since `cart.html` does not exist as a static asset). The user request's phrasing most plausibly describes this class of bug pattern applied to a nav control. Given the explicit instruction "it should route to a separate login page," and that a separate login page (`SigninScreen` at `/signin`) already exists and is already wired via `<Link>`, the most defensible interpretation is: verify/harden that the Sign In control reliably performs client-side routing to the existing `/signin` page, and flag the analogous Cart anchor issue as a related observation (not in scope for the fix itself).

---

<!-- axis: Needs -->
## Question 2
Which control does "Login button" refer to?

A) The existing header "Sign In" link (logged-out state) in `App.js`
B) A new/renamed "Login" button somewhere else in the UI
C) The submit button on the SigninScreen form itself
X) Other

[Answer]: A — ASSUMED — headless. No other login-labeled control exists in the codebase (`Grep` for "Login"/"login button" found none besides `signin` naming). The header Sign In link is the only nav-level auth entry point.

---

<!-- axis: Expectations -->
## Question 3
What does "route to a separate login page" mean given `/signin` already exists as a separate route/component?

A) Confirm/preserve navigation to the existing `/signin` route (SigninScreen) — no new page needed
B) Create an entirely new page distinct from `/signin`
C) Rename the route from `/signin` to `/login`
X) Other

[Answer]: A — ASSUMED — headless. `SigninScreen.js` is already a fully separate page/component mounted at `/signin` via `<Route path="/signin" component={SigninScreen} />` in `App.js`. Creating a second page or renaming the route would be scope creep beyond a "button not working" bug report, and risks breaking existing links/redirects (e.g. `SigninScreen`'s own `redirect` query-string handling, `RegisterScreen` link back to signin). Preserving the existing route keeps the fix minimal and low-risk.

---

<!-- axis: Limits -->
## Question 4
Is this fix limited to a pure client-side routing/navigation fix, or should it also touch backend auth, the sign-in form UI/UX, or styling?

A) Routing/navigation only — no backend, no form redesign, no styling changes
B) Also redesign the SigninScreen form
C) Also change backend auth (`userActions.js`, JWT handling)
X) Other

[Answer]: A — ASSUMED — headless. The user's report is specifically about the button not routing, not about authentication failing or the form looking wrong. `backend/server.js` and `frontend/src/actions/userActions.js` are out of scope. This keeps the change minimal and reviewable as a bug fix, consistent with the project's "Adaptive Workflow" principle of scoping to what was asked.

---

<!-- axis: Context -->
## Question 5
Should the related `Cart` anchor (`<a href="cart.html">Cart</a>`, same header block, non-router full-page-reload pattern) be fixed in this same change?

A) No — out of scope; note it as a related observation only, for a separate ticket
B) Yes — fix it too since it's the same bug pattern and trivially co-located
X) Other

[Answer]: A — ASSUMED — headless. The user's request names only the login/Sign In button. Per CLAUDE.md scope discipline ("If the user asks for X, requirements should document X — not also Y, Z, and W 'while we're at it'"), the Cart anchor is documented as a related finding but explicitly excluded from this fix's acceptance criteria.

---

<!-- axis: Risks -->
## Question 6
What is the risk if the Sign In control were also implemented as a raw `<a href>` (matching the Cart pattern) rather than a router `<Link>`?

A) Full page reload against a dev server / static host with no `signin.html` file → browser 404 or blank/incorrect page, which would exactly match a "button not working" report
B) No risk — behaves identically to `<Link>`
X) Other

[Answer]: A — ASSUMED — headless. In CRA, `history`-based routing intercepts `<Link>` clicks with `pushState`; a plain `<a href="/signin">` or `<a href="signin.html">` instead forces a full browser navigation, which under `npm start`/CRA dev server or a static (non-SPA-fallback) deployment returns a 404, matching the reported "not working" symptom. Verifying this is why the fix explicitly requires the Sign In control to use react-router navigation, not merely "have an href."

---

<!-- axis: Acceptance -->
## Question 7
What should count as done/testable for this fix?

A) Clicking Sign In from any page (logged-out state) navigates to `/signin` via client-side routing (no full reload, no 404), the SigninScreen renders, and the browser URL updates to `/signin` without a page refresh
B) Only that the link element exists in the DOM
X) Other

[Answer]: A — ASSUMED — headless. This is the testable behavior a manual or automated (e.g. React Testing Library / Cypress) check can verify: URL change, component render, no `window.location` full reload (checkable via absence of a network navigation event / presence of SPA history push).

---

<!-- axis: Unknowns -->
## Question 8
Is there a known reproduction environment/browser where the bug was observed (to confirm it's not e.g. a build artifact or stale bundle issue rather than the source code)?

A) Not specified by user — assume general/any environment; treat current source (`App.js` as read) as the ground truth for the fix
B) Specific browser/environment named
X) Other

[Answer]: A — ASSUMED — headless. No environment details were provided in the user's one-line request. The current committed source shows the Sign In `<Link>` already correctly implemented; the fix, therefore, is framed as "verify and harden" (add a regression test / explicit assertion) rather than "rewrite a broken link," since no broken link was actually found in the Sign In control itself at the source level. This discrepancy is called out explicitly in the requirements doc rather than papered over.

---

## Extension Opt-In Prompts

Scanned `.aidlc-orchestrator/prompts/extensions/*.opt-in.md` — found 2 files: `property-based-testing.opt-in.md`, `security-baseline.opt-in.md`.

## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)
B) Partial — enforce PBT rules only for pure functions and serialization round-trips (suitable for projects with limited algorithmic complexity)
C) No — skip all PBT rules (suitable for simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)
X) Other (please describe after [Answer]: tag below)

[Answer]: C — ASSUMED — headless. This change is a UI navigation bug fix (a `<Link>` routing check), not a data transformation, serialization, or business-logic change. PBT is not applicable to this unit of work.

## Question: Security Extensions
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)
B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)
X) Other (please describe after [Answer]: tag below)

[Answer]: B — ASSUMED — headless. This fix touches only client-side navigation (no auth logic, no credential handling, no new endpoints or data flows), so the security baseline is not materially engaged by this change. Existing app-wide security posture is unaffected either way.
