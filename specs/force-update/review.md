# Review: Force update

Spec: ./spec.md · Plan: ./plan.md

## Acceptance criteria
| AC | Evidence | State |
|----|----------|-------|
| AC-1, AC-4, AC-7 | tests "app update: below the minimum is required…" | logic tested; see the Android test below |
| AC-2 | the screen replaces the navigator in `_layout.tsx`; seen in the preview, also from a surah link | see the Android test below |
| AC-3 | only the two store domains are accepted (test); both store pages opened with the right app | see the Android test below |
| AC-5 | test "a broken file … blocks nobody"; 5 s timeout, startup does not wait for the check | see the Android test below |
| AC-6 | `use-app-update.ts` checks on return to the foreground | see the Android test below |
| AC-8 | preview: Arabic and German dark, English light | seen in the browser |
| AC-9 | providers and `AlarmRinging` stay mounted in `_layout.tsx` | see the Android test below |
| AC-10 | no saved data is touched | see the Android test below |
| AC-11 | `check()` returns early on web; the preview shows no screen | seen in the browser |
| AC-12 | test for "available"; preview: card shows, Later hides it after a reload | seen in the browser |

## What changed
- New: `public/app-version.json`, `lib/app-version.ts`, `hooks/use-app-update.ts`, `components/update-required.tsx`, `components/update-card.tsx`
- Changed: `_layout.tsx`, home screen, `links.ts`, texts in 3 languages, README, tests
- `expo-application` is now a direct dependency (it was already in the app through `expo-notifications`)
- Version raised from 1.0.0 to 1.2.0 in `app.json`, Android and iOS, because 1.1.0 is live in both stores

## Tested on Android (2026-12-29)
Android 16 emulator, against the live file on the website, with `Quran-0.9.0-force-update-test.apk` and `Quran-1.2.0-test.apk`:
- AC-1, AC-2, AC-3: 0.9.0 shows the screen; back, swipe and tap do not get past it; Update opens the Google Play app (its page needs a signed-in account, so only the link was checked).
- AC-5, AC-6: in airplane mode 0.9.0 works; back online, the screen appears on the next return to the app.
- AC-9: the daily alarm rang over the update screen and stopped from its button. The adhan notification was not tested.
- AC-10: after updating to 1.2.0 the screen is gone; language, bookmark, last-read position and streak are kept.
- AC-4: 1.2.0 shows neither the screen nor the card.

## How to test manually
Needs `app-version.json` live on the website first (commit and push).
1. `Quran-0.9.0-force-update-test.apk`: online, the update screen covers the app and Update opens Google Play. In airplane mode, close and reopen: the app works.
2. On the update screen press Android back and reopen the app: the screen is still there.
3. `Quran-1.2.0-test.apk`: no update screen and no card.
4. Set a daily alarm, open 0.9.0 online, and check the alarm still rings and stops.

Both are signed with the debug key, so a version from Google Play must be uninstalled first, which deletes its saved data.

## Known limitations
- 1.1.0 and older cannot be forced to update.
- iOS was not built or run, and no real phone was used.
- The build numbers (`versionCode`, `CFBundleVersion`) are still 1. They must be higher than the ones used for 1.1.0 before the store upload.
