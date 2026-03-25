# Technology Stack

## Runtime & Framework

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | React Native | 0.81.5 |
| Framework | Expo (managed) | ^54.0.33 |
| Language | JavaScript (ES2020+) | No TypeScript |
| UI Toolkit | React Native core + @expo/vector-icons | — |
| React | React | 19.1.0 |

## Navigation

- **@react-navigation/native** ^6.1.7 — core navigation container
- **@react-navigation/native-stack** ^6.9.13 — stack navigator (PIN → MainTabs → detail screens)
- **@react-navigation/bottom-tabs** ^6.6.1 — bottom tab navigator (Home, Cars, Add, Sold, More)

## Data / Storage

| Purpose | Library | Notes |
|---------|---------|-------|
| Relational DB | `expo-sqlite` ~16.0.10 | Synchronous API (`openDatabaseSync`, `runSync`, `getAllSync`) |
| Key-value (prefs) | `@react-native-async-storage/async-storage` 2.2.0 | Theme, settings, field config, biometric flag |
| Secure secrets | `expo-secure-store` ~15.0.8 | Passwords, security Q&A |

## Device APIs

| Capability | Library |
|-----------|---------|
| Biometric auth | `expo-local-authentication` ~17.0.8 |
| Camera / Photo picker | `expo-image-picker` ~17.0.10 |
| Linear gradients | `expo-linear-gradient` ~15.0.8 |

## Safe Area / Layout

- `react-native-safe-area-context` ~5.6.0
- `react-native-screens` ~4.16.0

## Build & Distribution

- **EAS Build** — `eas.json` with `preview` (APK) and `production` (AAB) profiles
- Android package: `com.purelyn.lotmanager`
- EAS project ID: `b8843fb5-419a-4919-90a8-2d053e0a6d78`

## Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Dependencies, scripts (`start`, `android`) |
| `app.json` | Expo config — name, icons, splash, permissions, plugins |
| `eas.json` | Build profiles (preview APK, production AAB) |
| `.gitignore` | Ignores `node_modules/`, `.expo/`, `dist/`, editor files |

## Notable Absences

- **No TypeScript** — entire codebase is plain JavaScript
- **No test framework** — no jest, no testing-library, no test files
- **No linter/formatter** configured (no ESLint, Prettier configs)
- **No CI/CD pipeline** — builds run manually via EAS
- **No state management library** — uses React Context + useState
- **No third-party UI library** — all components are hand-built
