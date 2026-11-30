# Solo Leveling Widgets

An Android React Native companion app for the Next.js + Capacitor project in
the repository root. It displays a separate home-screen widget for each
selected daily quest. Each widget shows that quest's streak, today's
completion status, and rest days. Tapping a widget opens the corresponding
quest in the main app.

## Build and run

Use Node.js 22.13 or later in the 22.x series, JDK 21, Android SDK Platforms 36
and 37, Android Build Tools 37, and NDK 27.1.12297006. Set JAVA_HOME and
ANDROID_HOME for Windows terminal builds, or configure the toolchain in
Android Studio.

From the repository root, build the updated main app first.

```powershell
npm ci
npm run android:sync
Push-Location android
.\gradlew.bat assembleDebug
Pop-Location
```

Build the companion from the same workspace. Its standalone variant bundles
JavaScript and uses the standard Android debug signing key.

```powershell
Set-Location widget-app
npm ci
Set-Location android
.\gradlew.bat assembleStandalone
```

Install the main APK first from
`android/app/build/outputs/apk/debug/app-debug.apk`. Then install
`widget-app/android/app/build/outputs/apk/standalone/app-standalone.apk`.
Both APKs must have the same signing certificate for Android to grant access
to the quest provider. Debug signing is for local testing. For production,
configure the same app signing certificate for both releases.

Open Solo Leveling once and choose a language. Open Solo Leveling Widgets,
choose a daily quest and tap **Add widget**. Confirm the launcher prompt and
repeat for a second quest. You can also add **Daily Quest** from the launcher
widget picker and select a quest there. On a supported launcher, long-press an
existing widget and open its configuration to select a different quest.

## How updates work

The main app observes committed IndexedDB changes and publishes a versioned
summary of active daily quests to an Android content provider. Only apps
with the same signing certificate can read it. The widget app saves
each quest selection by its Android widget ID. A protected local broadcast
refreshes the widgets after a change. Launcher updates refresh the local date
status in the background, with timing controlled by Android.

For a device smoke test, add two different quests, complete one in the main
app, and verify only that quest shows as done. Tap each widget to verify the
correct quest opens. Archive one of the quests and verify its widget
indicates that the quest is unavailable.
