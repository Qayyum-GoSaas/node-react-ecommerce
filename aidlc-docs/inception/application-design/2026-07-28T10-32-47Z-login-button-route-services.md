# Application Design — Service Layer
Run: `2026-07-28T10-32-47Z-login-button-route`

## Service orchestration assessment

**No new service is introduced or modified by this fix.** This section documents the existing orchestration that the Sign In control participates in, for traceability, since the upstream rule requires a services artifact even when the answer is "none needed."

## Existing orchestration touched (read-only, for context)

### S1 — Client-side routing service (react-router-dom v5 `BrowserRouter`/`history`)

- **Role**: Provides the `history` object and route-matching context that `Link` (M1) and `<Route path="/signin">` depend on.
- **Orchestration pattern**: Declarative routing — `App.js` mounts a single `BrowserRouter` at the root; all `Link`/`Route` pairs are siblings within it. No route-guard middleware, no lazy-loading, no nested routers.
- **This fix's relationship to S1**: Purely a consumer. No change to router configuration, route table, or `history` usage.

### S2 — Redux `userSignin` state slice

- **Role**: Supplies `userInfo` (or its absence) that gates whether the header renders `SignInControl` (M1) or `ProfileLink` (M2).
- **Orchestration pattern**: Standard Redux — `useSelector` reads state; `signin` action/thunk (in `frontend/src/actions/userActions.js`, out of scope) writes it.
- **This fix's relationship to S2**: Purely a consumer of the existing selector. No dispatch changes, no reducer changes, no action changes.

## Why no new service is designed

Per requirements NFR2 (no backend impact) and NFR4 (minimal diff), and per the Scope & Non-Goals section, this fix:
- Introduces no new orchestration logic (no new thunks, no new selectors, no new context providers).
- Does not warrant a service abstraction — the two collaborators (S1, S2) are pre-existing, already correctly wired, and the fix's job is to verify + protect the wiring with a test, not to add a coordination layer.

If a future ticket extracts `Header` into its own component/file, a thin `useAuthState()` hook wrapping S2 could be considered then — explicitly deferred, not part of this design.
