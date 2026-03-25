# Architecture

## Pattern

**Flat feature-screen architecture** with shared utilities. No formal layering (no services, repositories, or models). Each screen is a self-contained component that directly queries the database.

## App Lifecycle

```
App.js (entry)
  └─ ThemeProvider (React Context)
       └─ SettingsProvider (React Context)
            └─ AppNavigator
                 ├─ initDB() on mount
                 └─ NavigationContainer
                      └─ Stack.Navigator
                           ├─ PinScreen (auth gate)
                           ├─ TabNavigator (MainTabs)
                           │    ├─ HomeScreen
                           │    ├─ CarListScreen
                           │    ├─ AddCarScreen
                           │    ├─ SoldCarsScreen
                           │    └─ MoreScreen
                           ├─ CarDetailScreen
                           ├─ ProfitBreakdownScreen
                           └─ SettingsScreen
```

## Navigation Flow

1. **PinScreen** is the initial route — handles first-time password setup, biometric auth, and password recovery
2. On successful auth → `navigation.replace('MainTabs')` (prevents back to PIN)
3. TabNavigator has 5 tabs: Home, Cars, Add, Sold, More
4. CarDetailScreen and ProfitBreakdownScreen are stack screens pushed from tabs
5. SettingsScreen is pushed from MoreScreen

## Data Flow

```
User Action → Screen Component → db.runSync/getAllSync → SQLite
                                 → AsyncStorage (prefs)
                                 → SecureStore (secrets)
```

- **No API layer.** All DB calls are inline in screen components
- **No models/DTOs.** Raw row objects from SQLite used directly
- **No caching layer.** Fresh queries on every screen focus via navigation listener

### State Strategy

| Scope | Mechanism |
|-------|-----------|
| App-wide theme | `ThemeContext` (React Context + AsyncStorage persistence) |
| App-wide settings | `SettingsContext` (React Context + AsyncStorage persistence) |
| Screen-local data | `useState` + `useEffect` with navigation focus listener |
| Custom fields config | `useCustomFields` hook (AsyncStorage-backed) |
| Layout preferences | `useLayoutMode` hook (AsyncStorage-backed) |

## Key Abstractions

### Contexts (Global State)
- **ThemeContext** (`src/utils/ThemeContext.js`) — provides `theme`, `isDark`, `toggleTheme`, `setThemeMode`
- **SettingsContext** (`src/utils/SettingsContext.js`) — provides `settings`, `updateSettings`, `resetSettings`; supports currency, locale, haptic feedback

### Hooks
- **useCustomFields** (`src/utils/useCustomFields.js`) — loads field_settings + custom_fields from AsyncStorage, provides `getEnabledFields()` and `getAllFields()`
- **useLayoutMode** (`src/components/LayoutToggle.js`) — toggles between full/compact/grid view modes with AsyncStorage persistence

### Design System
- **Theme tokens** (`src/utils/theme.js`) — light and dark themes with 30+ color tokens
- **Spacing system** (`src/utils/spacing.js`) — 4px grid, border radius scale, shadow factory (`createShadow`), card factory (`createCardStyle`)

## Car Status State Machine

```
  [IN] ──sell──→ [SOLD]
   │                ↑
   │            bring back
   │                │
   └──exchange──→ [EXCHANGED]
```

- `IN` — car is in stock
- `SOLD` — car sold for a price (recorded as `sold_price`, `sold_at`)
- `EXCHANGED` — car traded; original marked exchanged, new car added as `IN`
