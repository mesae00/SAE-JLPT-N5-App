# SAE JLPT N5 App

An offline-first, installable study app for **JLPT N5**: a guided 35-day course with Hinglish (Hindi + English) explanations for Indian learners. No account, no server, no tracking.

## Why this exists
Most N5 resources assume English-only learners and need a constant connection. This app teaches in Hinglish, tracks progress on the device and works fully offline after the first visit.

## Features
- 35 sequential days; the next day unlocks after passing the day's exam (80%)
- 843 vocabulary entries (English + Hinglish), 110 course kanji, kana charts, 59 grammar points
- Unfinished timed tests are saved: close the app and the same questions, order and your answers come back (timer pauses while you are away)
- 4,188 practice questions, timed exams, JLPT-format mock tests, flashcards (spaced repetition), mistake notebook
- Offline dictionary, dialogues, particle lab, JSON backup/restore, speech practice with the device's own voice
- Installable PWA: animated launch screen, smooth transitions, confetti on 80%+ results, subtle haptics, dark mode; animations switch off for reduced-motion users

## Design decisions
- **No backend, by design:** progress lives in `localStorage` with JSON export/import, so it is private, free to host and works offline.
- **Content separated from code:** the whole course is one validated `course.json`; the app reads it and renders every screen from it.
- **Offline-first:** a service worker caches the app shell and course data after the first visit.
- **Installable:** the manifest meets Chrome's install criteria (name, 192 px and 512 px icons, `start_url`, standalone display).

## Quality checks
`npm test` runs 30+ automated checks: course data integrity (843 words, 110 kanji, 4,188 questions with valid answers and unique IDs), JavaScript syntax, service-worker file list, manifest and a smoke test that boots the app and renders the home screen.

## Verified against official sources
- Mock-test timings (Vocabulary 20 min, Grammar + Reading 40 min, Listening 30 min) match the official JLPT site; N5 has two scoring sections (0-120 and 0-60, total 180)
- N5 pass marks (80/180 overall, 38 and 19 per section) could not be re-checked while jlpt.jp was under maintenance; confirm on the official site

## Privacy and security
- No accounts, cookies, analytics or third-party scripts. The app only talks to its own host; progress stays in `localStorage` on the device and backups are files you export yourself.
- The only third-party content is the optional YouTube listening playlist. It loads **only after you tap "Load video player"** (privacy-enhanced `youtube-nocookie.com`).
- A strict Content-Security-Policy limits scripts, connections and frames to the app itself; there are no inline scripts or event handlers. External links use `noopener noreferrer`, the referrer policy is `no-referrer`, and the page refuses to run inside a frame (clickjacking guard). Backup import validates the file's structure before applying it.
- Limits: static hosting cannot set HTTP security headers, and the host (GitHub Pages) sees visitors' IP addresses in normal server logs. The app cannot hide that; use a VPN if you need IP privacy. See `SECURITY.md`.

## Run locally
```
npm start     # http://localhost:8080
npm test
```

## Structure
`index.html` · `styles.css` · `polish.css` (animations, splash) · `course.json` (all course data) · `app-01-core.js … app-10-splash.js` (loaded in order) · `sw.js` (offline cache) · `ui-*.woff` (bundled fonts) · `tests/`

## Known limitations
- Practice percentages are not official JLPT scaled scores
- Hinglish glosses (843 entries) are not fully proofread; please open an issue for any mistake
- Code is formatted into readable blocks (long HTML template strings stay on one line); plain scripts with shared global scope, ES modules are the next refactor
- No listening audio; speaking practice uses the device's text-to-speech and microphone

## Roadmap
- [x] Split the single script into ordered files
- [x] Format the code into readable blocks
- [ ] Move to ES modules
- [ ] Proofread all Hinglish glosses
- [ ] N4 course

## 日本語の概要
インドの日本語学習者向けに作った、JLPT N5対策の35日間オフライン学習アプリです。ヒンディー語と英語（ヒングリッシュ）で解説し、一度開けばオフラインでも使えます。アカウント不要で、学習の進み具合は端末内にだけ保存されます。

## License and credits
Code: MIT (see `LICENSE`). Course content in `course.json` is original practice material; please ask before reusing it. Kanji stroke-order links: KanjiVG (CC BY-SA 3.0). Kanji data reference: KANJIDIC2 (EDRDG). See `LICENSES.txt`.
