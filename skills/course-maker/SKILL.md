---
name: course-maker
description: Make a full self-study course on any subject as a web page that works like Math Academy - a map of topics with prerequisites, lessons made of worked examples and multiple-choice practice, spaced reviews, timed quizzes, mixed problems, a placement test, XP and a study streak, a graph of the whole course, drawings where they help, progress saved between phone and computer, and an offline copy. The skill holds the page's engine, the build and check tools, the writing method and the user's settled preferences, so a new course only needs its content. Use it whenever the user wants to create a course, a unit, a module or a lesson, turn a subject, a book, an exam syllabus or their notes into something to study from, add lessons or drawings to a course made this way, change how such a course's page looks or behaves, or rebuild or republish one - even if they only say "teach me X properly", "make lessons for X" or "I want to learn X the Math Academy way".
---

# Course maker

This skill turns a subject into a course the user studies in the browser. It was extracted from real courses made this way (the first had 114 topics, in Portuguese, for Brazil's ENEM exam), and every rule here was a decision made, or a mistake met, while building them.

It works in any coding agent that reads skills and can run `node` and a shell, such as Claude Code or OpenAI's Codex. Two things depend on the tool and are marked where they appear: running several writers at once (subagents), and where the page is published.

A course is two things kept apart:

- **The engine**, in this skill's `engine/` folder: the page, the study rules, the graph, the drawing helpers, saving between devices. One copy serves every course. A course never copies it.
- **The content**, in the course's own folder: `graph.js` (settings, units, modules, topics and their links) and one file per lesson and per set of mixed problems.

`scripts/build.js` joins the two into a folder to publish and one offline HTML file.

## What is already decided

The look and the behaviour of the page are settled defaults. Do not ask about them and do not redesign them unprompted: read `references/preferences.md` before the first conversation about a new course, so you know what is fixed and what is open. When the user asks for something different, do it: see "Changing the engine". In short: a plain, quiet, readable page; four tabs (Home, Units, Graph, Log) and a study timer; lessons of three or four steps, each a worked example and then practice; drawings only where they help understanding; one language per course, chosen at the start.

What is open for each course, and worth settling with the user before writing anything:

1. **The subject and its edges**: what the course covers and where it stops. A course is a base to stand on, and a smaller finished course beats a larger half-written one.
2. **The student and the goal**: who studies it and to do what (pass an exam, do a job, read a field's papers). This sets the level and the kind of question.
3. **The language of the page and of the lessons**: one of the tables in `engine/lang/` (`en`, `pt-BR`), or a new one (see `references/course-format.md`, "Languages"). A course has exactly one language.
4. **Where the course lives**: a folder named by the course's id, by default `courses/<course-id>/` in the current project. It holds content only.

If the user already answered these in their request, do not ask again.

## The method

Work in this order. Each stage ends with something the user can look at, and the early ones are cheap to change.

### 1. Learn how the subject is best taught

Before a topic list, find out how good courses order this subject, what students most often get wrong, and what the goal (the exam, the job) really asks for. Use the web for this, with sources. How the page behaves, and why, is in `references/engine-rules.md`. Tell the user what you found in a few lines, and keep the findings in a file beside the course folder if they are worth keeping.

### 2. Draw the map

Write `graph.js` in the course folder: units, their modules, the topics of each module, and for each topic its prerequisites and what it exercises. The format is in `references/course-format.md`. What makes a good map:

- **A topic is one lesson of about 10 to 15 minutes**: one idea, taught in three or four steps. If you cannot name three steps, it is too small; if you need six, it is two topics.
- **A module is 3 to 6 topics** that build on each other; **a unit is 2 to 6 modules**. The first course made this way has 7 units, 26 modules and 114 topics; a Math Academy course has 150 to 300 topics. A first version can be much smaller.
- **Prerequisites are real**: topic B lists A only if a student cannot do B's questions without A. They may cross modules and units. Too many links lock the course into one path; too few offer lessons the student is not ready for.
- **`encompasses` says which earlier topics a topic exercises**, with a weight from 0 to 1. It lets one review count for several topics, which keeps the daily review load small. Give 1 when every question of the topic uses the earlier one, 0.5 when about half do.
- **The order of the list is the order lessons are offered in.**

Run `node <skill>/scripts/check-rules.js <course folder> --partial` as soon as `graph.js` exists: it checks the map (one order for units, modules and topics, every link pointing back to an earlier topic, module maps that can be drawn) before any lesson is written. Build the page too and show the user the Units and Graph tabs: the map is the cheapest thing to fix now and the dearest later.

### 3. Write one lesson and stop

Write the first lesson of the course yourself, with full care, and its file in the format of `references/course-format.md`. Build, send the user the page, and wait for their reaction. This lesson becomes the model every writer copies: its tone, its length, the level of its questions. Everything the user corrects here is corrected once; anything they would have corrected that you find after 100 lessons is corrected 100 times.

### 4. Outline every lesson

Before the lessons are written, write one outline file (in your scratchpad) with, for every topic in course order: its file name, its id, its title and the titles of its steps, with a note in parentheses on what each step covers and which notation or words it may not use yet. The outline is what keeps lessons written at the same time by different writers from overlapping, repeating each other or using something not yet taught.

### 5. Write the lessons, module by module

One writer takes one module: its lessons, then its set of mixed problems. If your tool can run subagents, modules of different units can be written at the same time: give each writer the brief in `references/briefs.md` ("Lesson writers"), filled in for this course. A writer sees none of this conversation: the brief, the outline and the model files are all it has. Choose each writer's model on purpose (the top of `references/briefs.md` says how) and tell the user which you picked. Without subagents, write the modules yourself, one at a time, following the same brief. When every module of a unit is done, its unit set is written with the "Unit-set writers" brief.

`node <skill>/scripts/status.js <course folder>` shows which files exist. The page can be built and used at any point: topics with no lesson yet are simply left out.

### 6. Check, in four layers

A wrong answer key is the most damaging mistake a course can have: the student does the work right and is told it is wrong. No single check catches them all, so every course gets all four:

1. **`check-lessons.js`** checks the structure of every file and, in a course with calculations, redoes every line of arithmetic. Writers run it on their own files until it prints "no errors" and read its list of lines the machine could not read.
2. **The writer solves each question again from the stem alone** before reporting. It is in the brief; do not drop it.
3. **Blind solving**: `blind-export.js` writes the questions with no key, a different agent solves them without access to the course folder (brief: "Blind solvers"; without subagents, a fresh session that is given only the questions file), and `blind-compare.js` lists the disagreements. Solve each disagreement yourself to decide who is right, and fix the question or the key. In the first course this found wrong keys and ambiguous stems that had passed the first two layers.
4. **`scan-options.js`** looks for a wrong option that equals the right one written another way, which a solver who stops at the first right option never reports.

Treat every subagent's report as a claim: run the checker yourself on what it wrote and read a sample of its questions.

### 7. Add drawings where they help

After the lessons read well as text, go through them for places where a picture shows why a rule works or what the quantities are. `references/briefs.md` ("Drawings") has the rules: a drawing shows exactly the numbers of the text beside it, never gives away an answer, and is left out when it would only decorate. The helpers in `engine/lib.js` draw fractions as strips, grids, rectangles, blocks, trees of choices, number lines, charts, and sums and divisions set out as they are done by hand. A subject that needs another kind of picture gets a new helper in the engine (see "Changing the engine" below), never raw SVG inside a lesson.

Look at every drawing before calling it done: `figures.js` puts them all on one page at phone width, in both themes, and reports any that does not fit.

### 8. Build, check the page, publish

```
node <skill>/scripts/check-lessons.js <course folder> -q
node <skill>/scripts/check-rules.js <course folder>
node <skill>/scripts/build.js <course folder> <out folder>
node <skill>/scripts/check-sync.js <out folder>
sh   <skill>/scripts/walk.sh <offline html> <walk folder>
```

`<skill>` is this skill's folder. The out folder goes in your scratchpad, never inside the course folder. `build.js` also writes the offline file beside the course folder, as `<course-id>-offline.html`. `walk.sh` opens the built page in headless Chrome as six made-up students and clicks through every kind of screen; it must end with "no errors" on every line. Then publish and tell the user (see "Publishing").

### 9. Write it down

Write a short README beside the course folder (or a note, when the user keeps notes somewhere and says where): what the course covers, its size, the link to the page, where the offline copy and the files are, and how to rebuild. It states what is true now; what changed along the way goes in your message to the user, not in the file.

## The tools

All in `scripts/`, all run with `node` (or `sh` for the walk), all taking the course folder as their first argument. Each file starts with a comment that says exactly what it does.

| Tool | What it is for |
|---|---|
| `build.js <course> <out> [offline file \| none]` | Makes the folder to publish and the offline file |
| `build-many.js <out> <offline file \| none> <course> <course> [...]` | One page that holds several courses, with a selector on the Home tab (see "Several courses in one page") |
| `status.js <course>` | Which lesson and set files exist, module by module |
| `check-lessons.js <course> [unit folder \| file ...] [-q]` | Structure of every lesson and set, the arithmetic of every solution line, the limits of every drawing |
| `check-rules.js <course> [--partial]` | The map, the study rules run on simulated students, the layout of the graph. Also runs the course's own `checks.js`, if it has one. With `--partial` it checks only the map and the lessons written so far until eight lessons and one whole module with its mixed set exist, and simulates students from then on. It works on a course of any size, down to four topics |
| `check-sync.js <out>` | Saving between two devices, against a stand-in server |
| `walk.sh <offline html> <out> [case ...]` | Clicks through the real page in headless Chrome and reports script errors |
| `blind-export.js <course> <work> <ids \| --all>` | Questions without the key, for a blind solver |
| `blind-compare.js <work> [ids]` | Where the solver and the key disagree |
| `scan-options.js <course>` | A wrong option that equals the right one |
| `check-charts.js <course>` | Whether every value of every chart can be read exactly |
| `figures.js <course> <offline html> <out.html> [dark]` | Every drawing on one page at phone width |

The checks that redo arithmetic, compare numeric options and read charts have nothing to say in a course without calculations. They still pass; they simply check less. `references/course-format.md` ("Subjects other than mathematics") says what carries the weight then.

## Publishing

`build.js` leaves two things: a folder that is a complete static site, and one HTML file that works with no connection. Where they go depends on the tool you are running in, and it decides what the student gets:

- **In Claude (Claude Code, with the Artifact tool):** publish the folder as an Artifact. The student's progress follows them between phone and computer, and the person who shared the course sees each student's log.
- **Anywhere else:** put the folder on any static host, or hand over the offline file. The course works in full; progress stays in the browser that opens it, and a student shows their log by sending a code.

`references/publishing.md` has the steps for both, the page of several courses (`build-many.js`), and what to tell the user about sharing. Read it before the first publish.

Never change a published course's `id`, `storeKey` or `saveId` in `graph.js`: they are the names the student's progress is saved under, and a new name starts everyone from zero. When topics or sets are renamed, write a `migrate` function (see the format reference).

## Changing the engine

A change to `engine/` changes every course at its next build, so:

1. Run `walk.sh` on a course built before the change and keep the folder.
2. Make the change. Any text the page shows goes in every table of `engine/lang/`, never in `app.js` or `lib.js`.
3. Run `check-rules.js` and `check-sync.js`, build, run `walk.sh` again and `diff` the two folders. The walk is the same every time, so every difference is your change. Read the differences: they should be exactly what you meant.
4. Look at the result: take a screenshot of the changed screen in headless Chrome, in the light and the dark theme, at phone and computer width.

A new drawing helper needs: the function in `lib.js` under an English name, with a comment that documents every option; a spoken description built from the language table's `fig` (and that entry in every table); colours from the page's tokens so it works in both themes; a width that fits a phone's text column (328 px); and a rule in `check-lessons.js` for its limits. A change that only one course wants goes in that course's `words` or `checks.js`, not in the engine.

How the page decides what the student does next (the task list, reviews, quizzes, mixed sets, the placement test, XP and the streak) is in `references/engine-rules.md`. Read it before changing a rule, and when the user asks why the page offered something.

## Reference files

- `references/preferences.md`: the settled defaults of the page and the lessons, each with its reason. Read before proposing anything about look or behaviour.
- `references/publishing.md`: publishing as a Claude Artifact or as a static site, the offline file, a page of several courses, sharing. Read before the first publish.
- `references/course-format.md`: the course folder, `graph.js`, lesson and mixed-set files, the helpers, languages, and what changes for a subject that is not mathematics. Read before writing `graph.js` or a lesson.
- `references/briefs.md`: the briefs for lesson writers, unit-set writers, drawing passes and blind solvers. Read before spawning any of them.
- `references/engine-rules.md`: the study rules of the page, with their numbers.
- `examples/git-basics/`: a small complete course in English on a subject without calculations (2 units, 4 lessons, 4 mixed sets). Its files are the model for the format.
