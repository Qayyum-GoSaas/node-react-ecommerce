# Build Instructions — signin-nav unit

**Run:** `2026-07-28T10-32-47Z-login-button-route`
**Status:** EXECUTED (retry #3) — all steps run and verified on this host.

## Environment

```bash
node --version   # v22.22.3 (nvm-managed, on PATH — detected before any install step)
npm --version     # bundled with the above node install
```

`[Env]` Node v22.22.3 already on `$PATH` via nvm; used as-is, no install / version-manager
switch / brew fallback needed.

No `NODE_OPTIONS=--openssl-legacy-provider` override was required on this host for a
plain build invocation, though the codebase's own prior notes reference it for older
OpenSSL3/Webpack4 combinations; the build succeeded without it here (also succeeded
with it set, retained below for portability).

## Build

```bash
cd frontend
NODE_OPTIONS=--openssl-legacy-provider npm run build
```

Result: **exit code 0**. Pre-existing lint warnings only (unused vars, exhaustive-deps,
one `jsx-a11y/anchor-is-valid` on the out-of-scope `Cart` anchor at `App.js` L45) — none
newly introduced by this unit's changes. 0 errors.

## Static validation

```bash
cd frontend
npx eslint src/App.js
```

Result: **exit code 0**, 0 errors, 1 pre-existing warning (Cart anchor a11y, unrelated
to the Sign In control under test).

## Test

```bash
cd frontend
CI=true npm test -- --watchAll=false
```

Result: **exit code 0**, 3/3 tests passing:
- `renders Sign In link with correct href when user is not logged in`
- `navigates to /signin when Sign In link is clicked`
- `renders user name link and no Sign In control when user is logged in`

A non-fatal `console.error` (`ECONNREFUSED 127.0.0.1:80`) appears during the run — this
is `App`'s Home route firing a real (unmocked) `axios` call during render, expected
because M4 forbids mocking `react-router-dom`/network internals for this regression
guard. It does not fail any assertion and is not a flaky signal; documented rather than
dismissed per the debugging-and-error-recovery skill.

## Affected-test detection

No `.codegraph/codegraph.db` present in this repository — fell back to the full test
suite per protocol (`[CodeGraph] no affected tests detected — running full suite`).

## Diff footprint verification

```bash
git diff --stat
git diff frontend/src/App.js        # expect empty
git diff frontend/package.json      # expect empty
git diff frontend/package-lock.json # expect empty
git status --porcelain              # expect only App.test.js, setupTests.js as new frontend files
```

Result: `frontend/src/App.js`, `frontend/package.json`, `frontend/package-lock.json` all
show an **empty** diff. Only new frontend files: `frontend/src/App.test.js`,
`frontend/src/setupTests.js`. No `backend/` file touched. `Cart` anchor at `App.js` L37
unchanged.

## Reproduction (single command sequence)

```bash
cd frontend
NODE_OPTIONS=--openssl-legacy-provider npm run build
npx eslint src/App.js
CI=true npm test -- --watchAll=false
cd ..
git diff --stat
```
