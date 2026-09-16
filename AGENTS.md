# AGENTS.md - Bookly Project Guidelines

Stack: React Native 0.87 (New Architecture) + React 19, Android (Kotlin/Gradle 9) + web (react-native-web 0.21).
Toolchain: **bun** (package manager), **node 24** and **java 21** via mise (`.tool-versions`), committed lockfile: `bun.lock`.

## Build & Test Commands

### Linting

```bash
bun run lint              # Run ESLint
bun run lint:fix          # Auto-fix linting issues
```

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

### Development

```bash
bun run start             # Start Metro bundler
bun run android           # Run on Android
bun run web               # Run web version (webpack dev server on :3000)
bun run clean             # Clean Android build
```

### Build

```bash
bun run web:build         # Production web build
bun run analyze           # Analyze bundle size
bun run dev-bundle        # Dump Android JS bundle (metro)

# Android debug APK (JDK 21 required — provided by mise)
cd android && ./gradlew assembleDebug
```

## Code Style Guidelines

### Imports

- Use absolute imports from `src/` root (configured in tsconfig.json + babel module-resolver)
- Example: `import { Button } from 'components/button';`
- Group imports: React first, then external libs, then local imports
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
  types/               # Type definitions and colors
  utils/               # Utility functions (incl. utils/dynamic dark-mode shim)
  shared/              # Shared code across features
  entities/            # Data models
  shims/               # Web-only module replacements (webpack aliases)
```

### TypeScript

- Use explicit types for component props (interface preferred)
- Use `any` sparingly; prefer proper type definitions
- Use `React.FC` for functional components; pass children explicitly via props (React 19 types no longer include children in `FC`)
- Define types in `src/types/` for shared types
- Environment variables come from the `@env` module (babel `react-native-dotenv` on native, webpack virtual module `node_modules/@env.js` on web)

### Component Patterns

- Functional components with TypeScript interfaces
- Use `@shopify/restyle` for styled components
- Components should be pure when possible
- Use `testID` prop for testing (stripped in release via babel plugin)
- Dark mode: use `utils/dynamic` (local shim replacing react-native-dynamic: `DynamicStyleSheet`, `DynamicValue`, `useDynamicValue`, `useDarkModeContext`) or restyle's dual-theme provider

### Styling

- Use `@shopify/restyle` for theme-aware styling; themes in `src/components/theme.tsx`
- Colors defined in `src/types/colors.ts` (`light` / `dark` palettes + `dynamicColor`)
- Prefer restyle Box/Text components over raw RN components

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
- Platform variants: `.web.tsx` suffix for web-specific implementations (resolved by webpack and jest `moduleFileExtensions`)

### API Calls

- API schemas defined in `src/services/api/`
- Use schema patterns for API calls
- Centralize API configuration in `src/services/config`

### Database

- WatermelonDB 0.28 for local storage (JSI adapter enabled, new architecture)
- Models defined in `src/store/` (legacy decorators required — keep `@babel/plugin-proposal-decorators` with `legacy: true` in babel.config.js)
- Use `onChanges` observable for reactive updates

### Native Android

- Generated from the RN 0.87.1 template: Gradle 9, AGP 9, Kotlin 2.x, compileSdk 37, targetSdk 36, minSdk 24, Hermes, newArchEnabled
- Version code/name derived from package.json `version` (JsonSlurper in `android/build.gradle`)
- Release builds: arm64-v8a only, R8 minify + resource shrink; debug: universal x86 APK
- App customizations live in `android/app/build.gradle` (vector-icons fonts, proguard) and `AndroidManifest.xml` (CAMERA permission, cleartext traffic, portrait, splash `LaunchTheme`)

### Patches

- `patch-package` via `postinstall` (works under bun); patches in `patches/`
- After editing files in `node_modules`, run `bun run create-patch` (requires a temporary `package-lock.json` — patch-package create-mode doesn't read `bun.lock`; generate with `npm install --package-lock-only --legacy-peer-deps` and delete it afterwards)

### Linting Rules

- Single quotes for strings
- No unused variables
- React hooks exhaustive deps (warn)
- JSX uses single quotes
- Line length: 120 characters (Prettier)

### Prettier Config

- Single quotes
- Trailing commas: all
- Print width: 120
- Arrow parens: avoid
