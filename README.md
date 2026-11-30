# Solo Leveling

Solo Leveling runs as a Next.js web app and as an offline Android app packaged
with Capacitor. Progress is stored on the device using Dexie and IndexedDB.

## Web development

Use Node.js 22 or later and run `npm ci` from the repository root. Run
`npm run dev` for development or `npm run build` to export the static site to
`out/`.

## Build the Android APK

Install Android SDK Platform 36 and use JDK 21. The Android project is in
`android/` and the application ID is `com.sololeveling.app`.

```powershell
npm run android:sync
Set-Location android
.\gradlew.bat assembleDebug
```

The debug APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.
`npm run android:sync` rebuilds the web app and copies it into the Android
project. Android Studio can open the same `android/` project.

The installed app creates its own local profile and database. Progress from a
browser or Telegram installation stays in that installation's storage. Settings
can save a JSON copy of the local data with Android's document picker.

## Future home-screen widgets

A separate React Native companion app can provide native Android home-screen
widgets. Each widget instance can store the ID of its selected daily quest. A
read-only Android content provider in the main app can later expose quest
summaries to that companion. Both apps can use the same signing key to restrict
provider access to the companion. The main app owns the completion and streak
rules.
