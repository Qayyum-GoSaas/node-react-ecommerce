# Application Design — Consolidated
Run: `2026-07-28T10-32-47Z-login-button-route`

## Summary

This is a trivial, single-component design covering the header "Sign In" control in `frontend/src/App.js`. Per the upstream `inception/application-design.md` scoping rule ("single component, no new interfaces"), the Questions phase was skipped on explicit task instruction and design proceeded directly to the five artifacts below.

**Design conclusion**: No architectural change is required. The Sign In control already satisfies the functional requirements (FR1–FR4) as a `react-router-dom` `<Link to="/signin">`. The design's job is to (a) formally document the existing component/interface/service/dependency shape so Construction has an explicit contract to test against, and (b) specify the regression test contract (M4) that closes the gap identified in the requirements (no current automated coverage).

## Artifacts produced

1. `2026-07-28T10-32-47Z-login-button-route-components.md` — Header, SignInControl, SigninScreen, and the out-of-scope CartControl, with boundary rationale for not extracting `Header` into its own file.
2. `2026-07-28T10-32-47Z-login-button-route-component-methods.md` — Render/interface contracts (M1–M3) and the regression test contract (M4), all input/output/error-documented. No business logic included — the `signin` action/thunk internals are explicitly deferred to Construction.
3. `2026-07-28T10-32-47Z-login-button-route-services.md` — Documents the two existing services touched (react-router history/routing; Redux `userSignin` slice) and states explicitly why no new service/orchestration layer is introduced.
4. `2026-07-28T10-32-47Z-login-button-route-component-dependency.md` — Dependency graph and table; confirmed acyclic; confirms no new package dependency is needed (test tooling already present in `frontend/package.json`).
5. This document.

## Decision rationale (architecture pattern choice)

- **Pattern**: No pattern change. The codebase's existing "monolithic root component with inline header JSX" pattern is retained as-is (Application Architecture category: simple component composition, not layered/DDD).
- **Why not extract `Header` into its own component**: Weighed against NFR4 (minimal diff) and the Scope & Non-Goals section of requirements, which bound the diff to "the header Sign In control ... and its navigation to `/signin`" plus "a regression test." Extraction would (a) increase the diff footprint beyond the stated non-goals, (b) require re-threading `openMenu`/`closeMenu`/`userInfo` props or context, introducing new interfaces where the requirements explicitly say none are needed, and (c) provide no functional benefit toward closing the actual gap (missing test). Tradeoff accepted: header remains un-modularized; documented here as a candidate for a future, separately-scoped refactor.
- **Why the test targets the rendered `<a href>` + router state rather than mocking `Link`**: Testing the concrete DOM output (`href="/signin"`) and/or post-click route state is what actually catches the CartControl-style regression (a `<Link>` silently swapped for a raw `<a href="...">`). Mocking `Link` would defeat the purpose of the regression guard.

## AI Architecture Cookbook consultation

- **Attempted**: `recommend_workflow(mode: 'audit')` per stage protocol.
- **Result**: The `@ai-architecture-cookbook/mcp-server` MCP tools are not present in this environment's available tool set (verified via tool search — no `recommend_workflow`/`search_standards`/`get_checklist` tool found, and no local YAML fallback data bundled in this workspace).
- **Disposition**: Per the skill's own "When NOT to Use" skip conditions — "task is a trivial single-file change," "no architectural decisions are involved," "MCP server is unreachable" — this stage proceeds without a Cookbook recommendation. No pattern contradicts this decision since none was retrieved.
- **cross_domain.conflicts**: None — no cross-domain recommendation was available to conflict with, and no other design source in this stage contradicts the chosen (no-change) pattern.

## Interfaces documented as contracts (verification)

All touched interfaces (M1–M4 in `component-methods.md`) specify Input, Output, and Error/edge-case behavior — no bare method-name lists. No business logic (e.g., `signin` thunk internals, password validation) is included; that is Functional Design's responsibility in Construction.

## Dependency acyclicity (verification)

Confirmed in `component-dependency.md`: `SignInControl → Link → history → Route → SigninScreen` forms a strict DAG. No cycles.

## Completion checklist (Step 4 of upstream rule)

- [x] All 5 artifacts exist and are populated (components, component-methods, services, component-dependency, application-design)
- [x] Interfaces documented as contracts (input/output/error) — see M1–M4
- [x] No business logic in design — `signin` action, form validation, and `SigninScreen` internals are explicitly deferred
- [x] Dependencies acyclic — confirmed above

## Handoff to next stage

Construction's per-unit loop (Functional Design → NFR Requirements → NFR Design → Infrastructure Design → Code Generation) can proceed directly against M1–M4 without further architectural clarification. Given the trivial/single-component scope, `unit-decomposer` may reasonably treat this as a single unit (no ≥2-unit decomposition trigger is met per its own conditional rule).
