# MyBudget

MyBudget is a personal expense manager for Android and iOS. It keeps a monthly budget, category balances, transactions, and recurring expenses on the phone, and can optionally back that data up to Firebase.

The first launch creates this budget:

| | |
|---|---:|
| Total monthly budget | ₹1,00,000 |
| Rent | ₹23,000 |
| Home | ₹5,000 |
| LIC | ₹2,858 |
| Health Insurance | ₹2,083 |
| Mutual Fund | ₹35,000 |
| For Me | ₹20,000 |
| Allocated | ₹87,941 |
| Unallocated | ₹12,059 |

For Me starts with two editable expenses: Market ₹1,000 and Burgers ₹60. The unallocated amount is shown on its own and is not split across categories.

Rent, LIC, and Health Insurance are also saved as monthly recurring templates. They are not posted until you tap **Generate due expenses**.

## Requirements

- Node.js 20 or newer
- npm
- The Expo Go app from the App Store or Google Play for phone testing
- Android Studio for a local Android build
- Xcode on a Mac for a local iOS simulator build
- An Expo account for EAS cloud builds
- An Apple Developer account for installing an iOS build on a physical iPhone

## Project setup

```bash
cd MyBudget_React_native_APP
npm install
cp .env.example .env
```

Cloud backup is optional. Leave `.env` empty to use the app fully offline. Fill it in only after you create the Firebase project described below. Restart Expo after changing `.env`, because those values are read when the dev server starts.

Check the project:

```bash
npm run typecheck
npm run verify
```

## Run with Expo Go

This is the fastest way to use MyBudget on a phone.

```bash
npx expo start
```

Install Expo Go on the phone, make sure the phone and computer are on the same Wi-Fi network, then scan the QR code. Android can scan from the Expo Go app. iPhone can scan with the Camera app.

If Expo Go says the project uses an unsupported SDK, update Expo Go from the store. This project uses Expo SDK 58.

## Run on Android

With an Android emulator running, or a phone connected with USB debugging:

```bash
npm run android
```

## Run on iOS

On a Mac, with Xcode installed:

```bash
npm run ios
```

## Themes

Manage includes two appearances:

- Premium Minimal: warm paper background, sage green, rounded cards
- Modern Dark: charcoal green background, dark cards, muted green accents

The choice is saved on the phone and included in a cloud backup.

## Monthly budgets

Spending is calculated from each expense date. A new month starts at zero spent. Older transactions stay in their own months. Nothing is deleted when the month changes.

The total in Manage is the default budget. **Customize this month's budget** on Reports saves a snapshot for the month you are viewing. Other months keep the default until you customize them too.

## Recurring expenses

Open Manage, then Recurring expenses. Templates can be weekly, monthly, or yearly, with an optional end date and an active switch.

**Generate due expenses** posts one transaction for each period that has arrived. Generating again does not create a second transaction for the same schedule and period. Already posted expenses remain if you later delete the template.

## Firebase configuration

The mobile app uses the Firebase client SDK only. Do not put a Firebase Admin service account in this project.

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Add a Web app. Expo reads the web config.
3. Open Authentication and enable Email/Password.
4. Create a Cloud Firestore database.
5. Copy the web config into `.env`:

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
```

6. Publish `firestore.rules`. In the Firestore Rules tab, paste the contents of `firestore.rules`, or deploy them:

```bash
npx firebase-tools deploy --only firestore:rules
```

The rules allow a signed-in person to read and write only `users/{their-uid}/backups/{backupId}`.

Restart Expo after editing `.env`. In the app, open Manage, create an account or sign in, then use **Back up now**. **Restore from cloud** asks before replacing data on the phone, and the warning is stronger when this phone has newer changes than the backup.

Backup and restore need a network connection. If you are offline, the app keeps working from local storage and shows an error for the cloud action.

## Create an Android APK

The preview profile builds an APK you can install directly.

```bash
npx eas-cli login
npx eas-cli build -p android --profile preview
```

When the build finishes, EAS gives you a download link for the APK. Open that link on the Android phone and install it. You may need to allow installation from the browser.

## Create an Android App Bundle for Google Play

The production profile builds an AAB.

```bash
npx eas-cli build -p android --profile production
```

Download the `.aab` from the EAS build page and upload it in Google Play Console. Play requires a signing key. The first time you build, EAS can create and store that key. Confirm the prompt so later updates use the same key.

You can also submit from the CLI after the build:

```bash
npx eas-cli submit -p android --profile production
```

## Create an iOS build with EAS

```bash
npx eas-cli login
npx eas-cli build -p ios --profile production
```

EAS asks you to sign in with an Apple Developer account the first time. A production build can be installed through TestFlight or the App Store. To share an internal iPhone build without the store, run:

```bash
npx eas-cli build -p ios --profile preview
```

Register the device when EAS prompts you. iOS installs from a developer account; Expo Go does not require that account and is the simpler way to try the app.

## Local Android build without EAS

This needs the Android SDK.

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

The debug APK is written to:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

A release APK from Gradle also needs a signing config in `android/app/build.gradle`. EAS is the simpler path for a signed release.

## Local iOS build without EAS

On a Mac:

```bash
npx expo prebuild --platform ios
open ios/*.xcworkspace
```

In Xcode, select your team, then run the MyBudget scheme on a simulator or a connected iPhone.

## Project layout

```text
app/                  Expo Router screens
src/components/       Shared UI
src/screens/          Screen content
src/navigation/       Tabs and route helpers
src/services/         Storage, Firebase, and mutations
src/context/          Budget and theme state
src/types/            Domain types
src/utils/            Currency, dates, calculations, validation
src/constants/        Seed budget and theme tokens
```

Every change is written to AsyncStorage. Dashboard, category, and report totals are derived from the saved transactions and the budget for the selected month, so edits show up immediately.
