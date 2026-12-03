SAE JLPT N5 APP
Version 4.0.0 | Updated 28 November 2026

WHAT THIS IS
A mobile-first, installable Progressive Web App (PWA) for guided Japanese N5 study. It is not an APK and it does not require a server-side account. It runs from a static HTTPS host such as GitHub Pages.

COURSE DATA
- 35 sequential study days.
- 793 preserved original vocabulary entries + 50 approved supplementary entries = exactly 843 entries.
- English meaning, Hinglish meaning field, reading, romaji, part of speech, topic and example fields are included in the bundled vocabulary database.
- 110 kanji study entries with meaning, on/kun readings, examples and stroke counts. JLPT does not publish one fixed official kanji list; treat this as a practical course set, not an official list.
- Hiragana and katakana foundation, voiced sounds, combinations, small っ and long vowels.
- 35-day course outline follows the user's final curriculum, not the old 79-to-35 mapping.

LEARNING FEATURES
- Sequential unlocking: Day 1 opens after the kana check. Day N opens as soon as the Day N-1 exam is passed with 80% or more (there is no waiting for a date). Below 80% the same day repeats until you pass.
- PDF Mock Center (answer sheets for your PDFs) and 10 JLPT-format tests (Intermediate, Hard, Advanced) in Tools.
- 5 special tests (Days 7, 14, 21, 28, 35; pass 85%), kanji mode with furigana, a dialogue for every day.
- 11 hard real-life dialogues (Tools > Conversation) and a harder challenge example in every day.
- Every day ends with a timed exam (60 or 90 minutes, 42 to 75 questions) covering all days so far, with hard questions mixed in.
- Cumulative mastery tests include at least one question from every day covered so far, plus extra randomized questions. The app's 80% gate is a learning rule, not an official JLPT score.
- Offline dictionary, local Sensei Helper, flashcards (Again/Hard/Good/Easy), mistake notebook, particle lab, conversation scenarios, listening tracker, daily planner, JSON backup/restore and progress report.
- Speaking recorder and playback depend on browser microphone support. There is no automatic speech recognition or pronunciation grading.
- Device text-to-speech depends on an installed Japanese voice. It is not bundled native audio.
- The linked YouTube playlist requires internet. Individual video metadata is not assigned to days because it was not independently verified.
- Mock practice uses original questions and JLPT N5 section timings: Vocabulary 20 min; Grammar + Reading 40 min; Listening 30 min. It is not an official JLPT paper and its raw practice percentage is not an official scaled score.

OFFICIAL JLPT REFERENCE
The official JLPT N5 pass standard is 80/180 overall, with minimums of 38/120 for Language Knowledge (Vocabulary/Grammar) + Reading and 19/60 for Listening. JLPT uses scaled scores; do not convert the app's raw practice percentage into an official score.
Official test timing and scoring references:
https://www.jlpt.jp/e/guideline/testsections.html
https://www.jlpt.jp/e/guideline/results.html

OFFLINE BEHAVIOUR
After the app has loaded once online and the service worker has cached its files, lessons, dictionary, kanji, tests, progress and backup features are available offline. The YouTube playlist, external stroke-order reference and browser voice availability require their respective services/device features.

IMPORTANT
- Do not remove course.json, app.js, styles.css, manifest.webmanifest or sw.js from the app root.
- Do not open index.html directly from a file manager. Use GitHub Pages or another HTTPS static host so the service worker and installation work.
- Progress is stored locally in the browser on this device. Export JSON backups regularly. Clearing browser site data can erase local progress.
- Do not upload copyrighted textbook PDFs to a public repository. This app uses original practice examples and summaries; consult LICENSES.txt for references.

STRUCTURAL VALIDATION

DAILY STUDY LOAD
All 843 vocabulary entries are assigned across the 35-day course: 6-27 new entries per day, grouped by theme. All 110 kanji are assigned across the course: 3 per day, with 4 on five spaced checkpoint days. Every grammar focus includes five kana-first example sentences. Daily readings contain at least six short sentences and use vocabulary assigned by that day; spaces are inserted to help beginners see word boundaries.
This is an intensive schedule. Some learners will need more than 90 minutes per day and additional review days. The schedule is not a promise of a JLPT pass in 35 calendar days.
