# Concerns

## Security

### 🔴 Password stored in plaintext
- `SecureStore.setItemAsync(PASSWORD_KEY, newPassword)` stores the raw password
- Password comparison is `enteredPassword === storedPassword` (plaintext equality)
- Should be hashed (bcrypt/argon2) before storage
- Affects: `src/screens/PinScreen.js`, `src/screens/MoreScreen.js`

### 🟡 Security answer stored lowercased but not hashed
- `SecureStore.setItemAsync(SECURITY_ANSWER_KEY, securityAnswer.trim().toLowerCase())` — better than plaintext password, but still reversible
- Affects: `src/screens/PinScreen.js`

### 🟡 No brute-force protection
- Password entry has no attempt counter, lockout, or rate limiting
- An attacker with device access could try unlimited passwords

## Technical Debt

### 🔴 No automated tests
- Zero test coverage across the entire codebase
- Every change risks regressions in business logic (profit calculations, exchange flow, etc.)

### 🔴 Silent error swallowing
- Nearly every `try/catch` block has an empty `catch {}` — errors are completely hidden
- Makes debugging production issues extremely difficult
- Pattern found in: `src/db/database.js`, all screen files, context providers

### 🟡 Large monolithic screen components
- `ProfitBreakdownScreen.js` — 1,127 lines
- `PinScreen.js` — 986 lines
- `CarDetailScreen.js` — 801 lines
- `CarListScreen.js` — 701 lines
- These should be decomposed into smaller sub-components

### 🟡 DB queries inline in components
- All SQL queries are scattered across screen files
- No data access layer, repository, or service pattern
- Makes it hard to change DB schema without modifying multiple screens
- Risk of inconsistent queries (e.g., different status filters in different screens)

### 🟡 Style duplication
- `createStyles(theme)` recreated on every render in every screen
- Similar styles repeated across screens (modal overlays, input groups, buttons)
- Shared components exist but many screens still inline their own versions

### 🟡 No TypeScript
- Entire codebase is plain JS with no type checking
- No prop-types either — component interfaces are implicit

## Performance

### 🟡 Synchronous DB on main thread
- All `db.runSync`, `db.getAllSync`, `db.getFirstSync` calls block the JS thread
- Acceptable for small datasets but will cause UI jank with hundreds of records
- Should migrate to async `db.runAsync` / `db.getAllAsync` for larger datasets

### 🟡 Styles recreated every render
- `createStyles(theme)` is called on every render, not memoized
- Could use `useMemo` to cache style objects when theme hasn't changed

### 🟢 Images compressed
- Image picker uses `quality: 0.5` and `aspect: [4, 3]` — reasonable for mobile storage

## Fragile Areas

### Exchange flow (CarListScreen.js)
- Exchange involves: updating old car status → inserting new car → saving custom fields
- No transaction wrapping — if insert fails after update, data can be inconsistent
- Multiple state variables for exchange form fields (8+ useState hooks)

### Custom fields system
- Field definitions stored in AsyncStorage, field values in SQLite (`car_custom_fields`)
- No referential integrity between the two storage systems
- Orphaned custom field values if a field definition is deleted

### Profit calculations (ProfitBreakdownScreen.js)
- Complex multi-query calculation with exchange impact
- Net profit = sold profit + exchange impact — computed client-side
- Monthly breakdown aggregated in JavaScript, not in SQL

## Missing Features / Infrastructure

- **No data backup/export** — all data trapped on device
- **No error reporting** — no Sentry, Bugsnag, or analytics
- **No deep linking** — `scheme: 'lotmanager'` defined but unused
- **No app updates mechanism** — no OTA updates or update prompts
- **No accessibility** — no accessibilityLabel, accessibilityRole on interactive elements
- **No localization** — UI text hardcoded in English, currency format shows ₹ even after changing currency setting in some places (e.g., `HomeScreen.js` line 103)
