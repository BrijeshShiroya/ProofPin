# ProofPin

Capture location-stamped photos with GPS coordinates, date, and time to provide reliable proof of work.

Built with [**React Native**](https://reactnative.dev) and bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

## Tech Stack

| Item          | Version                          |
| ------------- | -------------------------------- |
| React Native  | 0.89.0 (New Architecture, Hermes) |
| React         | 19.3.0                           |
| TypeScript    | 6.0.3                            |
| Node.js       | >= 22.11.0                       |

## Platform Configuration

### Android

| Setting                   | Value                                      |
| ------------------------- | ------------------------------------------ |
| Application ID            | `com.proofpin`                             |
| Minimum OS (`minSdkVersion`) | API 24 (Android 7.0)                    |
| Target SDK (`targetSdkVersion`) | API 37                               |
| Compile SDK (`compileSdkVersion`) | API 37                             |
| Build Tools               | 37.0.0                                     |
| NDK                       | 28.2.13676358                              |
| Kotlin                    | 2.3.21                                     |
| Gradle                    | 9.4.1                                      |
| JDK                       | 17                                         |
| ABIs                      | armeabi-v7a, arm64-v8a, x86, x86_64        |

Configured in [`android/build.gradle`](./android/build.gradle) and [`android/gradle.properties`](./android/gradle.properties).

### iOS

| Setting                   | Value                                      |
| ------------------------- | ------------------------------------------ |
| Minimum OS (Deployment Target) | iOS 15.1                              |
| Devices                   | iPhone and iPad                            |
| Swift                     | 5.0                                        |

Configured in [`ios/ProofPin.xcodeproj`](./ios/ProofPin.xcodeproj) and [`ios/Podfile`](./ios/Podfile).

## Patched Dependencies

[`patch-package`](https://github.com/ds300/patch-package) applies the patches in [`patches/`](./patches) automatically on `npm install` (via the `postinstall` script).

- `react-native-safe-area-context@5.5.2` — removes a legacy-architecture call to `uiManager.uiImplementation`, which no longer exists in React Native 0.89 and breaks the Android build.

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
