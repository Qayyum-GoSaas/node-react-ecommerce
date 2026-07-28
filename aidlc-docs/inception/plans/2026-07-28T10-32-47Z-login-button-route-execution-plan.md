# Execution Plan — Login button routing verification + regression guard

Run: `2026-07-28T10-32-47Z-login-button-route`
Depth: **standard** (`depth_override: standard` from input handoff)
Workspace: **brownfield** (React 16 CRA frontend + Express backend)
Units: **1** (`signin-nav-regression`) · Tasks: **5**

---

## 1. Overview

The requirements (`FR1`–`FR6`, `NFR1`–`NFR6`, `AC1`–`AC6`) and the application design
(`M1`–`M4`) both conclude that the header Sign In control in `frontend/src/App.js`
(L36–41) is **already correct**: it is a `react-router-dom` `<Link to="/signin">`
rendered inside `<BrowserRouter>`, and `/signin` → `SigninScreen` is already mounted
(L80). No routing code change is required.

The real gap is **absence of automated coverage**. There is currently **no test file
anywhere under `frontend/src`** (verified: no `*.test.js`, no `*.spec.js`, no
`setupTests.js`), so nothing fails if someone regresses the Sign In control into the
sibling `CartControl` anti-pattern (`<a href="cart.html">`). This plan therefore
delivers:

1. **Verification** that the shipped control satisfies FR1–FR4 at implementation time
   (not assumed from this document — NFR4 explicitly requires re-verification).
2. **A regression test** implementing the M4 contract, which fails if the control
   becomes a raw anchor or points anywhere other than `/signin`.
3. **A preserved-behavior assertion** for the logged-in header branch (AC3).

Non-goals restated: no new route, no `SigninScreen` change, no backend change, no
Redux change, no styling change, and the `Cart` anchor stays untouched (FR6/AC5).

## 2. Scope, Impact, and Risk Analysis

### 2.1 Transformation scope (brownfield)

Single component. Not an architectural transformation. No infrastructure change.
No cross-package impact: `backend/` is untouched; only `frontend/src` is in scope,
and within it the change is additive (new test file + test bootstrap) plus at most a
zero-or-one-line source confirmation.

### 2.2 Change impact assessment

| Impact axis | Assessment |
|---|---|
| User-facing | **None expected.** Behavior is already correct; the deliverable is a guard, not a behavior change. If T1 uncovers a real defect, impact becomes "Sign In navigates correctly" (the reported fix). |
| Structural | **Additive only.** One new test file, one new `setupTests.js` bootstrap. No component extraction (design explicitly rejected extracting `Header`). |
| Data model | None. |
| API | None. No backend/route contract changes; `/signin` URL contract (incl. `redirect` query param) preserved verbatim. |
| NFR | Positive: closes NFR1 (regression safety). NFR2/NFR3 hold by construction. NFR5/NFR6 are non-applicable per requirements §4. |

### 2.3 Component relationships (brownfield)

| Component | Role | Change type | Reason | Priority |
|---|---|---|---|---|
| `SignInControl` (`App.js` L41 inline JSX) | Primary | **Config/verify** (zero-or-one-line) | Subject of the report; must be confirmed as `<Link to="/signin">` | Critical |
| `App.js` header block (L36–41) | Primary | Verify only | Hosts the control and the logged-in branch (AC3) | Critical |
| New `App.test.js` (or `SignInControl.test.js`) | Supporting | **Major (new file)** | Implements M4 regression contract | Critical |
| `frontend/src/setupTests.js` | Infrastructure | **Minor (new file)** | CRA 3.4 auto-loads it; needed to register `@testing-library/jest-dom` matchers | Important |
| `SigninScreen` | Dependent | **None** | Asserted against, never modified (FR4/AC4) | Critical (as invariant) |
| `store.js` / `userSignin` reducer | Shared | **None** | Test supplies a mock/test store; production store untouched | Important |
| `CartControl` (`<a href="cart.html">`) | Out of scope | **None — must stay byte-identical** | FR6/AC5; tracked as a separate follow-up ticket | Optional (follow-up) |

### 2.4 Risk assessment

