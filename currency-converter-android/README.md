# USD ⇄ COP converter (Android)

A small Android app that converts US dollars to Colombian pesos and back.
Type in either box and the other one updates.

## Exchange rate

- The rate is downloaded automatically once a day in the background, and again
  when you open the app if the saved rate is more than 6 hours old.
- The last rate is saved on the phone, so the app keeps working offline.
- "Refresh rate" fetches a new rate on demand.
- Source: [ExchangeRate-API](https://www.exchangerate-api.com) (free, no account),
  with [fawazahmed0/currency-api](https://github.com/fawazahmed0/exchange-api) as a backup.
  Both publish a mid-market rate once a day; banks and exchange houses will
  give a slightly different rate.

## Install on a phone

Every push builds an APK with GitHub Actions: open the repository's **Actions**
tab, pick the latest "Build currency converter APK" run, and download the
`usd-cop-converter-apk` artifact. Copy `app-debug.apk` to the phone, open it,
and allow installing from that source when Android asks.

APKs built on different machines are signed with different debug keys. If
Android refuses to update an existing install, uninstall the app first.

## Build it yourself

Needs JDK 17+ and the Android SDK (or just open the folder in Android Studio).

```
./gradlew testDebugUnitTest assembleDebug
```

The APK is written to `app/build/outputs/apk/debug/app-debug.apk`.
Requires Android 8.0 or newer.
