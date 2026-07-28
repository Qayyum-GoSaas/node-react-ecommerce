# Application Design — Component Methods / Interface Contracts
Run: `2026-07-28T10-32-47Z-login-button-route`

Business logic (e.g., the `signin` thunk's request/response handling) is deferred to Construction / Functional Design per the Application Design mandate. This document defines interface **contracts** only: inputs, outputs, and error/edge behavior of the touched control and its immediate collaborators.

## M1 — `SignInControl` render contract

| Aspect | Contract |
|---|---|
| **Component** | Inline `<Link>` element inside `App()`, header block |
| **Input (props/context)** | `userInfo` (from `useSelector((state) => state.userSignin).userInfo`) — read-only, not passed as an explicit prop |
| **Render condition** | `userInfo` is falsy (`undefined`/`null`) → render `<Link to="/signin">Sign In</Link>` |
| **Output** | DOM: an `<a>` tag (react-router `Link` renders an anchor) with `href="/signin"`, intercepted by `history.push` on click — no default browser navigation |
| **Side effect on interaction (click)** | Calls react-router v5 `history.push('/signin')` internally; updates `BrowserRouter`'s history stack; triggers re-render of `<Route path="/signin">` |
| **Error contract** | None — `Link` cannot itself error; if `BrowserRouter` context is missing (e.g., rendered outside `Router` in a test), react-router throws `Invariant failed: You should not use <Link> outside a <Router>` at render time. Tests MUST wrap this control in a `Router`/`MemoryRouter` to render it validly (see NFR1). |
| **Not in scope for this fix** | Any change to click-handler wiring, styling (`className`), or label text ("Sign In") |

## M2 — `ProfileLink` render contract (must-not-regress, AC3)

| Aspect | Contract |
|---|---|
| **Input** | `userInfo` truthy |
| **Output** | `<Link to="/profile">{userInfo.name}</Link>` instead of the Sign In control |
| **Contract guarantee** | Mutually exclusive with M1 — exactly one of {SignInControl, ProfileLink} renders per `userInfo` truthiness. This fix's test SHOULD assert both branches to guard against accidental logic merges (edge case, not mandatory per requirements §7). |

## M3 — `SigninScreen` route entry contract (consumer-side, unmodified)

| Aspect | Contract |
|---|---|
| **Input** | Route match on `path="/signin"`; `props.location.search` (optional `redirect` query string) |
| **Output** | Renders login form (email, password inputs, Sign-In submit button, Register link) |
| **Error contract** | Existing behavior unchanged — `error` from `userSignin` Redux state renders inline; not touched by this fix |
| **Contract guarantee relied upon by this fix** | `SigninScreen` MUST remain reachable and renderable when navigated to via `history.push('/signin')` — i.e., it must not require a full-document load to initialize. Confirmed true: it is a plain function component with no `window.location`-dependent bootstrap. |

## M4 — Regression test contract (NFR1, AC6)

| Aspect | Contract |
|---|---|
| **Test target** | The `SignInControl` render + click behavior (M1) |
| **Given** | `App` (or an isolated `Header`-equivalent render) mounted with `userSignin: { userInfo: null }` inside a `Router`/`MemoryRouter` test wrapper, and a Redux `Provider` with a mock/test store |
| **When** | The "Sign In" link/text is queried (e.g., `screen.getByText('Sign In')`) and clicked via `@testing-library/user-event` or `fireEvent.click` |
| **Then** | The rendered `<a>` element's `href` attribute equals `/signin` (proves `Link`, not a raw external anchor) AND/OR the router's location/history reflects `pathname === '/signin'` after the click AND/OR `SigninScreen`'s distinguishing content (e.g., `Sign-In` heading, email/password labels) becomes present in the DOM without a `window.location` reload |
| **Error/failure signal** | Test MUST fail if the control is ever a plain `<a href="...">` (no `Link`) or if it is a `Link` pointing anywhere other than `/signin` — this is the explicit regression this test guards (mirrors the `CartControl`/`cart.html` bug pattern, FR2/AC2) |
| **Out of scope for this test** | Asserting `SigninScreen`'s form submission behavior, Redux `signin` action dispatch, or backend auth calls |