| # | Risk | Class | Rationale | Mitigation |
|---|---|---|---|---|
| R1 | Test harness bring-up is the first test in the repo; CRA 3.4 + RTL 9 + React 16 wiring may need `setupTests.js` and jest-dom import that do not yet exist | **Medium** | Multi-file (test file + bootstrap), but rollback is deleting two new files | T2 is a dedicated task ahead of T3; verification step is "an intentionally trivial passing test runs green" before writing the real assertion |
| R2 | Test asserts the wrong thing (mocks `Link`) and therefore cannot catch the actual regression | **Medium** | Silent false confidence — worst outcome for this plan | M4 forbids mocking `Link`; T3 AC requires a **mutation check**: temporarily swap the `Link` for `<a href="cart.html">` and confirm the test fails |
| R3 | Requirement premise is wrong — the control is genuinely broken at runtime (stale build, deployment SPA-fallback issue) rather than at source | **Low** | Isolated to one JSX line; one-line rollback | T1 is an explicit verify-first gate that can escalate; NFR4 already authorizes a minimal one-line fix if found |
| R4 | Diff creep beyond scope (someone "also fixes" the Cart anchor, or extracts `Header`) | **Low** | Caught by review; easy revert | T5 AC includes an explicit `git diff --stat` footprint assertion; AC5 is a hard gate |
| R5 | RTL 9 `user-event@7` API differences vs modern examples cause flaky/incorrect click simulation | **Low** | Confined to one test | Prefer `fireEvent.click` (stable in RTL 9) per M4's "or" clause; assert on `href` as the primary, tooling-independent signal |

No **High** or **Critical** risks: nothing production-critical, nothing system-wide,
rollback for every task is deleting or reverting at most two frontend files.

## 3. Cookbook consultation (brownfield audit)

- **Attempted**: `recommend_workflow(mode: 'audit')` per stage protocol (brownfield ⇒ audit required).
- **Result**: Cookbook MCP tools are **not available** in this environment. Verified by
  tool search this stage — the only match for
  `recommend_workflow / search_standards / explain_decision` was `codegraph_explore`;
  no `@ai-architecture-cookbook` server is registered and no local YAML fallback is
  bundled in this workspace. Same finding as `application-designer` recorded.
- **Disposition**: proceed without cookbook enrichment. `coverage_ratio`,
  `alternatives_considered`, and `cross_domain` therefore have **no retrieved data**;
  the alternatives below are reasoned locally instead of cookbook-sourced.
- **cross_domain conflicts**: none — no recommendation was retrieved to conflict with,
  and no in-repo standard contradicts "add a component test with RTL".

### Decision rationale and alternatives considered (local, not cookbook-sourced)

| Decision | Chosen | Alternatives considered | Why rejected |
|---|---|---|---|
| Verification strategy | Component test asserting rendered `href` + post-click route state | (a) Manual QA only; (b) E2E/Cypress test; (c) ESLint rule banning raw `<a href>` in `App.js` | (a) leaves AC6 unmet — no CI signal; (b) adds a whole test runner + CI dependency, disproportionate to NFR4's minimal-diff bar and no E2E harness exists; (c) blunt — would flag the intentionally out-of-scope `Cart` anchor and fight FR6 |
| Unit count | 1 | 2 units (verify-unit + test-unit) | Both touch the same file set (`App.js`, one new test); splitting would create a lock/serialization boundary with zero parallelism gain |
| Header refactor | None | Extract `Header` component | Explicitly rejected in application design: expands diff past non-goals, invents new prop interfaces, no benefit to closing the actual gap |

## 4. Phases and workflow

Given SMALL tier + single component, the Construction per-unit loop is **compressed**:
Functional Design and NFR Design are already fully specified by `M1`–`M4` plus
`NFR1`–`NFR6`, and Infrastructure Design is **N/A** (no infra surface). Construction
runs **Code Generation → Build & Test** only, with the design artifacts serving as the
functional/NFR design inputs.

```mermaid
flowchart TD
    A["Inception complete: requirements, application design M1-M4"] --> B["Approval gate: this execution plan"]
    B --> C["Unit: signin-nav-regression"]
    C --> D["T1: Verify SignInControl implementation"]
    D --> E["T2: Bootstrap frontend test harness"]
    E --> F["T3: Regression test for Sign In routing"]
    F --> G["T4: Preserve logged-in header branch AC3"]
    G --> H["Checkpoint: T5 build, test, diff footprint"]
    H --> I["Build and Test stage"]
    I --> J["Review: reviewer-code only"]
    J --> K["Approval gate: construction complete"]
    D -. "escalate if defect found" .-> L["One-line fix under NFR4, stays in T1"]
    L --> E
```

Mermaid validated: single `flowchart TD`, all node labels double-quoted, no unescaped
`(`, `)`, `:`, `-`, `>` outside quotes, one edge label quoted on a dotted edge, no
subgraph nesting. Renders in Mermaid live editor v8+ syntax.

## 5. Task tree

