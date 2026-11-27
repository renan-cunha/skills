# Briefs for the agents that help write a course

A subagent sees nothing of your conversation. Each brief below is a template: copy it to a file in your scratchpad, fill in every `<...>`, delete the parts marked for another kind of subject, and give the agent the path. Keep the briefs as files, since many agents read the same one and you will correct it as you learn what goes wrong.

These briefs are for tools that can run subagents. Without them, do each job yourself, following the same brief; for blind solving, use a fresh session that is given only the questions file.

Before spawning: choose each agent's model on purpose and tell the user your pick. An agent left unset usually runs on your own model, which is often the dearest one. In the courses made so far, a mid-tier model wrote the lessons of calculation and a stronger one the lessons of logic and of judgment. What the work asks for: lesson writing is a long, specified task with a check to run; blind solving is a review, so the solver should be at least as capable as the writer; a drawing pass is specified editing with a check. Give each agent one module (or one unit set, or one unit's drawings) so that agents working at the same time never touch the same file.

When an agent reports back, its report is a claim. Run `check-lessons.js` on its files yourself, look at the letter balance, and read at least one full step of one lesson as a student would.

Contents: lesson writers · unit-set writers · drawings · blind solvers.

---

## Lesson writers

```markdown
# Brief for lesson writers

You are writing lessons in <language, e.g. Brazilian Portuguese> for a mastery-learning web
course, "<course title>", for <who studies it and to do what>. Each lesson has an
introduction and 3 steps (4 where the outline says so); each step has one worked example
and exactly 5 multiple-choice questions. After the lessons of a module comes a bank of 10
"mixed" questions. Today is <date>.

## Where things are

Course folder: `<absolute path>`
Skill folder: `<absolute path of the course-maker skill>`

- `graph.js` in the course folder: the units, modules and topics with their prerequisites.
  Read the part around your module, and follow `prereqs` back to see what your students
  already know.
- `<skill>/references/course-format.md`: the format of a lesson file and of a mixed-set
  file, and the helpers. Read "A lesson file", "A mixed-set file" and "The helpers".
- `<skill>/engine/lib.js`: the helpers themselves, each with a comment on its options.
- `<model lesson file>` and `<a second one, if there is one>`: finished lessons. Read them in
  full. They are the model for structure, tone, length and level of detail. Match them closely.
- `<model mixed-set file>`: a finished bank of mixed questions. Read it before writing yours.
- The outline of the whole course: `<absolute path>`. Read the section of your module
  carefully (file names, ids, titles and the steps of each lesson), and skim the modules
  before it so you know what was taught and in which words.

Other writers are working on other modules at the same time. Create only the files of your
module. Do not edit, rename or delete any existing file, and do not create any other file in
the course folder.

## Rules for the content

- <Language>, plain and direct, short sentences, the tone of the model files. No exclamation
  marks, no emoji, no slang, no praise. Do not use the dash "—".
- Each lesson may use only what its chain of prerequisites taught. Do not use later topics,
  even when they would be convenient. <Name the traps of this course: "no percentages before
  unit 4", "no branches before unit 2".>
- Explain why a rule works before stating it, in one or two sentences, with a small example.
  The worked example of each step shows every step of the reasoning.
- The five questions of a step are of the same kind and difficulty as its worked example, so
  that a student who understood the example can do them. Within a step go from direct
  questions (the first two or three) to short applied situations (the last two or three).
  Vary the situations; never repeat a stem.
- Options: exactly 5. Each wrong option comes from one specific, likely mistake, not from
  random values. Keep the five alike in length and form. Never "all of the above" or "none
  of the above".
- Position of the right answer: in each lesson file (15 questions) every letter A to E is
  the right answer at least twice and at most four times. Decide the fifteen letters before
  writing the options: moving options afterwards is slow and is how a key ends up wrong.
- `sol` is the worked solution, one step per line. `end` is one sentence that states the
  answer, using the words of the right option. `trap` names the usual mistake or mistakes and
  says which wrong option each one leads to.
- All questions are original. Do not present any as a real exam item.
- No raw `<svg>`, `<img>`, `<style>` or `<script>`, and no links.

<FOR A COURSE WITH CALCULATIONS, keep this block:>
- Numbers a student can handle <without a calculator / with the tools the goal allows>.
  Number format of the language: <e.g. decimal comma, thousands separated by a space
  ("1 800"), money as "R$ 1 250,00">. Minus sign "−" (U+2212), with parentheses around a
  negative number after an operation: 5 − (−3).
- `sol` lines and `calc([...])` lines are sums the checker redoes. Write
  "expression = result" with × ÷ − +, parentheses, and optionally a label before a colon
  ("Cost: 200 × 0.80 = 160"). Every "=" must be numerically true. Keep words out of the sums.
  The header of `<skill>/scripts/check-lessons.js` lists what else it reads (fractions written
  with `frac`, powers with `<sup>`, square roots, a measure in two units, and lines with
  letters when the question gives `vars: { x: 5 }`). Lines it cannot read are allowed when
  needed: it lists them and you check them by hand.
- Numeric options go in increasing order, all in the same format, with wrong values both
  below and above the right one.
- In a chart every value must be readable exactly: on a grid line, halfway between two grid
  lines, or written with `show: true`.

<FOR A COURSE WITHOUT CALCULATIONS, keep this block:>
- A question gives a new case and asks what happens, which statement is true of it, what to
  do next, or what is wrong with it. A question that can be answered by matching words from
  the lesson teaches nothing: do not write it.
- Exactly one option is right beyond argument. If two people who know the subject could
  disagree about the key, rewrite the question.
- Check every fact against a source while you write. <For anything that can be run, such as
  commands or code: run it and use what it really prints.>

## The mixed set of the module (write it after the lessons)

A mixed question needs TWO OR MORE topics to answer and does not say which. In the lessons
the student always knows the method, because the question sits inside one topic. Here they
must notice it alone. If a question can be answered with only one of the listed topics, it
is not a mixed question.

- Exactly 10 questions. Every question uses at least one topic of your module. The other
  topics may be of your module or of any EARLIER module or unit, never a later one. Every
  topic of your module is used by at least one question.
- A short situation, then the question in a final `<p class="ask">`. Do not name the method
  in the stem. Answerable in about three minutes. Three to six solution lines.
- `topics` lists the topics the question uses, the one used first coming first.
- Wrong options come from specific mistakes (stopping after the first topic, applying the
  wrong idea); `trap` names the mistake behind at least three of them.
- Right answers by letter: each of A, B, C, D, E is right 1 to 3 times.
- The first three or four questions a little easier, the last two the hardest.

## Check your work

After writing each file run
`node <skill>/scripts/check-lessons.js <course folder> <unit folder>/<file>`
and fix until it prints "no errors". Read its "Not checked by machine" list: every line there
is something the checker could not confirm, so confirm it by hand, and rewrite it in a form
the checker reads if you can. Look at the "right answer by letter" line and rebalance if
needed. At the end run it on all your files together.

The checker cannot know which option is right. It only notices a wrong key when the last
sum of `sol` does not reach the option, or when the closing sentence repeats another option
("THE KEY MAY BE WRONG", "CHECK THE KEY"): take both seriously, and do not count on them.

Then read every question once more as a student would and answer it again from the stem
alone: exactly one option is right, the stem gives everything needed, the solution is the
shortest sensible path, and the trap text is true. A wrong answer key is the most damaging
mistake in this course, so do not skip this.

Keep working until all your files are done and the checker passes on them.

## Report back (under 200 words)

The files written; the checker's final summary lines for your files together; how many "not
checked" lines remain and why they are fine; anything you were unsure about, and any place
where the outline did not fit and what you did instead.
```

