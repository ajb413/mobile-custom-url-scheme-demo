# Custom URL Scheme Demo for Mobile Apps

## Overview

Two React Native apps that communicate via deep links through a server-hosted redirect page. App A opens a browser overlay pointing to the server page, which counts down and redirects to App B via custom URL scheme. App B receives data and deep links back to App A.

Flow: **App A -> Server Page -> App B -> App A**

## Technologies

- React Native 0.84 (New Architecture)
- `react-native-inappbrowser-reborn` — SFSafariViewController (iOS) / Chrome Custom Tabs (Android)
- `react-native-dotenv` — build-time environment variables via `.env`
- Custom URL schemes (`appa://`, `appb://`)

## Environment Variables

Create `AppA/.env` with your server URL:

```
SERVER_URL=https://yourdomain.com/redirect
```

This is read at build time via `react-native-dotenv` and baked into the JS bundle. The `.env` file is not committed.

## Server Page

Host `server/redirect.html` at the URL defined in `SERVER_URL`. It can be served from any HTTPS-capable host (e.g. a VPS with Caddy/Nginx, Vercel, Cloudflare Pages). The page reads two query parameters from the URL:

- `cexAppRedirect` — the link URL to redirect to (e.g. `appb://open?message=hello`)
- `returnToApp` — the URL the target app should use to navigate back (e.g. `appa://return`)

Both parameters are required. The page will show an error if either is missing.

## Prerequisites

- Node.js (v18+)
- Xcode (with iOS simulators or a provisioned device)
- JDK 17
- Android SDK (platform-tools, build-tools, platforms;android-35)
- CocoaPods

## iOS Build

1. Install dependencies:
   ```
   cd AppA && npm install && cd ios && pod install && cd ../..
   cd AppB && npm install && cd ios && pod install && cd ../..
   ```

2. Open in Xcode:
   ```
   open AppA/ios/AppA.xcworkspace
   ```

3. Select your device, then **Product > Scheme > Edit Scheme** and set Build Configuration to **Release**.

4. **Product > Build** (Cmd+B), then **Product > Run** (Cmd+R).

5. Repeat for App B (`AppB/ios/AppB.xcworkspace`).

## Android Build

Ensure the following environment variables are set in your shell profile (e.g. `~/.zshrc`):

```
export JAVA_HOME="/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
```

1. Install dependencies (if not done above):
   ```
   cd AppA && npm install && cd ..
   cd AppB && npm install && cd ..
   ```

2. Ensure `local.properties` exists in each `android/` directory:
   ```
   echo "sdk.dir=$HOME/Library/Android/sdk" > AppA/android/local.properties
   echo "sdk.dir=$HOME/Library/Android/sdk" > AppB/android/local.properties
   ```

3. Build release APKs:
   ```
   cd AppA/android && ./gradlew assembleRelease && cd ../..
   cd AppB/android && ./gradlew assembleRelease && cd ../..
   ```

4. Connect device via USB with USB debugging enabled, then install:
   ```
   adb install -r AppA/android/app/build/outputs/apk/release/app-release.apk
   adb install -r AppB/android/app/build/outputs/apk/release/app-release.apk
   ```
