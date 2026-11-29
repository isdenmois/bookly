# AGENTS.md - Bookly Project Guidelines

Stack: React Native 0.88 (New Architecture) + React 19, Android only (Kotlin/Gradle 9).
Toolchain: **bun** (package manager), **node 24** and **java 21** via mise (`.tool-versions`), committed lockfile: `bun.lock`.

## Build & Test Commands

### Linting

```bash
bun run typecheck         # bun check, root project + e2e
bun run lint              # Run Biome (lint + format check)
bun run lint:fix          # Auto-fix linting and formatting issues
bun run format            # Format only
```

A lefthook pre-commit hook runs in parallel: `biome check --write` on staged files, plus `bun run typecheck` on the whole project. A pre-push hook runs the unit tests. `bun run prepare` installs the hooks (it also runs on install).

### Running Tests

```bash
# Run all unit tests (jest)
bun run test

# Run a single test file
bunx jest src/components/__tests__/button.test.tsx

# Run tests matching a pattern
bunx jest --testPathPattern=button

# Run tests in watch mode
bunx jest --watch
```

Date-dependent tests expect `TZ=Europe/Moscow`.

### E2E (Detox, Android)

Prerequisites: docker (Go sync server + Postgres), Android emulator AVD `Pixel_9_API_34`, Java 21 and go-task (mise).

One command runs the whole thing (reset Postgres → seed → boot emulator → Metro → Detox → full teardown):

```bash
task e2e          # one-shot: reset+seed, emulator, Metro, run suite, then tear down all of it
E2E_AVD=Other_API_34 task e2e   # override the AVD
```

Or drive the steps manually:

```bash
task e2e-server   # start Go sync server + Postgres (docker compose, port 8080)
task e2e-seed     # seed user "e2e" from e2e/stubs/db.json (one-time; re-run is safe, not a reset)
task e2e-start    # Metro with RN_SRC_EXT=e2e.ts (separate terminal, keep running)
task e2e-build    # build debug + androidTest APKs
task e2e-test     # run the suite (starts/stops the fantlab+livelib stub on :9001 itself)
task e2e-reset    # escape hatch: fresh Postgres volume + reseed
```

The runner lives in `Taskfile.yml`; the one-shot orchestration is `scripts/e2e.sh`. `task --list` shows every recipe.

How it works:

- The app is built as a **debug** APK; Metro must run with `RN_SRC_EXT=e2e.ts` so `src/services/config.e2e.ts` resolves (sync → `localhost:8080`, fantlab/livelib → stub `localhost:9001`; detox adb-reverses 8081/8080/9001).
- Sync and settings hit the **real** Go server; only fantlab and livelib are stubbed (`e2e/mock-server/`, Express, fixtures in `e2e/stubs/`).
- Screen transitions are disabled in e2e builds: `IS_E2E` (from `src/services/config.e2e.ts`) makes `src/navigation/animation.ts` return `animation: 'none'`, so Detox never waits on a push, pop or modal dismissal. Tab switches are not animated by default.
- `e2e/bookly.spec.ts` is **one app session** (a single `launchFreshApp`) whose blocks run top to bottom and build on each other: login → home (marks 293 read, starts 289) → search → add book (adds 111/333 to wish) → lists. Shelf counters (`View all (2)`) therefore assume the seeded baseline, and a fully deterministic pass starts from `task e2e-reset`.
- Specs can assert server-side truth via `waitForServerBook` (helpers.ts), which polls the sync API directly.

### Development

```bash
bun run start             # Start Metro bundler
bun run android           # Run on Android
bun run clean             # Clean Android build
```

### Build

```bash
bun run analyze           # Analyze bundle size
bun run dev-bundle        # Dump Android JS bundle (metro)

# Android debug APK (JDK 21 required — provided by mise)
cd android && ./gradlew assembleDebug

# Signed arm64 release APK from .env signing vars, then size / upload to SERVER_URL
task build-apk
task upload-apk
task android-deploy       # build-apk + upload-apk
```

## Code Style Guidelines

### Imports

- Use the `@/` alias for `src/` imports (configured in tsconfig.json paths + babel module-resolver)
- Example: `import { Button } from '@/components/button';`
- Import order is enforced by Biome's `organizeImports` assist: React, then Node/Bun builtins, then packages, then `@/` aliases, then relative paths — sorted and blank-line separated; `bun run lint:fix` applies it
- Use named exports over default exports

### File Structure

```
src/
  components/          # Reusable UI components
  features/            # Feature-specific code
  screens/             # Screen components
  modals/              # Modal components
  services/            # API and services
  store/               # WatermelonDB database
  styles/              # Design tokens + Unistyles configuration
  types/               # Type definitions
  utils/               # Utility functions
  shared/              # Shared code across features
  entities/            # Data models
```

### TypeScript

- Use explicit types for component props (interface preferred)
- Use `any` sparingly; prefer proper type definitions
- Use `React.FC` for functional components; pass children explicitly via props (React 19 types no longer include children in `FC`)
- Define types in `src/types/` for shared types
- Environment variables come from the `@env` module (babel `react-native-dotenv`)

### Component Patterns

- Functional components with TypeScript interfaces
- Components should be pure when possible
- Use `testID` prop for testing (stripped in release via babel plugin)
- Theme values come from `react-native-unistyles`; there is no provider

### Styling

One system: **react-native-unistyles 3** (configured in `src/styles/unistyles.ts`).

