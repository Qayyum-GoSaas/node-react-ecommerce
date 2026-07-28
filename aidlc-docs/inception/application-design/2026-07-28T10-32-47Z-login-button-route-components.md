# Application Design — Components
Run: `2026-07-28T10-32-47Z-login-button-route`

## Scope note

This is a **trivial, single-component design**. Per `inception/application-design.md` scoping rules ("single component, no new interfaces"), the questions phase was skipped and design proceeds directly to artifacts, per the task instruction from the orchestrator.

## Component Inventory

### C1 — `Header` (inline block within `App` component)

- **Location**: `frontend/src/App.js`, JSX block `<header className="header">` (lines 30–48 in current source).
- **Type**: Presentational/container hybrid — a React functional component fragment (not extracted to its own file; it lives inside `App()`).
- **Responsibility**: Renders the top navigation bar: brand link, cart link, conditional Sign-In/profile link, conditional admin dropdown.
- **State dependency**: Reads `state.userSignin.userInfo` from Redux via `useSelector` (already wired in `App()`, lines 19–20).
- **Change boundary for this fix**: The `Sign In` control only — `<Link to="/signin">Sign In</Link>` (current line 41). No other part of the header block is in scope.

### C2 — `SignInControl` (conceptual sub-component, not extracted)

- **Location**: The single `<Link to="/signin">Sign In</Link>` element, rendered conditionally when `userInfo` is falsy.
- **Responsibility**: Client-side navigation trigger to the `/signin` route.
- **Current implementation status**: Already correct — uses `react-router-dom`'s `<Link>` (v5.1.2), not a raw `<a href>`. Verified via RE-lite read (requirements doc, Source: L36-41).
- **Design decision**: Do **NOT** extract this into a separate file/component. NFR4 (minimal diff) and the trivial-scope classification both argue against introducing a new component file for a one-line, already-correct control. Extraction would increase diff size and review surface without functional benefit.

### C3 — `SigninScreen` (existing, unmodified)

- **Location**: `frontend/src/screens/SigninScreen.js`.
- **Responsibility**: Renders the login form (email, password, submit) at route `/signin`; on successful sign-in (Redux `userInfo` populated) redirects via `props.history.push(redirect)`.
- **Change boundary**: OUT OF SCOPE. Referenced only as the navigation target that must render correctly when `SignInControl` is clicked (AC1, AC4).

## Related but explicitly out-of-scope component

### C4 — `CartControl` (`<a href="cart.html">Cart</a>`)

- Same header block, adjacent to C2. Uses a raw anchor to a non-existent static asset — the "textbook" broken-navigation pattern the bug report may have been describing.
- **FR6 / AC5**: MUST NOT be modified by this design or its implementation. Flagged here only for traceability back to requirements FR6.

## Component boundary diagram (textual)

```
App (BrowserRouter)
 └─ Header (inline JSX block)
     ├─ BrandLink        (Link to="/")        — unaffected
     ├─ CartControl      (<a href="cart.html">) — OUT OF SCOPE, unmodified
     ├─ SignInControl    (Link to="/signin")   — IN SCOPE: verify + test
     │     └─ navigates to → SigninScreen (Route path="/signin")
     ├─ ProfileLink      (Link to="/profile", shown when userInfo truthy) — unaffected (AC3)
     └─ AdminDropdown    (conditional on userInfo.isAdmin) — unaffected
```

## Grouping strategy rationale

No new component grouping is introduced. The existing "everything lives in `App.js`" organization (a common pattern in small CRA-scaffolded apps) is preserved. Extracting `Header` into its own file is a valid future refactor but is explicitly a non-goal per requirements NFR4 and Scope & Non-Goals — it would expand the diff beyond "the header Sign In control ... and its navigation to /signin" and beyond "a regression test."
