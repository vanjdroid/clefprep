# ClefPrep

An independent revision app for the terms and signs of ABRSM (Associated Board of the Royal Schools of Music) Music Theory, Grades 1 to 5. It is not made, checked or endorsed by ABRSM.

- Version 1.0, built 3 December 2026.
- Built with Claude, an artificial intelligence (AI) model made by Anthropic.

## 1. What it does

| Part | What the learner gets |
|---|---|
| Hall (landing page) | 24 musicians in order of birth, from Hildegard of Bingen to Lili Boulanger, shown as brass medals. 20 carry a real marking from their music. Every medal names its source. |
| Revise | Five levels for each grade: 1 Meet the words, 2 Pick the meaning, 3 Find the word, 4 Say it then check, 5 Mixed challenge. Every practice question has Hint and Reveal the answer. |
| Tests | Practice papers for each grade, then Grades 1 to 5 combined. Question types follow Section 6 (Terms and Signs) and Section 7 (Music in Context). Exam conditions can be switched on or off. |
| Words | All 156 entries, searchable, each with its meaning, a memory hook, and a sound where that helps. |
| Progress | The stave (five review lines), words due today, papers taken, and a progress code to back up or move progress. |
| Method | The research behind each design choice, its limits, and every source. |

## 2. The word list

| Grade | Terms | Signs | Total |
|---|---|---|---|
| 1 | 24 | 9 | 33 |
| 2 | 25 | 8 | 33 |
| 3 | 23 | 0 | 23 |
| 4 | 27 | 11 | 38 |
| 5 | 27 | 2 | 29 |
| All | 126 | 30 | 156 |

Of the 126 terms, 114 are Italian, 6 French and 6 German. Source: the terms-and-signs chapters of ABRSM's Discovering Music Theory workbooks (2020).

| Workbook | Pages used (printed page numbers) |
|---|---|
| Grade 1 | 46 to 49 |
| Grade 2 | 40 to 42 |
| Grade 3 | 45 |
| Grade 4 | 55 (strings), 59 (ornaments), 60 to 62 (Italian terms, French terms, repeat signs) |
| Grade 5 | 71 (Italian terms), 73 (German terms), 74 (piano) |

## 3. The real exam, as the practice papers in the workbooks show it

| Grade | Section 6 | Marks | Section 7, Music in Context | Time allowed |
|---|---|---|---|---|
| 1 to 3 | Terms and Signs | 5 | 5 marks | 1½ hours |
| 4 and 5 | Terms, Signs and Instruments | 10 | 10 marks | 2 hours |

The whole paper is marked out of 75: 50 to pass, 60 for merit, 65 for distinction. Check abrsm.org before an exam, because ABRSM can change the syllabus.

## 4. Files

| File or folder | What it is |
|---|---|
| `index.html` | The finished app: one page that holds the layout, the styles and the program. Open it in a browser, or put this whole folder on any web host. |
| `fonts/` | Eight font files and their three licence texts. Keep this folder beside `index.html`. |
| `src/` | The editable source, split by job (see section 5). |
| `build.py` | Joins the files in `src/` into `index.html`. Needs Python 3 only. |
| `tests/` | Two optional automated checks (see section 6). |
| `tools/glyphs.py` | Needed only to add a new music symbol. |

## 5. Where to change things

After any edit run `python3 build.py`, then open `index.html`.

| To change | Edit |
|---|---|
| App name, strapline, the "not affiliated" line | `APP`, at the top of `src/data.js`. The browser-tab title is the `<title>` line in `src/index.tpl.html`. |
| A word, meaning, memory hook or note | `WORDS` in `src/data.js`, one line per entry |
| How long a word rests before it is asked again | `GAP_DAYS`, `GAP_TOP` and `SECURE_LINE` in `src/data.js` |
| How many words a "Meet" set holds | `SET_SIZE` in `src/data.js` |
| Phrase questions such as "allegro ma non troppo" | `PHRASES` in `src/data.js` |
| Musicians, markings, facts and source links | `HALL` in `src/data.js` |
| The real-exam table | `EXAM` in `src/data.js` |
| The evidence table and the source list | `EVIDENCE`, `APPS` and `SOURCES` in `src/data.js` |
| Colours, type and spacing | the tokens at the top of `src/styles.css` |
| Question types and the make-up of a paper | `src/quiz.js` (`buildLevel`, `buildPaper`, `makeMelody`) |
| Sound demonstrations | `DEMOS` in `src/audio.js` |
| Screens and their wording | `src/views.js` |
| Buttons and keyboard keys | `src/boot.js` |
| Saving and the review rules | `src/core.js` |
| Music symbols | `src/engrave.js` draws them; `src/glyphs.json` holds the outlines and is made by `tools/glyphs.py` |

Fields of one `WORDS` entry:

| Field | Meaning |
|---|---|
| `id` | Short unique name. Progress is saved against it, so do not rename one that is in use. |
| `g` | Grade, 1 to 5 |
| `c` | Group: `dyn` dynamics, `tempo`, `expr` expression, `art` articulation, `rep` repeats and directions, `gen` general words, `str` strings, `pno` piano, `orn` ornaments |
| `k: "sign"` | Present when the entry is a sign, not a word |
| `l` | Language: `fr` French, `de` German. Left out for Italian. |
| `t`, `alt`, `ab` | The term, its other forms, its abbreviations |
| `m` | The meaning, in the workbook's wording |
| `note`, `hook` | An extra explanation, and a memory hook |
| `hear` | Which sound demonstration to play |
| `tier`, `lv` | Speed rank and loudness rank, used by "which is fastest" and "which is loudest" |
| `syn` | Same-meaning group, used by "which term has a similar meaning" |
| `fam` | Family of near meanings. Two words of one family are never offered as right and wrong answers to the same question. |
| `sg`, `dy` | Which sign drawing or dynamic symbol to show |

