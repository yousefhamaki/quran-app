# Spec: Force update

- **Status:** Approved 2026-12-29 (Q1 to Q3 use the suggested answers)
- **Owner:** Yousef
- **Date:** 2026-12-29

## ملخص بالعربي
لما تنزل نسخة مهمة من التطبيق، تقدر توقف النسخ القديمة وتطلب من المستخدم يحدّث.
التطبيق بيقرأ أقل نسخة مسموح بيها من الموقع. لو النسخة اللي عنده أقدم، بتظهر شاشة كاملة فيها زرار "تحديث" بيفتح الستور، ومبتتقفلش.
الأندرويد والآيفون كل واحد له رقم لوحده، وتغيير الرقم مش محتاج نسخة جديدة من التطبيق.
لو النت مقطوع أو الموقع واقع، التطبيق يفتح عادي ومحدش يتمنع بالغلط.
الأذان والتنبيهات تفضل شغالة حتى لو شاشة التحديث ظاهرة.
الميزة بتشتغل بس في النسخ اللي فيها الكود ده، فلازم تنزل في أول نسخة على الستور.

## Goal
Let the owner stop old versions of the mobile app from being used when a release must reach everyone (a serious bug, a
content correction, a changed data source). Today an old install keeps running forever. The owner should be able to do
this without shipping a new build and without a backend, and a mistake or an outage must never lock people out of the Quran.

## Users & roles
| Role | What they can do in this feature |
|------|----------------------------------|
| App user | Sees the update screen when their version is too old, and opens the store from it |
| Owner | Sets the minimum allowed version for Android and for iOS, each on its own |

The app has no accounts; the check sends nothing about the user.

## User stories
- As the owner, I want to set a minimum version per platform, so that everyone moves to a version I trust.
- As a user on an old version, I want a clear message and one button, so that I can update without searching the store.
- As a user with no internet, I want the app to open normally, so that I can keep reading.

## Acceptance criteria
- **AC-1:** Given an installed version lower than the minimum for its platform, when the app opens online, then a full-screen "update required" screen covers the app.
- **AC-2:** Given that screen, when the user swipes or taps outside, then it stays; the only action is Update. Android back may leave the app, but never reveals it: the screen is there again on return.
- **AC-3:** Given that screen, when the user taps Update, then the app's page opens in Google Play (Android) or the App Store (iOS).
- **AC-4:** Given an installed version equal to or higher than the minimum, when the app opens, then nothing is shown.
- **AC-5:** Given the first check fails (no internet, server error, slow answer, invalid content), when the app opens, then it works normally and startup is not delayed.
- **AC-6:** Given the owner changes the minimum version, when an installed app next opens or returns to the foreground, then it follows the new value without a new build.
- **AC-7:** Android and iOS minimums are independent; changing one does not affect the other.
- **AC-8:** The screen is shown in the app's language (Arabic, English, German), in the right direction, in light and dark.
- **AC-9:** Given the update screen is showing, when the adhan, a reminder or the daily alarm is due, then it still works, and a ringing alarm can still be stopped.
- **AC-10:** Given the user updated, when they open the new version, then the screen is gone and their saved data is still there.
- **AC-11:** The web app and the web preview never show the screen.
- **AC-12:** Given a newer version that is not required, when the app opens online, then the home screen shows a small "new version available" card with Update and Later. Later hides it until the next new version.

## Edge cases
- Versions are compared as numbers: `1.10.0` is newer than `1.9.0`, and `1.0` equals `1.0.0`.
- A missing or malformed minimum blocks nobody.
- The minimum is lowered after a mistake: blocked users are released at the next successful check.
- The minimum is raised before the new version is live in the store: users would be stuck, so the owner raises it only after the release is live. This goes in the owner instructions.
- The store app is missing or cannot open: fall back to the store's web page.
- Versions released before this feature cannot be blocked.

## Out of scope
- Downloading or installing the update inside the app.
- Over-the-air updates (EAS Update).
- An admin screen for changing the minimum version.
- Forcing an update of the web app.

## Decisions
- The minimum version is read from the website (Vercel), not Firebase: no new SDK, no device identifiers, no new account.
- Q1: both a forced screen and an optional message (AC-12).
- Q2: an old version is not blocked offline.
> Changed 2026-12-29: the owner gave both store links. App Store ID is 6850169012.
- Q3: the store links live in the same file on the website. A platform without a valid link is never blocked, because the Update button would lead nowhere.
- 1.1.0 is already live in both stores without this feature, so the first version that can be forced to update is 1.2.0.
- The address stays `quran-app-a.vercel.app` unless the owner moves to their own domain before the first release.