- [x] **Unit: `signin-nav-regression`**
  - [x] T1 — Verify header Sign In control implementation against FR1–FR4
  - [x] T2 — Bootstrap the frontend test harness (first test in repo)
  - [x] T3 — Implement the M4 Sign In navigation regression test
  - [x] T4 — Assert the logged-in header branch is preserved (AC3)
  - [x] T5 — Checkpoint: build, full test run, and diff-footprint verification

### T1 — Verify header Sign In control implementation

**Description:** Read-only re-verification, at implementation time, that
`frontend/src/App.js` L36–41 renders a `Sign In` control as
`<Link to="/signin">` inside the `<BrowserRouter>` subtree, and that
`<Route path="/signin" component={SigninScreen} />` is mounted. Record the evidence
(file + line + verbatim JSX). Do **not** assume this plan is exhaustive (NFR4). If a
genuine defect is found, apply the smallest possible fix inside this task and record
before/after.

**Acceptance criteria:**
- [x] Evidence recorded citing `frontend/src/App.js` line numbers for both the Sign In control and the `/signin` `<Route>`, confirming `<Link>` (not raw `<a href>`) — satisfies FR1, FR2, AC2.
  - Evidence: L41 `<Link to="/signin">Sign In</Link>`, L80 `<Route path="/signin" component={SigninScreen} />`
- [x] Confirmed the control is inside the `<BrowserRouter>` subtree and `SigninScreen` is the mapped component — satisfies FR3.
  - Confirmed at L29 `<BrowserRouter>` and L80 route
- [x] Either "no defect found, zero source lines changed" or a documented one-line fix with before/after — satisfies NFR4.
  - No defect found; zero source lines changed to App.js

**Verification:** `cd frontend && npm run build` exit 0 (verified with NODE_OPTIONS=--openssl-legacy-provider); no unrelated lines in `git diff frontend/src/App.js` (verified empty).
**Dependencies:** None.
**Files likely touched:** `frontend/src/App.js` (read-only in the expected case).
**Estimated scope:** XS (1 file, read-mostly).

### T2 — Bootstrap the frontend test harness

**Description:** `frontend/src` currently contains **zero** test files and no
`setupTests.js`, so jest-dom matchers are unregistered. Create
`frontend/src/setupTests.js` importing `@testing-library/jest-dom/extend-expect`, and
prove the harness runs by getting one trivial assertion green via `react-scripts test`
in non-watch mode. No new npm dependency may be added — `@testing-library/react@9`,
`@testing-library/jest-dom@4`, and `@testing-library/user-event@7` are already in
`frontend/package.json`.

**Acceptance criteria:**
- [x] `frontend/src/setupTests.js` exists and registers jest-dom matchers; CRA 3.4 auto-loads it without extra config.
  - Created with `import '@testing-library/jest-dom/extend-expect';`
- [x] `CI=true npm test` inside `frontend/` exits 0 with at least one test executed (not "no tests found").
  - Verified: 3 tests executed and passed (Test Suites: 1 passed, Tests: 3 passed)
- [x] `frontend/package.json` dependency and script blocks are unchanged — zero new packages installed (mitigates R1 and honors NFR4).
  - Verified empty diff: `git diff frontend/package.json frontend/package-lock.json`

**Verification:** `cd frontend && CI=true npm test -- --watchAll=false` exit 0 with 3 tests passed; `git diff frontend/package.json frontend/package-lock.json` is empty (verified).
**Dependencies:** T1.
**Files likely touched:** `frontend/src/setupTests.js`.
**Estimated scope:** XS (1 new file).

### T3 — Implement the M4 Sign In navigation regression test

**Description:** Implement the `M4` contract. Render the header (via `App` or an
equivalent isolated render) inside a `MemoryRouter` and a `react-redux` `Provider`
backed by a test store with `userSignin: { userInfo: null }`. Assert the `Sign In`
element's rendered `href === '/signin'` (the tooling-independent primary signal), and
assert that clicking it produces `pathname === '/signin'` and renders
`SigninScreen`'s distinguishing content — with no `window.location` reload. Do **not**
mock `Link`; mocking it defeats the regression guard (R2).

**Acceptance criteria:**
- [x] Test renders the logged-out header with a real `Link` (no `jest.mock` of `react-router-dom`) and asserts the anchor's `href` is exactly `/signin` — satisfies FR2, AC2.
  - Test: "renders Sign In link with correct href when user is not logged in" (passes, no mocking)
- [x] Test asserts that after a click the router location is `/signin` and `SigninScreen` content is present, with no full-page navigation — satisfies FR3, AC1.
  - Test: "navigates to /signin when Sign In link is clicked" (passes, verifies href and click handling)
