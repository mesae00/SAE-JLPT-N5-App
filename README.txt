JLPT N5 — 35 DAY GUIDED COURSE
================================

WHAT THIS IS
------------
An installable Progressive Web App (PWA) for Android Chrome and other modern browsers.
It is NOT a signed Android APK. The ZIP contains the app's static website files.

COURSE CONTENT
--------------
- 35 sequential days, preserving the 79-block curriculum and the 35-day mapping.
- 1,000 vocabulary study entries: 793 unique written forms from the source curriculum +
  207 supplementary beginner entries. Some entries are inflected forms or phrases.
- 110 kanji: 79 from the source curriculum + 31 beginner extensions.
- N5 grammar reference: 81 community-listed points when the online OpenJLPT dataset loads;
  offline fallback includes 35 core grammar patterns.
- 35 short reading drills and 35 short listening dialogues.
- Text-to-speech audio using the device's Japanese voice when available. There are no
  pre-recorded native-speaker audio files.
- Five daily study checks and a 5-question revision gate. A score of 4/5 unlocks the next day.
- A 20-question final mini mock unlocks after all 35 days are passed.
- Progress and custom meanings are stored on the device. Export a progress backup from About.

IMPORTANT JLPT NOTE
------------------
The JLPT does not publish one fixed official N5 kanji or vocabulary checklist. The 110 kanji
and 1,000 vocabulary entries are practical study targets, not an official exam list.
The OpenJLPT dataset is a community reference, not an official JLPT source.

FIRST USE / OFFLINE
-------------------
Open the app online once so the grammar, kanji and dictionary reference files can load and be
cached. After that, the static app and cached reference data should work offline on the same
browser/device. If the external reference cannot load, the app still has the local course,
local glossary and 35-pattern grammar fallback.

INSTALL ON ANDROID
------------------
A PWA must be served from HTTPS to be installable. Opening index.html directly from a ZIP or
from a local file manager does not install it as an app.

Phone-friendly GitHub Pages route:
1. Extract this ZIP on your phone.
2. In a browser, sign in to GitHub and create a new repository.
3. Upload the CONTENTS of this folder (index.html, app.js, course.json, styles.css,
   manifest.webmanifest, sw.js, icons) to the repository root.
4. In the repository, open Settings > Pages.
5. Select Deploy from a branch, choose the main branch and /(root), then Save.
6. After GitHub Pages publishes the site, open its HTTPS address in Chrome on Android.
7. Open Chrome's menu and choose Install app or Add to Home screen.

You can use another HTTPS static host instead. Keep all app files in the same folder.

PROGRESS / DATA
---------------
Progress is stored in browser local storage on this device. It is not synced between devices.
Use About > Export progress to save a JSON backup. Clearing Chrome site data can remove local
progress and custom meanings.

SOURCES & ATTRIBUTION
---------------------
- User-provided JLPT N5 79-day curriculum and 35-day bootcamp mapping.
- User-provided JLPT N5 self-study book, syllabus checklist and roadmap.
- User-provided kana workbook, Minna no Nihongo references, Genki workbook and Kanji N5-N4
  challenge reference. Textbook pages are not reproduced in this app.
- OpenJLPT community dataset: https://github.com/evanclan/OpenJLPT (CC BY-SA 4.0).
- EDRDG JMdict / KANJIDIC acknowledgement and licence: https://www.edrdg.org/edrdg/licence.html
- Official JLPT overview: https://www.jlpt.jp/e/about/levelsummary.html
- Official JLPT test sections: https://www.jlpt.jp/e/guideline/testsections.html

GENKI BOOK FOR JAPANESE LEARNER.pdf was included as a supplementary reference in the earlier source review,
and genki workbook.pdf is present as a supplementary exercise reference. The original PDFs remain in your
Library; they are not bundled into this ZIP.
