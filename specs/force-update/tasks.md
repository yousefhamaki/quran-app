# Tasks: Force update

Plan: ./plan.md

- [x] **T1** — Version logic (`app-version.ts`) and `app-version.json`, with unit tests (AC-1, AC-4, AC-5, AC-7) — done: `app-version.ts`, `public/app-version.json`, 4 tests
- [x] **T2** — Download and check at startup and on foreground, skipped on web (AC-5, AC-6, AC-11) — done: `use-app-update.ts`, called in `Shell`
- [x] **T3** — Update screen in Arabic, English and German, wired into `Shell` with the alarm kept (AC-1, AC-2, AC-3, AC-8, AC-9) — done: `update-required.tsx`; replaces the navigator, also stops playback
- [x] **T4** — Optional "new version available" card on the home screen (AC-12, AC-8) — done: `update-card.tsx` on the home screen
- [x] **T5** — Owner instructions in the README: release order and raising the minimum (AC-6) — done: README section "Releasing a version and forcing an update"
- [x] **T6** — Full checks, preview of both screens, new test APK, `review.md` (all) — done: checks pass, both APKs built; phone test is still open (see review.md)
