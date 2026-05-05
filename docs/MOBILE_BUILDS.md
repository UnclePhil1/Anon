# Mobile builds and testing (Veil)

## Why not Expo Go

This project uses **native modules** that are not shipped inside the generic Expo Go app, including `expo-dev-client`, `react-native-quick-crypto`, `react-native-nfc-manager`, `react-native-hce`, and custom config plugins. Use a **development build** or a **release APK/AAB** instead.

**React version:** `react` must match the version bundled with React Native for your Expo SDK (for SDK 54, `19.1.0` exact). A caret range on `react` can pull `19.2.x` and trigger `Incompatible React versions` against `react-native-renderer`.

## Day-to-day development (recommended)

1. Build and install the dev client once (includes native code):

   ```bash
   npx expo run:android
   ```

   Or for iOS: `npx expo run:ios`.

2. Start Metro for the dev client:

   ```bash
   npm run start:dev-client
   ```

3. Open the **Veil** app on the device or emulator (not Expo Go).

## Release-style APK (local, Android)

Requires a generated `android/` tree (from `npx expo prebuild` or after `expo run:android`).

```powershell
cd android
.\gradlew.bat assembleRelease
```

Typical output: `android/app/build/outputs/apk/release/app-release.apk`. Release signing must be configured for production; use `assembleDebug` for unsigned internal testing if needed.

## EAS Build (cloud APK/AAB)

1. Install and log in: `npm i -g eas-cli`, then `eas login`.
2. From the repo root: `eas build:configure` (once), then e.g. `eas build --platform android --profile preview`.

See [eas.json](../eas.json) for the `development`, `preview`, and `production` profiles.

## Useful links

- [Development builds](https://docs.expo.dev/develop/development-builds/introduction/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
