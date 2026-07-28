# Unit: signin-nav

## Description
Login button navigation fix. Implements routing from sign-in control to a separate `/signin` login page.

## Scope
- Component: Sign In button (nav component, unidentified)
- Modification: Update onClick handler to route to `/signin` page
- Test coverage: Bootstrap frontend test harness, add regression test (M4)

## Files Modified
- `frontend/src/components/...` (sign-in button component, TBD by code-generator)
- `frontend/src/__tests__/...` (new test file)

## Task Breakdown
1. T1: Verify current Sign In control against FR1-FR4 (read-only, escalation branch if broken)
2. T2: Bootstrap frontend test harness (first test, green-harness AC)
3. T3: Implement M4 regression test + mutation check
4. T4: Verify logged-in header branch preserved (AC3)
5. T5: Checkpoint: build, full test run, diff-footprint verification

## Dependencies
- None (single unit)

## Acceptance Criteria
- Logged-out user can reach `/signin` by clicking Sign In button
- Route preserved when user is logged in (header branch)
- No regression in existing functionality
- Test harness bootstrapped with passing tests

## Risk Assessment
- Central assumption: "code already correct" (may need escalation in T1 if broken)
- Test harness gap: no existing frontend tests (T2 is prerequisite for T3-T5)
