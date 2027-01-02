# AAA Lab

A-level revision app (Psychology, Maths, Economics), hosted on GitHub Pages and installable on a phone.

- `index.html` is the app; `content.json` holds the cards and exam questions.
- Edit cards in `src/*.txt` and `src/exam.json`, then run `python3 tools/build.py` to rebuild `content.json`.
- Maths questions and drills are tagged by Pearson Edexcel textbook: `book` (Y1_Pure, Y2_Pure, Y1_Stats, Y2_Stats, Y1_Mech, Y2_Mech), `chapter` and `subtopic`, all from `src/chapters.json`. The build fails if a maths question's tags aren't in that list. Drill tags are `DRILL_TAGS` at the end of `src/drills.js`. Mocks (dates, topics and exact maths chapters) are set by each student in Progress, Mocks focus.
- `src/coach.js` is the learning profile: evidence-based topic mastery (recent marks weighted most), weak skills by assessment objective from Claude's marking, the evidence grade estimate, the paper report and the extra "What to do today" items. Home, the tutor and AI marking all read it. It is worked out from saved progress, so it needs no storage of its own.
- `src/growth.js` is the new-student path: the landing page (shown to first-time visitors of the web app, and at `#about`), the three-step setup (subjects, exams, priorities), the first session (`#start`: subjects, spec topics, a quick check and a first recommendation), the weekly summary on Home, calendar reminders (an `.ics` file the student adds to their own calendar), the Free / Plus comparison (Plus is "coming soon": no price, nothing to buy) and on-device usage counts (never sent anywhere).
- `src/time.js` times revision while the student studies (`S.time`, per day, device and subject) and holds time added by hand (`S.tlog`).
- `src/friends.js` lets students compare time, cards and questions on the website. Nothing is shared until a student turns it on; `FRIENDS_ON` hides it everywhere. `firestore.rules` is a copy of the rules in Firebase: a change to it does nothing until it is pasted and published there.
- `src/check.js` is the marking check (`#check`, opened from Settings): Claude marks an essay a teacher has already marked, without being shown the teacher's mark, and the page compares the two. Only the marks are saved (`S.mcheck`), never the essay, and they stay out of the student's own grades.
- `img/shot-*.webp` are the landing page screenshots: the real app with a made-up student. Rebuild them with `python tools/screenshots.py`.
- `sw.js` makes it work offline; bump `CACHE` in it if an update doesn't show up.

No API keys live in this repo. An optional key is saved only in the browser on your own device.

## Tests

`python tests/run.py` runs the browser tests with Python 3 and Chrome or Edge, nothing else to install. Add part of a test's name to run only those. Run them before merging any change.

## Updating the Claude version

The copy of the app inside Claude is a separate artifact, so merging here does not update it. After merging:

1. Read the live artifact first (`list_files`). If its page has changes that are not in this repo, bring them here before going on.
2. Save the live file list as `sha256 path` lines and run `python tools/claude_version.py live.txt`. It builds the app, writes `claude-version/` and prints the files that changed.
3. Publish only those files to the same artifact, with `base_version` set to the live version. Do not change what the artifact declares (assets, db, sample with images, user).
4. Publishing reloads the app if it is open. Answers save themselves every few seconds, but finish or pause first.
5. Check that the live version is the new one and that the saved progress still reads.

## Licence

MIT, see [LICENSE](LICENSE). It covers the code, cards and questions written for this project. Exam board names and the sources credited in question extracts belong to their owners, and AAA Lab is not affiliated with or endorsed by any exam board.