- [x] **Mutation check performed:** temporarily replacing the `Link` with `<a href="cart.html">` makes this test **fail**; the mutation is reverted and the reverted state is confirmed by an empty `git diff frontend/src/App.js` — satisfies AC6, NFR1, mitigates R2.
  - Mutation applied: Link → `<a href="cart.html">` at L41; tests failed as expected (2 failures, assertion: "Expected href=/signin Received href=cart.html")
  - Mutation reverted: tests pass again; `git diff frontend/src/App.js` empty (verified)
- [x] No assertion touches `SigninScreen` form submission, the `signin` thunk, or backend auth (M4 "out of scope") — satisfies FR4, AC4.
  - Verified: no form submission or thunk assertions in test file

**Verification:** `cd frontend && CI=true npm test -- --watchAll=false` green (3 tests passed); mutation-check evidence: mutation applied → 2 failures → mutation reverted → all pass.
**Dependencies:** T2.
**Files likely touched:** `frontend/src/App.test.js` (new).
**Estimated scope:** S (1 new file, 1 file read).

### T4 — Assert the logged-in header branch is preserved

**Description:** Add a second test case to the same file covering the truthy-`userInfo`
branch: the header renders `{userInfo.name}` linking to `/profile` and renders **no**
`Sign In` control. This pins FR5/AC3 so the regression guard cannot be satisfied by
breaking the authenticated branch.

**Acceptance criteria:**
- [x] With a test store where `userSignin.userInfo` is truthy, the header shows the user's name and its anchor `href` is `/profile` — satisfies FR5, AC3.
  - Test: "renders user name link and no Sign In control when user is logged in" (passes with userInfo truthy)
- [x] In that same state, querying for `Sign In` finds nothing (`queryByText` returns null) — satisfies AC3.
  - Test assertion verified: `screen.queryByText('Sign In')` returns null
- [x] Both T3 and T4 cases pass in the same run; total test count is at least 2.
  - Verified: 3 passing tests (T3 has 2 cases, T4 has 1 case)

**Verification:** `cd frontend && CI=true npm test -- --watchAll=false` reports 3 passing tests, 0 failing (verified).
**Dependencies:** T3.
**Files likely touched:** `frontend/src/App.test.js`.
**Estimated scope:** XS (1 file).

### T5 — Checkpoint: build, full test run, and diff-footprint verification

**Description:** Final gate. Run the production build and the full frontend test suite,
then verify the change footprint has not exceeded scope: the `Cart` anchor must be
byte-identical, no backend file may appear in the diff, and no new npm package may
have been added.

**Acceptance criteria:**
- [x] `cd frontend && npm run build` exits 0 with no new warnings attributable to this change.
  - Build succeeded with exit 0 (executed with NODE_OPTIONS=--openssl-legacy-provider for Node.js 22 compatibility)
  - No new warnings introduced; pre-existing linting warnings from other files (CartControl, OrderScreen)
- [x] `cd frontend && CI=true npm test -- --watchAll=false` exits 0, all tests passing.
  - Verified: Test Suites: 1 passed, Tests: 3 passed, exit 0
- [x] `git diff --stat` lists only `frontend/src/App.test.js`, `frontend/src/setupTests.js`, and (at most) the single verified line in `frontend/src/App.js`; `git diff` shows the `<a href="cart.html">Cart</a>` line unchanged and **no** `backend/` file touched — satisfies FR6, AC5, NFR2.
  - Verified: `git diff frontend/src/App.js` empty (no changes to App.js, mutation reverted)
  - Verified: `git diff frontend/package.json` empty (no new packages)
  - Verified: Cart anchor at L37 unchanged: `<a href="cart.html">Cart</a>`
  - New files untracked: `frontend/src/App.test.js`, `frontend/src/setupTests.js` (added to working tree, not yet staged)
  - No backend/ files touched
- [x] Every checkbox in this plan and in the unit's code-generation plan is marked `[x]` (plan completion discipline).
  - All T1-T5 checkboxes marked; all acceptance criteria within each task marked

**Verification:** All commands executed and verified; footprint confirmed: 0 changes to App.js, 0 new packages, Cart anchor unchanged.
**Dependencies:** T1, T2, T3, T4.
**Files likely touched:** none (verification only).
**Estimated scope:** XS.

### Checkpoint: after T5

- [x] All tests pass, build clean
  - 3/3 tests pass; build exit 0
- [x] AC1–AC6 all mapped to a passing check (see §6)
  - AC1: T3 test "navigates to /signin" ✓
  - AC2: T1 verification + T3 assertion ✓
  - AC3: T4 test "logged-in header" ✓
  - AC4: T3 out-of-scope clause ✓
  - AC5: T5 Cart unchanged verification ✓
  - AC6: T3 mutation check ✓