- Import `StyleSheet` from `react-native-unistyles`, never from `react-native`.
- Define styles at module scope: `const styles = StyleSheet.create(theme => ({ container: { backgroundColor: theme.colors.background } }))`.
- Use plain RN `View` / `Text` / `Pressable` / `TouchableOpacity` with `style={styles.x}`. Style arrays handle conditionals: `style={[styles.row, active && styles.rowActive]}`.
- Tokens only: `theme.colors`, `theme.spacing`, `theme.radii`, `theme.typography`, `theme.fonts` (see `src/styles/themes.ts`). No hex literals or palette names in feature code; prefer the typography variants.
- Theme values needed as component props (`Icon color`, `placeholderTextColor`, SVG `stroke`) use the semantic token (`<Icon color='textPrimary' />`) or `useUnistyles()` at the leaf.
- Use `@/components/text` (`<Text variant='title' color='textSecondary'>`) for body copy; do not add new text-scale helpers.
- `settings.mode` (`null` = follow device) is applied through `applyThemeMode` from `src/styles`; it is wired in `Initializator` and `ThemeSelector`.
- Metro: `metro.config.js` wraps the final config with `withUnistylesConfig` from `react-native-unistyles/metro`; do not re-add the deprecated `react-native-unistyles/plugin` to `babel.config.js` (removed in Unistyles 4). `react-native-worklets/plugin` stays the last Babel plugin.
- Tests: `react-native-unistyles/mocks` is loaded first in `jest.config.js`, then `tests/unistyles.setup.js` configures the themes.
- Edge-to-edge is enabled. Screens with custom headers use `useSafeAreaInsets` (or `components/safe-area-top`); screens with the native React Navigation header let it apply the inset.

### Testing

- Unit tests use Jest + React Test Renderer (React 19: wrap renders in `act`, `render` from `@testing-library/react-native` is async)
- Tests go in `__tests__` directories next to source files
- Use `mockdate` for date mocking
- Snapshot testing for components
- Mock external dependencies with `jest.mock()` (see `tests/setup.js`); `@d11/react-native-fast-image` is stubbed via `moduleNameMapper` (`tests/fast-image.mock.tsx`)

Example test:

```tsx
import { create } from 'react-test-renderer';
import { ComponentName } from '../component';

describe('ComponentName', () => {
  it('renders correctly', () => {
    const tree = create(<ComponentName label='Test' />);
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
```

### Error Handling

- Use try/catch for async operations
- Log errors appropriately
- Return meaningful error messages
- Handle null/undefined gracefully

### Naming Conventions

- Components: PascalCase (e.g., `BookItem`, `ScreenHeader`)
- Files: kebab-case (e.g., `book-item.tsx`, `screen-header.tsx`)
- Functions: camelCase (e.g., `formatDate`, `getProgressMessage`)
- Constants: UPPER_SNAKE_CASE (e.g., `ONE_DAY`, `DATE_FORMAT`)
- Interfaces/Types: PascalCase with descriptive names

### API Calls

- API schemas defined in `src/services/api/`
- Use schema patterns for API calls
- Centralize API configuration in `src/services/config`

### Database

- WatermelonDB 0.28 for local storage (JSI adapter enabled, new architecture)
- Models defined in `src/store/` (legacy decorators required — keep `@babel/plugin-proposal-decorators` with `legacy: true` in babel.config.js)
- Use `onChanges` observable for reactive updates

### Native Android

- Generated from the RN 0.88.1 template: Gradle 9, AGP 9, Kotlin 2.x, compileSdk 37, targetSdk 36, minSdk 24, Hermes, newArchEnabled
- Version code/name derived from package.json `version` (JsonSlurper in `android/build.gradle`)
- Release builds: arm64-v8a only, R8 minify + resource shrink; debug: universal x86 APK
- App customizations live in `android/app/build.gradle` (proguard, architectures) and `AndroidManifest.xml` (CAMERA permission, cleartext traffic, portrait, splash `LaunchTheme`); the FontAwesome 5 TTFs are packaged by `@react-native-vector-icons/fontawesome5` itself, no `fonts.gradle` wiring

### Patches

- `patch-package` via `postinstall` (works under bun); patches in `patches/`
- After editing files in `node_modules`, run `bun run create-patch` (requires a temporary `package-lock.json` — patch-package create-mode doesn't read `bun.lock`; generate with `npm install --package-lock-only --legacy-peer-deps` and delete it afterwards)

### Linting Rules

- Single quotes for strings
- No unused variables
- React hooks exhaustive deps (warn)
- JSX uses single quotes
- Line length: 120 characters (Biome)

### Biome Config

Configured in `biome.json` (lint + formatter in one tool; there is no ESLint or Prettier).

- Single quotes, single-quoted JSX
- Trailing commas: all
- Print width: 120
- Arrow parens: avoid
- `noRestrictedImports` keeps the old boundaries: no Restyle/classnames/navigation-bar/raw palette imports, no `StyleSheet` from `react-native`
- `noReactNativeLiteralColors` enforces theme tokens in styles (off under `src/styles`)
- `noExplicitAny` is off — WatermelonDB models and unvalidated API payloads rely on `any`
- `assist.actions.source.organizeImports` is on: import groups are React → builtins → packages → `@/` aliases → relative paths, with blank lines between them (bare side-effect imports keep their position)
- `noBannedTypes` and `noUnusedFunctionParameters` are off — `Function` mixin types and callback signatures with unused parameters are intentional
