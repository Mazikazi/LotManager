# Directory Structure

## Root Layout

```
car-inventory-full-project/
├── App.js                  # Entry point — providers + Stack navigator
├── app.json                # Expo config (name, icons, splash, permissions)
├── eas.json                # EAS build profiles (preview APK, production AAB)
├── package.json            # Dependencies and scripts
├── .gitignore
├── assets/                 # Static assets (icon.png, splash.png)
├── src/
│   ├── components/         # Reusable UI components
│   ├── db/                 # Database layer
│   ├── navigation/         # Tab navigator
│   ├── screens/            # All app screens
│   ├── styles/             # Shared & screen-specific stylesheets
│   └── utils/              # Contexts, hooks, helpers, theme, validation
└── node_modules/
```

## src/components/ — Reusable Components (11 files)

| File | Exports | Purpose |
|------|---------|---------|
| `index.js` | barrel re-exports | Central import point |
| `Badge.js` | `Badge`, `StatusBadge` | Colored label badges |
| `Button.js` | `Button` | Themed button component |
| `Card.js` | `Card` | Themed card wrapper |
| `EmptyState.js` | `EmptyState` | Empty list placeholder with icon + CTA |
| `GradientBackground.js` | `GradientBackground` | LinearGradient background wrapper |
| `IconButton.js` | `IconButton`, `FAB` | Icon-only and floating action buttons |
| `Input.js` | `Input` | Themed text input |
| `LayoutToggle.js` | `LayoutToggle`, `useLayoutMode` | Full/compact/grid view toggle + hook |
| `LoadingSpinner.js` | `LoadingSpinner` | ActivityIndicator wrapper |
| `Skeleton.js` | `Skeleton`, `CardSkeleton`, `ListSkeleton`, `StatSkeleton` | Loading skeletons |

## src/screens/ — App Screens (9 files)

| File | Lines | Purpose |
|------|-------|---------|
| `PinScreen.js` | 986 | Auth gate: setup, biometric, password, recovery, reset |
| `HomeScreen.js` | 279 | Dashboard with stats cards |
| `CarListScreen.js` | 701 | In-stock car list with sell/exchange modals, 3 layout modes |
| `AddCarScreen.js` | 532 | Add new car form with photo + custom fields |
| `SoldCarsScreen.js` | 549 | Sold/exchanged cars list with edit/restock/delete actions |
| `CarDetailScreen.js` | 801 | Car detail view + edit mode |
| `ProfitBreakdownScreen.js` | 1127 | Profit analytics with 4 sub-tabs |
| `MoreScreen.js` | 618 | Settings menu, theme toggle, biometric toggle, change password |
| `SettingsScreen.js` | 451 | Custom field management |

## src/db/ — Database (1 file)

| File | Purpose |
|------|---------|
| `database.js` | SQLite init, CRUD helpers for custom fields, date/time utilities |

## src/navigation/ — Navigation (1 file)

| File | Purpose |
|------|---------|
| `TabNavigator.js` | Bottom tab navigator with premium glass-morphic design |

## src/styles/ — Shared Styles (3 files)

| File | Purpose |
|------|---------|
| `sharedStyles.js` | Modal, card, and common styles used by list screens |
| `carListStyles.js` | Full/compact/grid layout styles for CarListScreen |
| `soldCarsStyles.js` | Full/compact/grid layout styles for SoldCarsScreen |

## src/utils/ — Utilities (7 files)

| File | Purpose |
|------|---------|
| `theme.js` | Light/dark theme color token objects |
| `ThemeContext.js` | React Context provider for theme state |
| `SettingsContext.js` | React Context provider for app settings (currency, locale) |
| `helpers.js` | `formatNumber()` — Indian numbering (k, L, Cr) |
| `spacing.js` | Spacing scale, border radius, shadow/card factories |
| `validation.js` | Input sanitization (OWASP M4), price/year validation |
| `useCustomFields.js` | Hook for loading user-configured field definitions |

## Naming Conventions

- **Screens:** PascalCase with `Screen` suffix (e.g., `HomeScreen.js`)
- **Components:** PascalCase matching export name (e.g., `Badge.js`)
- **Utilities:** camelCase (e.g., `helpers.js`, `spacing.js`)
- **Styles:** camelCase with descriptive suffix (e.g., `carListStyles.js`)