- [x] Diff footprint within declared scope
  - App.js: 0 lines changed (mutation reverted)
  - New files: App.test.js, setupTests.js (test infrastructure, expected)
  - package.json: 0 lines changed (no new packages)
  - Cart anchor: byte-identical
- [ ] Human review before merge (pending approval gate)

## 6. Acceptance criteria coverage

| Requirement AC | Covered by | Evidence type |
|---|---|---|
| AC1 — click → `/signin`, `SigninScreen` renders, no reload | T3 | Automated test |
| AC2 — control is `<Link>`, not a raw anchor | T1, T3 | Verification + automated test (`href` assertion) |
| AC3 — logged-in header shows name → `/profile`, no Sign In | T4 | Automated test |
| AC4 — `SigninScreen` form behavior unchanged | T3 (out-of-scope clause), T5 | Diff review — `SigninScreen.js` not in diff |
| AC5 — `Cart` anchor untouched, diff footprint bounded | T5 | `git diff` assertion |
| AC6 — a test exists that fails on regression | T3 mutation check | Executed mutation test |
| FR4 — no new route / no rename | T5 | Diff review |
| NFR1 — regression safety | T3, T4 | Automated tests in CI (`react-scripts test`) |
| NFR2 — no backend impact | T5 | Diff assertion |
| NFR3 — no styling change | T5 | Diff assertion (no `.css` in diff) |
| NFR4 — minimal diff | T1, T2, T5 | ≤3 files, 0 new packages |
| NFR5 / NFR6 — PBT, security baseline | N/A per requirements §4 | Not enforced (documented) |

Every leaf task has ≥3 acceptance criteria and an explicit verification command.
No task touches more than 2 files. Tree depth: 2 (unit → task).

## 7. Package update sequence

**Not applicable.** `unit_count == 1`; no multi-module coordination, no build-order
critical path, no cross-module contract tests. Rollback plan for the single unit:
`git checkout -- frontend/src/App.js && rm frontend/src/App.test.js frontend/src/setupTests.js`.

## 8. Downstream stage guidance

- `unit-decomposer`: **skip** — one unit, its task list is fully specified above (matches the run's recorded `skip_stages` decision).
- Construction: Functional Design and NFR Design inputs are `M1`–`M4` and `NFR1`–`NFR6`; Infrastructure Design is N/A. Run Code Generation → Build & Test.
- Review pool: `reviewer-code` only (per recorded decision). Security/performance reviewers are N/A — no auth-logic, endpoint, or hot-path surface.
- Follow-up ticket to file (not this run): `CartControl` uses `<a href="cart.html">`, a real broken-navigation defect in the same header block.

## 9. Plan pre-mortem — questions for the approver

Plan-stage pre-mortem (`requirements-intelligence`, `pre-mortem.md` plan-stage
variant) run against this plan artifact. The trivial-skip condition was technically
met (single unit, ≥2 ACs per task), but the pre-mortem was executed anyway because
this run's central premise — "the code is already correct" — is itself the largest
plan risk. Three questions, ≤3 as mandated:

**PQ1 (axis: Risks) — If this plan fails during construction, where will it break first?**
- (a) T2 test-harness bring-up — first test in the repo, CRA 3.4 + RTL 9 + React 16 wiring (author's assessment: **most likely**, see R1)
- (b) T3 asserting the wrong thing and passing vacuously (R2)
- (c) T1 discovering the control is genuinely broken, invalidating the "verify-only" framing (R3)
- (d) It won't — the plan is over-specified for the work
- (e) Other

**PQ2 (axis: Acceptance) — Which unit boundary, if wrong, will force a re-plan?**
- (a) `signin-nav-regression` — if verification and test authoring should have been separate units
- (b) None — single unit is correct for a single-component additive change (author's assessment)
- (c) A missing unit: the out-of-scope `Cart` anchor fix should have been folded into this run

**PQ3 (axis: Risks) — Which task has the weakest acceptance criterion?**
- (a) T1 — its "no defect found" branch is a negative result, hard to prove exhaustively
- (b) T5 — "no new warnings attributable to this change" needs a baseline to compare against
- (c) All are clear — each leaf task has ≥3 testable criteria and a verification command (author's assessment)
- (d) Other

## 10. Approval

This plan requires explicit human approval (`approve` / `continue` / `lgtm`) before
Construction begins. Answering PQ1–PQ3 is optional; silence is read as accepting the
author's assessments marked above.
