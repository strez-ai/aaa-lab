# AAA Lab

A-level revision app (Psychology, Maths, Economics), hosted on GitHub Pages and installable on a phone.

- `index.html` is the app; `content.json` holds the cards and exam questions.
- Edit cards in `src/*.txt` and `src/exam.json`, then run `python3 tools/build.py` to rebuild `content.json`.
- Maths questions and drills are tagged by Pearson Edexcel textbook: `book` (Y1_Pure, Y2_Pure, Y1_Stats, Y2_Stats, Y1_Mech, Y2_Mech), `chapter` and `subtopic`, all from `src/chapters.json`. The build fails if a maths question's tags aren't in that list. Drill tags are `DRILL_TAGS` at the end of `src/drills.js`. `mock` in `chapters.json` sets the My Mock Exam preset.
- `src/coach.js` is the learning profile: evidence-based topic mastery (recent marks weighted most), weak skills by assessment objective from Claude's marking, the evidence grade estimate, the paper report and the extra "What to do today" items. Home, the tutor and AI marking all read it. It is worked out from saved progress, so it needs no storage of its own.
- `sw.js` makes it work offline; bump `CACHE` in it if an update doesn't show up.

No API keys live in this repo. An optional key is saved only in the browser on your own device.