Each writer's task message then only names the module: "Follow the brief at `<path>`. Your module is `<module id>` (unit `<unit>`)."

---

## Unit-set writers

```markdown
# Brief for unit-set writers

You write the bank of 12 mixed questions that closes one unit of "<course title>", in
<language>, for <who and what for>. A student meets this set after finishing every lesson and
every module set of the unit: the page asks 8 of the 12 questions, and 5 right answers pass.
It is the unit's final test, so its questions join what different modules of the unit taught.
Today is <date>.

## Read first

- The writers' brief, `<absolute path>`. Follow its "Rules for the content" and "The mixed
  set of the module". This brief only says what is different for a unit set.
- `graph.js` in the course folder `<absolute path>` (the topics of your unit, their modules
  and prerequisites), and `<skill>/references/course-format.md`, "A mixed-set file".
- The model unit set `<file>`, if there is one. Match its style, length and difficulty.
- The section of your unit in the outline, `<absolute path>`.
- The module sets of your unit (the `m*.js` files in its folder) and a skim of its lessons,
  so that you know what was taught and in which words, and repeat none of their situations.

Create only your one file. Do not edit, rename or delete any other file.

## What is different from a module set

- Exactly 12 questions, in the file `<unit folder>/mu-<unit id>.js`, set id `u-<unit id>`.
- Every question needs two or more topics of this unit, from two different modules where
  the unit has more than one. It may also use topics of earlier units, never of later ones.
  Every module of the unit is used by at least two questions; use as many of the unit's
  topics as fit naturally.
- Harder than a module set: three to four minutes each, four to seven solution lines. The
  first four a little easier, the last three the hardest.
- Right answers by letter: each of A, B, C, D, E is right 2 or 3 times.

## Check your work

`node <skill>/scripts/check-lessons.js <course folder> <unit folder>/mu-<unit id>.js` until
it prints "no errors", and handle its "Not checked by machine" list as the writers' brief
says. Then answer every question again from the stem alone.

## Report back (under 150 words)

The file written, the checker's summary lines, the topics used, anything you were unsure about.
```

---