## 6. Checks run on version 1.0

| Check | Result |
|---|---|
| 156 meanings against the workbook pages listed in section 2 | All match the workbook's wording. Six sign entries are shortened or reworded: staccatissimo, multi-bar rest, down-bow, up-bow, repeated-note strokes, repeat-bar sign. |
| Exam layout against the practice paper in each workbook | Section 6 and Section 7 marks confirmed for all five grades |
| `tests/stress.py`: builds 36,000 questions per run | Each has exactly one right answer and no duplicate or conflicting choices. 0 problems. |
| `tests/flow.py`: plays the app like a learner | Every screen, a round at each level, papers in both modes, backup and restore. 0 errors. |
| Screens looked at | A phone-sized window (390 pixels wide) and a desktop window (1280 pixels), in light and dark |
| Musicians' dates, markings and facts | Each entry in `HALL` carries its source link |

Not checked: a physical phone or tablet, and a screen reader.

To run the two tests: `python3 -m http.server 8765` in this folder, then in a second terminal `python3 tests/stress.py` and `python3 tests/flow.py`. They need the Python package Playwright (`pip install playwright`, then `playwright install chromium`).

## 7. Limits

| Limit | Detail |
|---|---|
| Where progress is kept | In the browser of one device. Clearing the browser's data clears it. Progress, then "Copy my progress code", backs it up or moves it to another device. |
| Not covered | Instrument facts (Grades 4 and 5) and written-out ornaments (Grade 5), which share Section 6 with the terms. Rhythm, pitch, keys, intervals and chords. |
| Hall | Medals with initials, not portraits. |
| Sounds | Simple illustrations made in the browser. Tempo and dynamic words have no fixed numbers. |
| "Say it" | Works only where the device already holds an Italian, French or German voice. |
| The name | The app names ABRSM only to say which exam it prepares for. "ABRSM" is a registered trade mark of the exam board, which has no connection with this app. To rename the app, change `APP.name` and the `<title>` line. |
| Results | No mark is promised. The research in section 8 supports the method, not a score. |

## 8. Sources

Words, meanings and exam layout
- ABRSM (2020). Discovering Music Theory: The ABRSM Grade 1, 2, 3, 4 and 5 Workbooks. Terms and signs chapters and practice exam papers.
- ABRSM. Online Music Theory: exam information. https://gb.abrsm.org/en/our-exams/online-theory/exam-information/
- MyMusicTheory. Exam boards compared (time allowed). https://mymusictheory.com/?p=29483

How people learn
- Dunlosky, Rawson, Marsh, Nathan and Willingham (2013). Improving students' learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58. https://doi.org/10.1177/1529100612453266
- Carpenter, Pan and Butler (2022). The science of effective learning with spacing and retrieval practice. Nature Reviews Psychology, 1, 496–511. https://www.nature.com/articles/s44159-022-00089-1
- Kornell (2009). Optimising learning using flashcards: spacing is more effective than cramming. Applied Cognitive Psychology, 23(9), 1297–1317. https://doi.org/10.1002/acp.1537
- Rawson and Dunlosky (2011). Optimizing schedules of retrieval practice for durable and efficient learning. Journal of Experimental Psychology: General, 140(3), 283–302. https://doi.org/10.1037/a0023956
- Kornell, Hays and Bjork (2009). Unsuccessful retrieval attempts enhance subsequent learning. Journal of Experimental Psychology: Learning, Memory, and Cognition, 35(4), 989–998. https://pubmed.ncbi.nlm.nih.gov/19586265/
- Little, Bjork, Bjork and Angello (2012). Multiple-choice tests exonerated, at least of some charges. Psychological Science, 23(11), 1337–1344. https://doi.org/10.1177/0956797612443370
- Shute (2008). Focus on formative feedback. Review of Educational Research, 78(1), 153–189. https://doi.org/10.3102/0034654307313795

Existing apps
- Settles and Meeder (2016). A trainable spaced repetition model for language learning. Proceedings of ACL, 1848–1858. https://aclanthology.org/P16-1174/
- Deng, Gluckstein and Larsen (2015). Student-directed retrieval practice is a predictor of medical licensing examination performance. Perspectives on Medical Education, 4, 308–313. https://pmc.ncbi.nlm.nih.gov/articles/PMC4673073
- ABRSM Music Theory Trainer, App Store listing. https://apps.apple.com/us/app/id1415709055

Type and music symbols (all under the SIL Open Font License 1.1; licence texts are in `fonts/`)
- Edwin, by MuseScore. https://github.com/MuseScoreFonts/Edwin
- Bravura, by Steinberg. https://github.com/steinbergmedia/bravura
- Andika, by SIL International. https://software.sil.org/andika/

The name
- United States Patent and Trademark Office record of the word mark ABRSM, owner The Associated Board of the Royal Schools of Music. https://trademarks.justia.com/owners/the-associated-board-of-the-royal-schools-of-music-limited-2112770
