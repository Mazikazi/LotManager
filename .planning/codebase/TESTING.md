# Testing

## Current State

**No automated tests exist in this codebase.**

- No test framework installed (no jest, @testing-library, detox, or equivalent)
- No test files (no `*.test.js`, `*.spec.js`, or `__tests__/` directories)
- No test scripts in `package.json`
- No CI/CD pipeline running tests

## Manual Testing

All testing is done manually:
- Local development via `expo start`
- Preview builds via `eas build --profile preview` (APK)
- On-device testing on Android (Samsung S25 Ultra mentioned in conversation history)

## What Should Be Tested

### Critical Paths (High Value)

1. **Database init + migration** — `initDB()` creates tables correctly, ALTER TABLE doesn't break existing data
2. **Car CRUD** — add, edit, sell, exchange, delete, bring-back-to-stock
3. **Input validation** — `sanitizeString`, `validatePrice`, `validateYear` edge cases
4. **Authentication flow** — password setup, biometric, recovery, reset
5. **Profit calculations** — sold profit, exchange impact, ROI, monthly breakdown

### UI Regression (Medium Value)

6. **Layout modes** — full/compact/grid rendering without crashes
7. **Theme switching** — light/dark mode persists and applies correctly
8. **Custom fields** — add, remove, display, persist across app restarts

### Edge Cases

9. **Empty state** screens render correctly
10. **Large datasets** — performance with many car records
11. **Invalid data** — malformed dates, null prices, missing fields

## Recommended Test Stack

For this Expo/React Native project:

| Layer | Tool |
|-------|------|
| Unit tests | Jest + @testing-library/react-native |
| Integration tests | Jest with expo-sqlite mock |
| E2E tests | Detox or Maestro |
| Snapshot tests | Jest snapshot serializer |
