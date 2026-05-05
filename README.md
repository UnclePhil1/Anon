# Veil — React Native

Private payments & payroll on Solana. Converted from the React + Vite + Tailwind web app.

## Stack

- **Expo** managed workflow (SDK 52)
- **React Native 0.76**
- **Zustand v5** — state management (unchanged from web)
- **Solana Mobile Wallet Adapter** — wallet connection (replaces `@solana/wallet-adapter-*`)
- **`@solana/web3.js`** — blockchain interaction (kept, with polyfills)
- **`expo-font`** — custom fonts (Bebas Neue + JetBrains Mono)
- **`react-native-qrcode-svg`** — QR code rendering
- **`expo-clipboard`** — clipboard access
- **`@react-native-async-storage/async-storage`** — theme persistence
- **`react-native-safe-area-context`** — safe area insets
- **`react-native-nfc-manager`** — NFC groundwork (payment flow stubbed)
- **`@react-native-community/datetimepicker`** — date/time picker for Payroll

---

## Setup

### 1. Install dependencies

```bash
cd veil-rn
npm install
```

### 2. Download font files

Place these TTF files in `assets/fonts/`:

| File | Source |
|---|---|
| `BebasNeue-Regular.ttf` | [Google Fonts — Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue) |
| `JetBrainsMono-Regular.ttf` | [JetBrains Mono GitHub Releases](https://github.com/JetBrains/JetBrainsMono/releases) |
| `JetBrainsMono-Bold.ttf` | Same release as above |

### 3. Run

```bash
# iOS
npx expo start --ios

# Android
npx expo start --android
```

---

## Architecture

### Navigation
Screen state lives in Zustand (`activeScreen: 'home' | 'pay' | 'payroll'`). No React Navigation — the `NavBar` is a fixed bottom tab bar rendered directly in `App.tsx` outside the `ScrollView`. This mirrors the web app exactly.

### Theming
`src/theme/ThemeProvider.tsx` — uses `useColorScheme()` from React Native to detect system preference. User override persisted with `AsyncStorage`. Exposes `colors: ThemeTokens` via context (replaces CSS variables). Every component calls `useThemeTokens()` to get the resolved color object.

Token objects live in `src/tokens/colors.ts` as `darkTokens` and `lightTokens` (both typed as `ThemeTokens`).

### Wallet Connection
`src/providers/WalletProvider.tsx` — uses `transact()` from `@solana-mobile/mobile-wallet-adapter-protocol-web3js`. Calling `connect()` triggers the device's installed MWA-compatible wallet (Phantom Mobile, Solflare Mobile). If no wallet is installed, an `Alert` directs the user to install one.

### Animations
- **Screen entrance**: `Animated.parallel` (opacity 0→1 + translateY 20→0)
- **Blinking dot**: `Animated.loop(Animated.sequence([...]))`
- **Toast in/out**: `Animated.parallel` (opacity + translateY)
- **Toggle thumb**: `Animated.timing` on `translateX`

### NFC
`NfcManager.start()` is called at app bootstrap. The actual payment-over-NFC flow is stubbed — pressing any NFC button shows a "Coming Soon" state. iOS NFC limitation: Core NFC supports tag reading only; peer-to-peer (ISO 18092) is restricted by Apple.

---

## Known Limitations

1. **iOS NFC P2P**: Apple restricts ISO 18092 peer-to-peer NFC. Tag reading works; direct device-to-device payment does not. Documented in `app.json` with the Core NFC usage description.
2. **MWA simulator**: Mobile Wallet Adapter only works on physical Android/iOS devices with a compatible wallet installed. It will not work in the Expo Go simulator without a real wallet app on the device.
3. **Font fallback**: If `BebasNeue-Regular.ttf` or `JetBrainsMono` files are missing from `assets/fonts/`, the app logs a warning and falls back to the system font. Download them before running.
