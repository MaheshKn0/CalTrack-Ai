# CalTrackAI

Personal, offline-first Android nutrition tracker built with Expo (SDK 58), React Native 0.88 and TypeScript. There is no backend: all data stays on the device.

## Status

| Phase | Scope                                                                  | State       |
| ----- | ---------------------------------------------------------------------- | ----------- |
| 1     | Project setup, design system, navigation, profile setup, local storage | Done        |
| 2     | Nutrition engine, home dashboard, daily targets                        | Not started |
| 3–7   | Food search and diary, AI scanner, barcodes, analytics, release        | Not started |

## Requirements

- Node 20+ and npm
- JDK 17 (`JAVA_HOME`) and the Android SDK (`ANDROID_HOME`)
- An Android phone with USB debugging, or an emulator

The app uses native modules (MMKV, keyboard controller), so it runs in a **development build**, not Expo Go.

## Run

```bash
npm install
npm run android        # builds and installs the dev build, then starts Metro
# later, when only JS changed:
npm start
```

Build a standalone debug APK without Metro-installed tooling:

```bash
npm run prebuild
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

`android/` is generated (Continuous Native Generation) and git-ignored. Change native settings in `app.json`, then rerun `npm run prebuild`.

## Scripts

| Script           | Purpose                           |
| ---------------- | --------------------------------- |
| `npm run verify` | Typecheck, lint and unit tests    |
| `npm test`       | Jest unit and integration tests   |
| `npm run format` | Prettier                          |
| `npm run doctor` | Expo dependency and config checks |

## Project structure

```
src/
  app/                 Routes only (Expo Router). (tabs)/ holds the 5 tabs.
  components/
    common/            Design-system primitives (AppText, Button, Card, fields…)
    form/              React Hook Form bindings for the primitives
    navigation/        Custom tab bar with the raised Scan button
  features/
    profile/           Schema (Zod), defaults, options, store, form, summary card
    settings/          Theme and haptics preferences UI
  services/
    storage/           MMKV instance, keys, Zustand persist adapter
    haptics.ts         Centralised haptic feedback
    toast.ts           Native Android toast
  store/               App-wide stores (settings)
  theme/               Tokens, light/dark themes, makeStyles, appearance sync
  utils/               Formatting, dates, errors, colors
```

## Key decisions

- **Storage:** MMKV for small synchronous data (profile, settings). Stores hydrate before the first render, so there is no loading flash. SQLite is planned for the food diary (Phase 3).
- **Validation at the boundary:** the same Zod schema validates the form, the store write and data read back from disk. A corrupt stored profile sends the user back to setup instead of breaking calculations.
- **First-run flow:** `Stack.Protected` guards in the root layout show profile setup until a profile exists. The defaults (25 y, male, 155 cm, 60 kg, recomposition, active, 10k–12k steps) only pre-fill that form; everything else reads the saved profile.
- **Theming:** `makeStyles` builds a StyleSheet once per theme and caches it. The light/dark/system preference is applied with `Appearance.setColorScheme`, so native UI (keyboard, dialogs) matches.
- **React Compiler** is enabled, so components avoid manual `useMemo`/`useCallback`.
- **Icons** are deep-imported (`lucide-react-native/icons/<name>`) so only used icons are bundled.
- **Fonts:** Inter is embedded at build time as an Android XML font family; `fontWeight` picks the right file.
