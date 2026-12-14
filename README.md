# ProofPin

Capture location-stamped photos with GPS coordinates, date, and time to provide reliable proof of work.

Built with [**React Native**](https://reactnative.dev) and bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

## Tech Stack

| Item         | Version                           |
| ------------ | --------------------------------- |
| React Native | 0.89.0 (New Architecture, Hermes) |
| React        | 19.3.0                            |
| TypeScript   | 6.0.3                             |
| Node.js      | >= 22.11.0                        |

## Platform Configuration

### Android

| Setting                           | Value                               |
| --------------------------------- | ----------------------------------- |
| Application ID                    | `com.proofpin`                      |
| Minimum OS (`minSdkVersion`)      | API 24 (Android 7.0)                |
| Target SDK (`targetSdkVersion`)   | API 37                              |
| Compile SDK (`compileSdkVersion`) | API 37                              |
| Build Tools                       | 37.0.0                              |
| NDK                               | 28.2.13676358                       |
| Kotlin                            | 2.3.21                              |
| Gradle                            | 9.4.1                               |
| JDK                               | 17                                  |
| ABIs                              | armeabi-v7a, arm64-v8a, x86, x86_64 |

Configured in [`android/build.gradle`](./android/build.gradle) and [`android/gradle.properties`](./android/gradle.properties).

### iOS

| Setting                        | Value           |
| ------------------------------ | --------------- |
| Minimum OS (Deployment Target) | iOS 15.1        |
| Devices                        | iPhone and iPad |
| Swift                          | 5.0             |

Configured in [`ios/ProofPin.xcodeproj`](./ios/ProofPin.xcodeproj) and [`ios/Podfile`](./ios/Podfile).

## Localization

Translations use [i18next](https://www.i18next.com/) with [react-i18next](https://react.i18next.com/). The device language is detected with [react-native-localize](https://github.com/zoontek/react-native-localize), and the user's choice is saved with [AsyncStorage](https://github.com/react-native-async-storage/async-storage).

| Language           | Code | File                                                     |
| ------------------ | ---- | -------------------------------------------------------- |
| English (fallback) | `en` | [`src/i18n/locales/en.json`](./src/i18n/locales/en.json) |
| Hindi              | `hi` | [`src/i18n/locales/hi.json`](./src/i18n/locales/hi.json) |

The app follows the device language by default. Users can pick a language in the app, and that choice is remembered between launches.

To add a language:

1. Add `src/i18n/locales/<code>.json` with the same keys as `en.json`.
2. Register it in `resources` and `SUPPORTED_LANGUAGES` in [`src/i18n/index.ts`](./src/i18n/index.ts).
3. Add the code to [`android/app/src/main/res/xml/locales_config.xml`](./android/app/src/main/res/xml/locales_config.xml) and to `CFBundleLocalizations` in [`ios/ProofPin/Info.plist`](./ios/ProofPin/Info.plist).

## App Flow

Screens are built from the [Figma design](https://www.figma.com/design/OGxxRurTzTieSCWTa3WhJ2/Untitled) and wired with [React Navigation](https://reactnavigation.org/) (native stack).

| Screen       | File                                                                    | Notes                                                                                   |
| ------------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Splash       | [`SplashScreen.tsx`](./src/screens/SplashScreen.tsx)                    | Routes first-time users to Language, returning users to Permissions or Camera.          |
| Language     | [`LanguageScreen.tsx`](./src/screens/LanguageScreen.tsx)                | Applies and saves the chosen language immediately.                                      |
| Onboarding   | [`OnboardingScreen.tsx`](./src/screens/onboarding/OnboardingScreen.tsx) | Three steps driven by the `step` route param; Skip jumps to Permissions.                |
| Permissions  | [`PermissionsScreen.tsx`](./src/screens/PermissionsScreen.tsx)          | Requests camera and location via `react-native-permissions`; opens Settings if blocked. |
| Camera       | [`CameraScreen.tsx`](./src/screens/camera/CameraScreen.tsx)             | Live camera with GPS stamp; see [Camera](#camera).                                      |
| Photo viewer | [`PhotoViewerScreen.tsx`](./src/screens/PhotoViewerScreen.tsx)          | Full-screen photo with Share and Delete.                                                |
| Storage      | [`StorageScreen.tsx`](./src/screens/StorageScreen.tsx)                  | Grid of photos saved in the app.                                                        |
| Settings     | [`SettingsScreen.tsx`](./src/screens/SettingsScreen.tsx)                | Stamp fields, language, shutter sound (Android), photo quality, 12h/24h time.           |
| Template     | [`TemplateScreen.tsx`](./src/screens/TemplateScreen.tsx)                | Classic, Compact, or Minimal stamp layout.                                              |

Onboarding is marked complete once the user reaches the Camera screen, so later launches skip straight past it.

## Camera

The camera uses [VisionCamera](https://github.com/mrousavy/react-native-vision-camera) v5 (built on [Nitro Modules](https://nitro.margelo.com/)). Live GPS and address lookup use [`react-native-nitro-geolocation`](https://github.com/jingjing2222/react-native-nitro-geolocation), which calls the platform geocoder (Android `Geocoder`, iOS `CLGeocoder`), so no API key is needed.

When a photo is taken ([`captureStampedPhoto.ts`](./src/camera/captureStampedPhoto.ts)):

1. The photo is captured and converted to upright pixels (orientation and mirroring applied).
2. The stamp is drawn onto the full-resolution photo with [Skia](https://shopify.github.io/react-native-skia/) ([`burnStamp.ts`](./src/camera/burnStamp.ts)), using the same fonts and layout as the on-screen stamp.
3. GPS position, accuracy, altitude, and capture time are written to EXIF ([`exif.ts`](./src/camera/exif.ts)).
4. The file is saved in the app's private `photos` folder and copied to the phone's gallery in a **ProofPin** album.

Both the on-screen stamp and the burned-in stamp are built from one stamp model ([`stamp.ts`](./src/camera/stamp.ts)), so they always show the same content.

Working: live preview, shutter, self-timer (off/3s/10s), flash (off/on/auto), front/back switch, zoom presets (ultra-wide when the device has one, 1x, 2x), grid, tap to focus, Share Photo mode, Preview, Storage, Settings, and Template.

Not built yet (they show "Coming soon"): custom notes, Edit Area, Video, and Reports.

## Fonts and Icons

The design's fonts are bundled from Google Fonts in [`src/assets/fonts`](./src/assets/fonts): Outfit, Geist, Geist Mono, and Material Symbols Outlined (outlined and filled). File names match each font's PostScript name, so the same `fontFamily` works on Android and iOS. Font names are defined in [`src/theme/typography.ts`](./src/theme/typography.ts).

Icons are rendered with the [`Icon`](./src/components/Icon.tsx) component. To add an icon, add its codepoint from the official Material Symbols codepoints file to `GLYPHS`.

After adding or removing a font file, relink the fonts on both platforms:

```sh
npx react-native-asset
```

## Android Release Build

Release builds are signed with the upload key `android/app/proofpin-upload.keystore` (ignored by git). Its alias and passwords are read from `~/.gradle/gradle.properties`:

```properties
PROOFPIN_UPLOAD_STORE_FILE=proofpin-upload.keystore
PROOFPIN_UPLOAD_KEY_ALIAS=proofpin-upload
PROOFPIN_UPLOAD_STORE_PASSWORD=...
PROOFPIN_UPLOAD_KEY_PASSWORD=...
```

Without these properties, release builds fall back to the debug key. Back up the keystore and its passwords somewhere safe: Play Store updates must be signed with the same key.

```sh
cd android
./gradlew app:assembleRelease   # APK: app/build/outputs/apk/release/app-release.apk
./gradlew app:bundleRelease     # AAB for Google Play: app/build/outputs/bundle/release/app-release.aab
```

## Patched Dependencies

[`patch-package`](https://github.com/ds300/patch-package) applies the patches in [`patches/`](./patches) automatically on `npm install` (via the `postinstall` script).

- `react-native-safe-area-context@5.5.2`:
  - Android: removes a legacy-architecture call to `uiManager.uiImplementation`, which no longer exists in React Native 0.89.
  - iOS: imports `RCTUIManagerObserverCoordinator.h` as `<React/…>`, because React Native 0.89 ships React as a prebuilt framework.

`android/build.gradle` also sets `kspVersion = "2.3.15"`. AsyncStorage's built-in KSP version lookup doesn't cover Kotlin 2.3, and without this override the Android build fails.

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