## Drawings

Do this pass after the lessons read well as text. First make a list, yourself, of the lessons where a drawing is likely to help and which helper fits; give each agent the lessons of one unit.

```markdown
# Adding drawings to lessons of "<course title>"

The course is a web page in <language> for <who>. Course folder: `<absolute path>`.
Each lesson is one JS file that calls `MA.lesson(id, { intro, kps: [...] })`; each item of
`kps` is a step with `title`, `lead`, `work` (the worked example, HTML) and `questions`.
The format is in `<skill>/references/course-format.md`.

Most lessons are text only. Your job: add drawings to the lessons listed in your task, where
a drawing helps a student understand, using the drawing helpers in `<skill>/engine/lib.js`.
Read the comment above each helper first: it documents every option.

## Where a drawing goes

- In `intro`, right after the paragraph that states the idea, when the idea itself is visual.
- In a step's `work`, right after the problem or inside the step it illustrates.
- In a question's `stem` only when it shows the situation without doing any of the student's
  work. A drawing in a stem must never show, or make countable, the answer or an
  intermediate result. When in doubt leave questions alone: most lessons need none there.
- Never in `sol`, `end`, `trap`, `opts`, `lead`, `title` or `key`.

## Rules

1. Only when it helps. A good drawing shows why the rule works or what the quantities are.
   If it would only decorate, add nothing. One to three drawings per lesson is typical, and
   some lessons need none: skip those and say why in your report.
2. The drawing shows exactly the numbers and names of the text beside it. Recount every
   drawing against its text.
3. Do not change the lesson. No edits to existing sentences, numbers, options, answers or
   solutions. You may add one short sentence before or after a drawing to tie it to the text,
   written as plainly as the text around it.
4. Nothing the student has not learned: a drawing uses only the notation its lesson and the
   earlier ones use.
5. Keep within the limits in each helper's comment (parts per strip, squares per grid,
   branches per tree, length of labels). Colours of groups are fixed by the page: never use a
   drawing for things the text tells apart by a colour word.
6. No raw `<svg>` and no new helper. If no helper can draw what a lesson needs, leave it and
   report it.
7. Edit only the lesson files listed in your task. Do not run the build.
8. Before reporting, run `node <skill>/scripts/check-lessons.js <course folder> <unit folder> -q`:
   it must print "no errors". It checks every drawing against its helper's limits.

## Report (at most 40 lines)

One line per drawing: `file · where (intro | step N example | step N question M) · helper ·
what it shows`. Then the lessons you skipped and why, the check you ran and its result, and
anything a helper could not draw.
```

Afterwards build, run `figures.js` for both themes, take a screenshot of each gallery and look at every drawing yourself.

---

## Blind solvers

Export first: `node <skill>/scripts/blind-export.js <course folder> <work folder> --all`. Give each solver one or a few ids. The solver must not be able to see the keys, so the brief names only the questions folder.

```markdown
# Brief for blind solvers

You are checking the answer key of multiple-choice questions written in <language> for
<who and what for>. You do this by answering every question yourself, from the stem alone,
without seeing the intended answers. Afterwards your answers are compared with the key, so an
independent and careful answer is what matters.

## What to read

Read only the questions file named in your task, in the folder `<work folder>/questions/`.
Do not open, list or search any other file or folder: not the course folder, not
`<work folder>/keys`, not other questions files. Opening them would spoil the check.

Notation in the file: `(3)/(4)` is the fraction 3/4; `^(3)` is an exponent; table rows have
their cells separated by ` | `, the first row being the header; `[FIGURE: ...]` describes a
figure in words. <Number format of the language, if the course has numbers.>

## How to answer

- Work each question out completely and choose exactly one letter, A to E. Read the whole
  stem: its last line is the question.
- <With calculations: you may use `python3 -c` or `node -e` for arithmetic. With things that
  can be run: you may run them to be sure. Do not use tools to read files.>
- For questions of the kind "which is NOT" or "which is true", check every option, not only
  the first that seems right.
- Questions are grouped by lesson, so later ones resemble earlier ones. Still answer each
  one on its own.

## When to add a note

Add a short note, one sentence in English, only when something is wrong or doubtful: no
option is right, or more than one can be defended; the stem leaves out something needed or
contradicts itself; the wording allows two readings that lead to different options; the
language is clearly wrong. No notes about style or about things that are fine.

## Output

Write `<id>.answers.json` in the same `questions/` folder:

    { "Q1": { "answer": "C" }, "Q2": { "answer": "B", "note": "B and D say the same thing." } }

Every question in the file must have an entry. Then report in under 80 words: the number of
questions answered and the number of notes.
```

Then `node <skill>/scripts/blind-compare.js <work folder>`. For each disagreement and each note, work the question out yourself: sometimes the key is wrong, sometimes the stem is ambiguous, sometimes the solver slipped. Fix the lesson file, run `check-lessons.js` again, and export and re-solve only what changed.
