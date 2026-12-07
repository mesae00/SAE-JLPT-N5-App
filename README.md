# SAE JLPT N5 App

An offline-first, installable study app (PWA) for Japanese JLPT N5 — a guided 35-day course with Hinglish explanations for Indian learners.

## Features
- 35 sequential study days; next day unlocks after passing the day's exam (80%)
- 843 vocabulary entries (English + Hinglish), 110 course kanji, kana charts, 59 grammar points
- Timed exams, JLPT-format mock tests, flashcards (spaced repetition), mistake notebook
- Offline dictionary, dialogues, particle lab, JSON backup/restore
- Smooth page transitions, animated progress bars, quiz feedback animations and a confetti burst on results of 80%+ (all disabled automatically for reduced-motion users)
- Works offline after the first visit (service worker); no account, no server, no tracking

## Tech
Vanilla JavaScript, HTML, CSS · Service worker + Web App Manifest · `localStorage` for progress · static hosting (GitHub Pages)

## Structure
`index.html` · `styles.css` · `polish.css` (animations) · `course.json` (all course data) · `app-01-core.js … app-09-effects.js` (loaded in order), `ui-*.woff` (bundled fonts) · `sw.js` (offline cache) · `tests/`

## Run locally
```
npm start          # serves http://localhost:8080
npm test           # data + file integrity checks
```

## How it was built
Designed, curated and tested by the repository owner with AI assistance (Claude) for code generation. All practice questions and examples are original; no textbook pages or JLPT past papers are included (see `LICENSES.txt`).

## Verified against official sources
- N5 section timings in the mock tests (Vocabulary 20 min, Grammar + Reading 40 min, Listening 30 min) match the official JLPT site; N5 has two scoring sections (0-120 and 0-60, total 180)
- The N5 pass marks (80/180 overall, 38 and 19 per section) could not be re-checked while jlpt.jp was under maintenance — confirm on the official site before relying on them

## Known limitations
- Practice percentages are **not** official JLPT scaled scores
- Hinglish glosses are not fully proofread (843 entries; only pattern fixes applied); please open an issue for any mistake
- Code is split into 8 plain scripts in `app-*.js` files (shared global scope, no bundler); lines are still dense
- No listening audio; speaking uses the device's text-to-speech and microphone only

## Roadmap
- [x] Split the single `app.js` into 8 files in `app-*.js` files
- [ ] Format the code (Prettier) and convert to ES modules
- [ ] Proofread Hinglish glosses
- [ ] N4 course

## Credits
Kanji stroke-order links: KanjiVG (CC BY-SA 3.0). Kanji data reference: KANJIDIC2 (EDRDG). See `LICENSES.txt`.
