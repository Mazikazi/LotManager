# External Integrations

## Overview

LotManager is a **fully offline, self-contained** application. It has **no external APIs, no cloud backend, no network requests**. All data lives on-device.

## Local Database — SQLite

- **Library:** `expo-sqlite` (synchronous API)
- **DB file:** `cars.db` (created via `openDatabaseSync`)
- **Tables:**
  - `cars` — main inventory table (id, plate_number, model_name, year, ownership, loan, purchase_price, sold_price, image_uri, status, created_at, sold_at)
  - `car_custom_fields` — EAV table for user-defined fields (car_id → field_id → field_value)
- **Indexes:** `idx_status` on `cars(status)`, `idx_car_custom_fields` on `car_custom_fields(car_id)`
- **Schema migration:** `ALTER TABLE` with try/catch for `sold_at` column (backward-compatible)
- **Entry point:** `src/db/database.js` — `initDB()` called once in `App.js` on mount

## AsyncStorage — Preferences

Stores non-sensitive user preferences as JSON strings:

| Key | Content |
|-----|---------|
| `@car_inventory_theme` | `'light'` or `'dark'` |
| `@car_inventory_settings` | JSON object: `{ currency, currencyCode, locale, hapticFeedback, animationsEnabled }` |
| `field_settings` | JSON array of default field config |
| `custom_fields` | JSON array of user-created custom fields |
| `biometric_enabled` | `'true'` or `'false'` string |
| `car_list_layout` | Layout mode for car list (`'full'`, `'compact'`, `'grid'`) |
| `sold_cars_layout` | Layout mode for sold cars list |

## SecureStore — Secrets

Stores sensitive authentication data in the platform keychain:

| Key | Content |
|-----|---------|
| `app_password` | User's app password (plaintext) |
| `security_question` | Chosen security question text |
| `security_answer` | Security answer (lowercased) |

## Device APIs

| API | Usage |
|-----|-------|
| `expo-local-authentication` | Fingerprint/face unlock on app start; enable/disable from More screen |
| `expo-image-picker` | Camera capture + gallery picker for vehicle photos (4:3 aspect, 0.5 quality) |

## External Services

**None.** There are:
- No REST/GraphQL APIs
- No push notifications
- No analytics or crash reporting
- No authentication backends
- No cloud sync or backup
- No in-app purchases

## Android Permissions

| Permission | Status |
|-----------|--------|
| `CAMERA` | Required — vehicle photos |
| `RECORD_AUDIO` | Blocked |
| `VIBRATE` | Blocked |
| `SYSTEM_ALERT_WINDOW` | Blocked |
| `CHECK_LICENSE` | Blocked |
