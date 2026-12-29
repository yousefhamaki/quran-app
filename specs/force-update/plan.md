# Plan: Force update

Spec: ./spec.md

## Approach
A static file on the website holds the minimum and latest version for each platform. The app downloads it at startup and
when it returns to the foreground, compares it with the installed version, and shows the update screen, a small card, or nothing.

The update screen **replaces** the navigator and sheets inside `Shell` instead of being a `Modal` over them. iOS does not
reliably show a modal over another open modal, and this way nothing of the old version stays reachable. The providers
stay mounted, so prayer notifications and audio carry on, and `AlarmRinging` is still rendered.

## Data model
`public/app-version.json`, served at `https://quran-app-a.vercel.app/app-version.json`:

```json
{
  "android": { "min": "1.0.0", "latest": "1.1.0", "store": "https://play.google.com/store/apps/details?id=com.Anspire.Quran" },
  "ios": { "min": "1.0.0", "latest": "1.1.0", "store": "https://apps.apple.com/app/id6850169012" }
}
```

On the device: `quran.updateLater`, the last version the user pressed Later on.

## API contract
| Method | Path | Auth/Role | Request | Response | Errors |
|--------|------|-----------|---------|----------|--------|
| GET | /app-version.json | public | nothing about the user | the file above | any error or a wait over 5 s = no block |

Vercel serves static files with `max-age=0, must-revalidate` (checked on the live site), so a change is seen after deploy.

## UI
- Update screen: app icon, title, one sentence, Update button. If the store cannot be opened, an error line is shown and the button stays.
- Home card: "new version available", Update and Later.
- Checking, offline and error states show nothing.

## Files
- Create: `public/app-version.json` — the values the owner edits
- Create: `mobile/src/lib/app-version.ts` — pure logic: parse, compare, decide `required` / `available` / `none`; no imports
- Create: `mobile/src/hooks/use-app-update.ts` — download with timeout, check at startup and on foreground
- Create: `mobile/src/components/update-required.tsx`, `mobile/src/components/update-card.tsx`
- Change: `mobile/src/app/_layout.tsx` (Shell), `mobile/src/app/index.tsx` (card), `mobile/src/lib/links.ts`, `mobile/src/lib/i18n.ts`, `mobile/src/lib/i18n-de.ts`
- Change: `scripts/lib.test.ts`, `mobile/README.md` (owner instructions)

## Dependencies & config
`expo-application` to read the installed version. It is already inside the app through `expo-notifications`; it only becomes a
direct dependency. No env vars, no migrations, no new permissions.

## Risks
- Minimum raised before the store release is live → users stuck. README states the order, and a test fails if `min` is higher than `latest`.
- Wrong or broken file → blocks nobody; only `play.google.com` and `apps.apple.com` links are accepted.
- The website address changes → old versions stop being controllable but still open normally.
- Returning to the foreground while blocked closes the page being read → the last reading position is already saved.
- Each store release needs a higher version in `app.json`, `android/app/build.gradle` and the iOS project → in the README steps.

## Test strategy
Unit tests for comparing, parsing and deciding, and for the real file. Browser preview with a temporary override to see the
screens in 3 languages and both themes. A new APK to test on a phone; iOS cannot be built on this Mac.

## AC → implementation
| AC | Where it's implemented | How it's tested |
|----|------------------------|-----------------|
| AC-1, AC-4, AC-7 | `app-version.ts`, `_layout.tsx` | unit tests |
| AC-2 | `_layout.tsx` (screen replaces the navigator) | preview, phone |
| AC-3 | `update-required.tsx` | unit test for links, phone |
| AC-5 | `use-app-update.ts`, `app-version.ts` | unit tests, preview with the request failing |
| AC-6 | `use-app-update.ts` | phone |
| AC-8 | i18n files, both components | preview |
| AC-9 | `_layout.tsx` keeps providers and `AlarmRinging` | phone |
| AC-10 | nothing touches saved data | phone |
| AC-11 | `use-app-update.ts` skips web | preview |
| AC-12 | `update-card.tsx`, `index.tsx` | unit tests, preview |
