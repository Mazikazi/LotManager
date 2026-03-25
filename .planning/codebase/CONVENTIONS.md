# Code Conventions

## Component Pattern

All screens follow the **function component + dynamic styles** pattern:

```js
export default function ScreenName({ navigation }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  // ... state, effects, handlers

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.primaryBg }} edges={['top']}>
      <GradientBackground>
        {/* content */}
      </GradientBackground>
    </SafeAreaView>
  );
}

const createStyles = (theme) => StyleSheet.create({ ... });
```

### Key Patterns

1. **Theme-aware styles** — `createStyles(theme)` factory called on every render, passed theme tokens
2. **SafeAreaView wrapping** — all tab screens wrap content with `SafeAreaView edges={['top']}`
3. **GradientBackground** — all screens use `<GradientBackground>` as the outermost visual wrapper
4. **Navigation focus listener** — data loaded via `navigation.addListener('focus', loadData)` pattern

## State Management

- **No Redux/Zustand/MobX** — uses React `useState` + Context only
- **Screen-local state** — each screen manages its own data independently
- **Global state limited to:** theme mode, app settings
- **No optimistic updates** — data refetched after every mutation

## Database Access

All DB calls are **synchronous** and **inline** in components:

```js
// Read
const cars = db.getAllSync(`SELECT * FROM cars WHERE status = 'IN'`);
const result = db.getFirstSync(`SELECT COUNT(*) as count FROM cars`);

// Write
db.runSync(`INSERT INTO cars (...) VALUES (?, ?, ...)`, [...values]);
db.runSync(`UPDATE cars SET ... WHERE id = ?`, [...values, id]);
db.runSync(`DELETE FROM cars WHERE id = ?`, [id]);
```

- **Parameterized queries** — all queries use `?` placeholders
- **No ORM** — raw SQL throughout
- **No transactions** — individual statements only

## Input Validation (OWASP M4)

All user inputs sanitized before DB writes:

```js
const cleanPlate = sanitizeString(plateNumber);
const cleanPrice = validatePrice(purchasePrice);
const cleanYear = validateYear(year);
```

- `sanitizeString()` — trims, enforces max length, returns null for empty
- `sanitizeNumeric()` — strips non-digits, parses int
- `validateYear()` — range check (1900 to currentYear+2)
- `validatePrice()` — max cap at 999,999,999

## Styling Conventions

- **4px grid system** — spacing scale: xs(4), sm(8), md(12), lg(16), xl(20), xxl(24), xxxl(32)
- **Border radius scale** — sm(8), md(12), lg(16), xl(20), xxl(24), full(9999)
- **Shadow factory** — `createShadow(theme, 'small'|'medium'|'large'|'tabBar')` for elevation
- **No inline hex colors** — all colors via `theme.*` tokens (except `#FFFFFF` for text on colored backgrounds)
- **Gold accent** — `#D4AF37` is the primary accent color in both themes

## Error Handling

- **Silent catch blocks** — most try/catch blocks swallow errors silently (empty catch)
- **User-facing errors** — shown via `Alert.alert('Error', 'message')` for critical failures
- **No error boundaries** — no React error boundary components
- **No logging** — all `console.log` statements removed (production cleanup)

## File Organization

- **Barrel exports** — `src/components/index.js` re-exports all components + context hooks
- **Co-located exports** — hooks exported alongside their components (e.g., `useLayoutMode` from `LayoutToggle.js`)
- **Separated styles** — shared/complex styles extracted to `src/styles/`, simple styles stay inline

## Naming

- **Variables/Functions:** camelCase (`loadStats`, `soldPrice`, `handlePress`)
- **Components:** PascalCase (`TabNavigator`, `EmptyState`, `StatusBadge`)
- **Constants:** UPPER_SNAKE_CASE (`PASSWORD_KEY`, `BIOMETRIC_ENABLED_KEY`, `MAX_STRING_LENGTH`)
- **DB columns:** snake_case (`plate_number`, `purchase_price`, `sold_at`)
- **AsyncStorage keys:** `@prefix_name` for context stores, plain `name` for field/layout config

## JSDoc / Comments

- Minimal — occasional JSDoc blocks on utility functions and component headers
- Section dividers via `// ── Section Name ──` comment pattern
- No prop-types or TypeScript interfaces
