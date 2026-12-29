# Persian vocabulary trainer (course 38126, HUJI)

A study site for the vocabulary of "Elementary Modern Standard Persian – Part 1".
Live at https://jonathan-samuelson.github.io/persian-vocab/ . The owner talks in Hebrew; answer in Hebrew.

## How it fits together

| Part | Where | Notes |
|---|---|---|
| Site (static) | `docs/` | Served by GitHub Pages from branch `main`, folder `/docs`. A push to `main` goes live in about a minute. |
| Grammar page | `docs/grammar.html` | Second page of the site: all 22 course units (explanations, examples, pitfalls, hidden-answer practice), verb-stem table, practice exam, checklist. HTML + CSS in one file, script in `js/grammar_page.js`, edited by hand, no build step. It shows **one view at a time**: a home screen of cards (`#home`), or one unit/reference/exam view chosen by the address (`VIEWS` in `grammar_page.js` maps views to section ids; any `#id` inside a section opens its view). Each unit starts with a hand-written "בקצרה" box (`div.tldr#tldr-<view>`); everything after it is the full explanation, folded until the reader opens it (choice kept in localStorage `fa-gfull`; units marked read in `fa-gread`). A new section must be added to `VIEWS` and get a card in `#home`, or it is never shown (the "מתוך 22" counters follow `VIEWS`; the unit count in the page's lead, description, footer and in `app.js` is plain text). New checklist lines go at the **end** of `C`: ticks are stored by position. Linked from the app's top nav (`shell()` in `app.js`) and the login screen; its own top bar links back to `./#practice` and `./#vocab`. Never paste song lyrics into it. |
| Booklet page | `docs/booklet.html` | Third page: the printable booklet (every word grouped by source, Persian, pointed Hebrew + Latin transliteration, meaning, verb stems). Rendered in the browser from `js/vocab.js`, so it updates itself; the reader prints it from the browser (A4, page numbers in `@page` margin boxes, contents entries are links). Options: which source groups, which transliteration. Linked from the app nav, `grammar.html` and its own top bar. |
| Grammar practice | `docs/js/grammar_q.js` | Question bank for the "דקדוק לפי נושא" tab of the practice view (`#practice/grammar`, code in `app.js` under "grammar practice"): 26 topics (units 1–22, ezafe, verb conjugation, sentence translation, and `quiz2`, mixed subjunctive / imperative / dates), answers hidden until "פתרתי · הצג תשובה". **Edited by hand.** Started as a copy of the grammar page's questions plus about 90 more; the two are not linked, so a fix in one does not reach the other. In an answer, ` / ` separates alternatives and `( )` marks optional words; the typed-answer check relies on both. Do not add solutions to assignments that are still open, nor vocabulary the teacher did not translate for them. Question `id`s must stay stable: the learner's self-marks are stored per id in localStorage (`fa-gmarks-<user>`), not in Supabase. |
| Vocabulary data | `docs/js/vocab.js` | **Generated** – never edit by hand. |
| Vocabulary source | `tools/build_vocab.py` | All words, sources and categories live here as Python data. |
| Progress | The reader's own browser (`localStorage`: `fa-local-progress`, `fa-gmarks-<name>`, `fa-setup-<name>` …) | Since 2026-12-28 the site has **no server and no sign-in** (`LOCAL: true` in `js/config.js`): the owner is the only user and does not need one. |
| Word cards (Anki style) | `docs/js/srs.js`, `rate()` and `duePanel()` in `app.js` | Four ratings: 1 לא ידעתי, 2 ידעתי במעורפל, 3 ידעתי, 4 ידעתי בקלות (order and keys as in Anki; space = 3). `srs.js` holds the scheduling rules (classic Anki SM-2 with Anki's default settings, day starts at 04:00) as pure functions, also loadable in Node for tests. Each word's schedule is the field `s` of its entry in `fa-local-progress`; words that are due appear in "חזרות להיום" on the practice screen. Ratings 3–4 set status ✓, 1–2 set "בלמידה". Multiple choice and typing change the status but never the schedule. |
| Word parts | `tools/word_parts.py` | What each compound word is made of, with the meaning of every part and a literal sense (لاک‌پشت = shell + back). Written by hand for this site, **not from the course**; only well-established breakdowns, unclear origins are left out. `build_vocab.py` adds them as `parts` / `lit`; `partsHtml()` in `app.js` shows them on the word cards, only after the card is flipped. When adding a compound word to the vocabulary, add its parts too. |
| Old database (unused) | Supabase project `zxtrjykeonpnbpklcpns` | Its address stopped resolving between 2026-12-22 and 2026-12-25 (paused or deleted). Schema: `supabase/schema.sql`. The account code (sign-in, admin, demo mode) is still in `app.js`/`api.js`, switched off by `LOCAL`. |
| Owner guide (Hebrew) | `SETUP.md` | Setup, admin, lockout, emergency unlock. |

Frontend files: `index.html` (layout + CSS tokens), `js/app.js` (UI), `js/api.js` (local storage backend; also the unused Supabase RPC and demo backends), `js/match.js` (lenient answer checking), `js/srs.js` (card scheduling), `js/config.js` (`LOCAL` switch; the old URL + publishable key). `grammar.html` and `booklet.html` keep their scripts in `js/grammar_page.js` and `js/booklet_page.js`.

## Security

- Every page has a Content-Security-Policy `<meta>`: scripts only from the site itself, **no inline scripts or `onclick=` attributes** (put code in a `.js` file), and `connect-src` allows only the site itself. If accounts ever come back, add the Supabase address to `connect-src` in `index.html`, or the app cannot reach the server.
- User data (names, server messages) goes into HTML only through `esc()` in `app.js`. `grammar_q.js` and `vocab.js` are trusted, hand-written or generated content.
- The app refuses to run inside a frame (clickjacking guard at the top of `boot()` in `app.js`).
- Server-side limits live in `supabase/schema.sql`: lockout after 10 wrong PINs, at most 10 sessions and 3000 progress rows per user, progress ids must start with `w:` or `v:`, names are letters only. A change there takes effect only after the owner runs the file in the Supabase SQL Editor.
- The class code `farsi2026` in `SETUP.md`/`schema.sql` is public; the live code must be a different one, set in the admin screen.

## Updating the vocabulary

1. Edit `tools/build_vocab.py`: add a source code to `SRC`, then rows with `w(category, 'SRC1 SRC2', [(fa, translit, hebrew), ...])` for words and `v(type, 'SRC', [(fa, translit, hebrew, present_stem), ...])` for verbs.
2. Regenerate: `python -I tools/build_vocab.py <some-temp-dir> docs/js/vocab.js` (also writes `vocab.json` and `persian_vocab.csv` into the temp dir).
3. **Item IDs must stay stable** – progress is stored per ID. Word ID = `w:` + Persian + `|` + transliteration (+`|cl` for numeratives); verb ID = `v:` + Persian infinitive. Changing the Persian or transliteration of an existing item silently resets everyone's progress on it. Change Hebrew meanings and sources freely.
4. Source codes: `L…` = official word lists (counted as "in the lists"), `P…`/`S`/`F` = presentations, class material, announcements, `H…` = assignments, `Q…` = quizzes/exams and quiz preparation. `LX` = the teacher's list for the final exam. `QN` = practice sheets a classmate shared (made with an AI tool): check them before using, take the exercises only, and never publish the files or photos. Never name the classmate on the site or in the repo. The first letter decides the filter group and chip colour in `app.js`.
5. Words the teacher did not translate are marked `own` (shown as "תרגום שלי").
6. Every item also gets `heb`, a pointed Hebrew transliteration generated from the Latin one by `tools/hebrew_translit.py` (conventions in its docstring). Fix a wrong one with `HEB_OVERRIDE` in `build_vocab.py`, not by hand in `vocab.js`.

## Printable booklet

The site's `docs/booklet.html` is the web version (no page numbers in its contents). For a PDF whose contents list page numbers: `python -I tools/build_print.py <chrome.exe> <out.pdf> [work_dir]` builds an A4 PDF of every word grouped by source (2 columns, contents with page numbers, rows never split across pages). Use Chrome: headless Edge produces nothing on this machine. Never commit the PDF (the repo is public); `*.pdf` is git-ignored.

## Course material

- Moodle: https://moodle.huji.ac.il/2026-27/course/view.php?id=3737 (the owner is signed in through Chrome).
- Local copies of the course files the site is built from: `~/Downloads/persian_course/` (`index.txt` maps numbers to file names; `update-2026-12/` holds units 16–19, `update-2026-12-28/` units 20–22 and assignments 16–20, `classmate-sheets/` a classmate's typed practice sheets).
- To check for new material: list every activity on the course page, compare activity IDs with those already covered (see `SRC` in `tools/build_vocab.py`), and compare file names, revision numbers and byte sizes of old files. Teacher files are `mod_resource` / `mod_assign/introattachment`; `assignsubmission_file` is the owner's own work – skip it.
- Also read the Announcements forum and look at images inside presentations: words can hide in both.

## Testing

- Local test: copy `docs/` somewhere and serve it with `python -m http.server`; it behaves like the live site. To test the old accounts code (demo mode), set `LOCAL` to false, blank out the two values in `config.js`, serve with `python -m http.server`. Everything is stored in the browser; class code `demo`; first registered user is admin.
- Never register test users on the live site with Hebrew names from a Windows shell (the console mangles them); use the browser, and delete test users afterwards in the Supabase SQL Editor.

## Rules

- Never type a user's PIN or any password into the live site; let the owner do it.
- Only the publishable key belongs in the repo. Never read, copy or use the `service_role`/secret key.
- `schema.sql` is safe to re-run (keeps data). SQL-only helpers: `select public.make_admin('full name');` and `select public.unlock_user('full name');`.
- Changes go on a branch; merge to `main` (which deploys) only with the owner's OK.
- Don't publish course content anywhere else without asking: the repo is public and contains the teacher's word lists.
