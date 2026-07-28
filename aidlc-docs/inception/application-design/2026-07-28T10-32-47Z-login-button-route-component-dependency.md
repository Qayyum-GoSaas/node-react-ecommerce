# Application Design — Component Dependencies
Run: `2026-07-28T10-32-47Z-login-button-route`

## Dependency graph (textual, acyclic)

```
react-router-dom (v5.1.2, external lib)
   └─ provides: BrowserRouter, Route, Link, history
        │
        ▼
App.js (root component)
   ├── depends on ──▶ react-redux (useSelector)          [external lib]
   │                     └─ reads ──▶ store.userSignin.userInfo [Redux state slice]
   │
   ├── renders ──▶ Header block
   │                 ├── SignInControl (Link to="/signin")   ← IN SCOPE
   │                 │        └── navigates to ──▶ Route path="/signin" ──▶ SigninScreen
   │                 ├── ProfileLink   (Link to="/profile")   ← unaffected
   │                 ├── CartControl   (<a href="cart.html">) ← OUT OF SCOPE, unmodified
   │                 └── AdminDropdown (Link to="/orders", "/products") ← unaffected
   │
   └── renders ──▶ <Route path="/signin" component={SigninScreen} />
                        └── SigninScreen depends on ──▶ react-redux (signin action) [out of scope]
```

## Dependency table

| Component/Element | Depends on | Direction | Coupling type | In scope for this fix? |
|---|---|---|---|---|
| `SignInControl` | `react-router-dom` `Link` | uses | Library API (stable, v5.1.2 pinned) | Yes (verify only) |
| `SignInControl` | `userSignin.userInfo` (Redux) | reads (conditional render) | Data dependency via `useSelector` | Read-only, not modified |
| `App.js` route table | `SigninScreen` | renders via `Route` | Composition | No — must remain unchanged (FR4) |
| `SigninScreen` | `userActions.signin` | dispatches | Action/thunk | No — explicitly out of scope |
| Regression test (new) | `SignInControl`, `Router`/`MemoryRouter`, Redux `Provider` (test store) | test harness composes all three | Test-only composition | Yes — this is the new artifact |

## Communication patterns

- **Component → Router**: Declarative, via `<Link to="...">` — no imperative `history.push` calls in the header (imperative push exists only in `SigninScreen`'s post-login redirect, out of scope).
- **Component → Redux**: One-way read via `useSelector`; no local component state duplicates `userInfo`.
- **No inter-component event bus, no prop drilling, no context API usage** beyond react-router's and react-redux's own context providers (already established at the app root, unchanged by this fix).

## Cycle check

No cycles exist in the touched subgraph: `SignInControl → Link → history → Route → SigninScreen` is a strict DAG (routing is one-directional per navigation event; `SigninScreen`'s own redirect-after-login is a separate, later navigation event, not a call-back into `SignInControl`). Confirmed acyclic — no action required.

## Dependency management notes

- **No new external dependency is added.** `react-router-dom` (already at `^5.1.2`) and `@testing-library/react` (already at `^9.3.2`, `frontend/package.json`) fully cover the fix and its test — no `package.json` change needed.
- **Version constraint carried forward**: react-router-dom v5 API (`<Link to>`, `<Route path component>`) must be used in the test exactly as used in production code — do not introduce v6-style APIs (`element=`, `useNavigate`) since the installed version is v5.
