# The format of a course

Contents: the course folder · `graph.js` · a lesson file · a mixed-set file · the helpers · languages · subjects other than mathematics · a course's own checks.

## The course folder

```
<course-id>/
  graph.js                     settings, units, modules, topics
  checks.js                    optional: this course's own rule checks
  1-<unit id>/                 one folder per unit, numbered in course order
    1-1-<topic id>.js          lesson: module 1, topic 1 of this unit
    1-2-<topic id>.js
    m1-<module id>.js          the mixed set of module 1
    2-1-<topic id>.js
    m2-<module id>.js
    mu-<unit id>.js            the mixed set of the unit
  2-<unit id>/
    ...
```

Nothing else lives there: no engine files, no build output. The file names follow from `graph.js` (the checker rejects any other name); `node <skill>/scripts/status.js <course folder>` prints them all.

Ids are lowercase words joined by hyphens, in the course's language, unique among topics, and never changed once the course is published: progress is saved under them.

## graph.js

One assignment, `MA.course = { ... }`. Everything derived from it (numbers, file names, the mixed sets, places on the maps) is worked out by the engine's `course.js`.

```js
MA.course = {
  id: "git-basics",            // also the default name progress is saved under
  lang: "en",                  // a table in the skill's engine/lang/
  title: "Git basics",
  eyebrow: "Version control · Course",   // the small line over the title on the first screen; optional
  units: [
    { id: "snapshots", title: "Saving your work", about: "What a commit is, and how changes get into one." }
  ],
  modules: [
    { id: "commits", unit: "snapshots", title: "Commits" }
  ],
  topics: [
    { id: "what-git-tracks", module: "commits", title: "What Git keeps track of", xp: 10 },
    { id: "staging", module: "commits", title: "The staging area", short: "Staging", xp: 12,
      prereqs: ["what-git-tracks"], encompasses: { "what-git-tracks": 0.5 } }
  ]
};
```

Settings of the course:

| Field | Meaning |
|---|---|
| `id` | Required. Names the offline file and, by default, the saved progress |
| `lang` | The language table. Default `"en"` |
| `title`, `eyebrow` | Shown on the page |
| `storeKey`, `saveId` | The names progress is saved under in the browser and on the server. Leave them out in a new course (they default to `course-<id>-v1` and `<id>`). Never change them after publishing |
| `words` | Texts of the page this course says in its own words: any key of the language table's `ui`. Two are meant for it: `placementMany` (how long the placement test gets for someone who knows nearly everything, e.g. `"can reach 100"`) and `mixedFind` (why a mixed problem differs from a lesson question, e.g. adding "as in the exam") |
| `migrate(s)` | A function that brings progress saved under an earlier form of the course up to this one: renamed sets, renamed topics. Called once on a saved state whose `course` is not this `id`. Matemática Básica has one |

A unit: `id`, `title`, `about` (one sentence shown in the Units tab), and optionally `dir` (its folder; default `<n>-<id>`).

A module: `id`, `unit`, `title`. Its number is its place among the modules of its unit.

A topic:

| Field | Meaning |
|---|---|
| `id`, `module`, `title` | Required |
| `short` | A shorter title for the boxes of the maps, when the title is long (over about 22 characters) |
| `xp` | Points for the lesson, about one per minute: 10 for a lesson of three short steps, 12 for an ordinary one, 15 for a long one |
| `prereqs` | Ids of the topics that must be learned before this one is offered. May be in other modules and units. Only direct ones: if C needs B and B needs A, C lists B |
| `encompasses` | `{ id: weight }`: doing this topic also exercises those, and a review of it gives them that share of a review. 1 when every question uses the earlier topic, 0.5 when about half do. Only topics in its chain of prerequisites (a prerequisite, or a prerequisite of one, and so on) |
| `pos` | `[row, column]` on the map of its module, columns 1 to 3. Leave it out: the engine arranges the module. Give every topic of a module a `pos` only when `check-rules.js` says the automatic arrangement broke a map rule, or when you want a particular shape |

The order of `topics` is the order lessons are offered in. List them unit by unit and module by module, in the order of `units` and `modules`, and put every topic after all its prerequisites: `check-rules.js` rejects a list out of order.

Each module gets a mixed set with the module's id (10 questions written, 5 asked, 3 right to pass, 15 XP), and each unit one called `u-<unit id>` (12 written, 8 asked, 5 to pass, 24 XP).

## A lesson file

```js
(function () {
  var step = MA.step, aside = MA.aside, table = MA.table, code = MA.code, c = MA.c;
  MA.lesson("staging", {
    intro: '<p class="lead">One sentence that says what this is about.</p><p>A short explanation with one small example.</p><p>What the lesson teaches.</p>',
    kps: [                       // 3 or 4 steps
      {
        title: "What staging does",
        lead: "One or two sentences under the title.",          // optional
        key: ["what-git-tracks"],  // earlier topics this step leans on most ([] if none). Only topics in this lesson's chain of prerequisites
        work:                      // the worked example
          '<p class="problem">The problem, stated as a question would be.</p>' +
          step(1, "Title of the first step", "<p>Its reasoning.</p>") +
          step(2, "Title of the second step", "<p>Its reasoning.</p>") +
          '<p class="answer">Answer: <mark>the answer</mark></p>' +
          aside("Watch out", "The usual mistake, and why it is one."),
        questions: [               // exactly 5, of the same kind and difficulty as the example
          {
            stem: '<p>Context, when the question needs one.</p><p class="ask">The question itself.</p>',
            opts: ["…", "…", "…", "…", "…"],     // exactly 5, all different
            ans: 2,                               // index 0 to 4 of the right one
            sol: ["First line of the solution.", "Second line."],
            end: "One sentence that states the answer.",
            trap: "The usual mistake, saying which wrong option it leads to."
          }
        ]
      }
    ]
  });
})();
```

What the page does with it: the intro is shown once; each step shows its worked example, then asks its questions one at a time until two in a row are right. After an answer the student sees `sol` as a list, `end`, and `trap`. If a step is failed twice, the topics in its `key` are put up for review before the lesson comes back.

Rules the checker enforces: 3 or 4 steps; a title for each; `key` a list of earlier topics; a worked example with a `class="problem"` paragraph and a `class="answer"` paragraph; exactly 5 questions per step; each stem ending in a `<p class="ask">`; no repeated stem in a step; 5 different options; `ans` from 0 to 4; at least one `sol` line; `end` and `trap` not empty.

Rules it cannot enforce, which the briefs carry: each letter is the right answer about equally often (in a lesson of 15 questions, each letter 2 to 4 times); wrong options come from specific mistakes; questions go from direct to applied within a step; a lesson uses only what its chain of prerequisites taught.

In a course with calculations, `sol` lines and the `<li>` lines of a worked example are sums the checker redoes: write `expression = result`, optionally after a label and a colon. A question or a step may give `vars: { x: 5 }` so that lines with letters can be checked. A division that leaves something over is written with the language's word for it, `17 ÷ 5 = 3, resto 2` (`remainder` in English), and is checked as 3 × 5 + 2 = 17. The header of `check-lessons.js` lists what it can read.

## A mixed-set file

```js
(function () {
  MA.mixed("commits", {          // the module's id, or "u-<unit id>"
    questions: [                 // exactly 10 for a module, 12 for a unit
      {
        topics: ["staging", "what-git-tracks"],   // two or more topic ids, the one used first comes first
        stem: '<p>A short situation.</p><p class="ask">The question.</p>',
        opts: ["…", "…", "…", "…", "…"], ans: 3,
        sol: ["…", "…"], end: "…", trap: "…"
      }
    ]
  });
})();
```

A mixed question needs two or more topics and does not say which: in a lesson the student always knows the method, here they must notice it. If one of the listed topics is enough to answer, it is not a mixed question.

The checker enforces: the exact number of questions; two or more known topic ids each; no topic from later in the course; at least one topic of the set's own module (or unit) in every question; every topic of a module used by at least one question of its set; every module of a unit used by its unit set. Questions go from easier to harder: the page takes its first sitting spread along the bank and asks them in the written order.

## The helpers

All on `MA`, defined and documented in `engine/lib.js`. Each returns HTML. A lesson file takes the ones it uses at its top.

For any subject:

| Helper | Draws |
|---|---|
| `step(n, title, body)` | A numbered step of a worked example |
| `aside(label, text)`, `tip(label, text)` | A boxed warning (red label) or hint (blue label) |
| `table(head, rows)` | A table; the last column is set as numbers |
| `code(text)`, `c(text)` | A block of code, a command or terminal output; the same inside a sentence. Plain text in, escaped for you, so `<`, `>`, `&` and a conflict marker such as `<<<<<<< HEAD` are written as they are |
| `chain(a, [op, note], b, ...)` | Values joined by arrows, each arrow with what was done; the last value is marked |
| `tree({ heads, levels })` | A tree of choices |
| `bars`, `lines`, `pie` | Column or bar chart, line chart, pie chart |

For quantities:

| Helper | Draws |
|---|---|
| `calc([lines])` | A list of sums, one under the other |
| `frac(a, b)`, `mixedNumber(w, a, b)` | A fraction, a mixed number |
| `numberLine({ from, to, step, marks, ranges, dots, pin })` | A number line, with points, stretches, stacked dots, a support |
| `strips({ bars })` | Strips cut into equal parts: fractions, parts of a ratio, a percentage of a value |
| `grid({ cols, rows, on, groups, dots, labels })` | A grid of squares or circles: hundredths, a group of objects, outcomes |
| `rect({ w, h, wl, hl, grid })`, `block({ a, b, c, cubes })` | A rectangle or a block in proportion, optionally cut into unit squares or cubes. `rect` with `split: [20, 3]` cuts the base into two or three coloured parts (a product by parts); `wl` and `inside` then take one text per part |
| `column({ op, nums, upto, marks, result, heads })` | A sum set out in columns as it is done by hand (`+`, `-` or `x`), with the carried digits and the regrouping. It works the sum out itself; `upto` stops after that many columns, for showing one step at a time |
| `division({ a, b, upto })` | A long division in the Brazilian layout (the "chave"), with each subtraction and each digit brought down. `upto` stops after that many digits of the quotient |
| `polygon({ pts, sides, names, angles, right, extra, inside })` | Any polygon, drawn in proportion from its corners `[x, y]` (y up): triangles, trapezoids, figures in L. `sides` labels each side, `angles` each corner, `right` marks right angles, `extra` adds dashed lines (a height, a diagonal, a cut) |
| `angles({ rays, labels, right, names, vertex })` | Rays leaving one point, by their directions in degrees, with the angle between neighbours labelled: angles on a straight line, opposite angles, angles round a point |
| `parallels({ deg, at, names })` | Two parallel lines cut by a third that leans `deg` degrees; `at: { 2: "60°", 7: "x" }` labels any of the eight angles |
| `circle({ r \| d, center, part })` | A circle with its radius or diameter; `part: 0.5` or `0.25` for a half or a quarter |
| `cylinder({ r \| d, h, shape })` | A cylinder standing up; `shape: [radius, height]` sets the proportion |
| `venn({ names, in, box })` | Two or three overlapping circles with a text in each region (`a`, `b`, `ab`, `out`; with three sets also `c`, `ac`, `bc`, `abc`) |
| `euler({ names, rel, dot })` | How groups stand to each other, as ovals: `"in"`, `"cross"`, `"apart"`, and for three groups `"chain"`, `"in-apart"`, `"two-in"`. `dot` puts one named point in a region |
| `shapes({ items, labels })` | A row of small figures for a sequence: `"tri"`, `"sq"`, `"circ"`, `"pent"`, `"hex"`, `"star"`, `"diam"`, `"cross"`, arrows (`"up"`, `"ne"`, ...), `"*"` after a name for the painted one, `"?"`, `"..."`, or a short text |
| `tiles({ figs, labels })` | Small figures made of squares side by side, each a list of rows such as `"x."` (`x` painted, `o` white, `@` ball, `.` empty), for a pattern that grows or moves |

Every drawing carries a spoken description for screen readers, built from its options. The older Portuguese names (`misto`, `reta`, `barras`, `linhas`, `setores`, `tiras`, `grade`, `retangulo`, `bloco`, `arvore`) are the same functions; new courses use the English names.

Other markup the page styles: `<p class="lead">`, `<p class="problem">`, `<p class="answer">`, `<p class="ask">`, `<mark>` for the result, `<b>`, `<i>`, `<sup>`, `<sub>`, lists. Do not write raw `<svg>`, `<img>`, `<style>` or `<script>` in a lesson, and no links to the internet: the offline file must hold everything.

## Languages

A course has one language. `lang` in `graph.js` names a file in `engine/lang/`; that file holds every text the page itself shows, how numbers are written, and what a screen reader says about each drawing. The lessons are simply written in that language.

To add a language: copy `engine/lang/en.js` to `engine/lang/<code>.js`, keep every key, and translate each value. Many values are functions, because plurals and word order differ between languages: keep the arguments, rewrite the sentence. Set `code` (it becomes the page's `<html lang>`), and `number`: the decimal mark, the mark between thousands (`" "`, `","`, `"."` or `""`), the money sign, and the word in "10% of 200". Then build a course with that `lang` and run `walk.sh`: a missing key shows up as a script error or as "undefined" on a screen (search the walk's text files for it).

Write the table the way a native textbook would say it, not word for word from English. The Portuguese table says "Tarefas", "Revisão", "Problemas mistos"; choose words of that register.

## Subjects other than mathematics

The engine and the method do not care what the subject is. What changes:

- **Questions test understanding, not recall of the lesson's own sentences.** Each question gives a new case and asks what happens, which statement is true of it, what to do next, or what is wrong with it. A question answerable by matching words from the lesson teaches nothing.
- **The worked example is a worked case**: a situation, the reasoning step by step, the conclusion. `sol` lines are sentences of reasoning; the checker has no arithmetic to redo, so the writer's second solve and the blind solver carry the whole weight of the key. Never skip blind solving in such a course.
- **Wrong options are specific misconceptions**, each one what a student with one particular wrong idea would choose. Keep the five options alike in length and form, so the right one does not stand out, and never use "all of the above" or "none of the above".
- **Exactly one option is right, beyond argument.** In subjects with judgment calls (history, law, writing), ask about what a named source, rule or framework says, or give a case built so that only one option holds. If two experts could disagree about the key, rewrite the question.
- **Facts must be checked against sources** while writing: dates, definitions, what a command does. For anything that can be run (code, commands), run it.
- **Drawings**: tables, code blocks, chains of steps, trees and charts cover many subjects. A subject that needs maps, timelines, anatomy, circuits or molecules needs a new helper in the engine first (see "Changing the engine" in SKILL.md). Decide this at the outline stage, with the user, since it is the costly part.
- **Numbers**: where a course has calculations, write them in the language's format and as plain sums, and the checker will redo them as it does for mathematics.

Tools that check less in a course without calculations: the arithmetic part of `check-lessons.js`, `scan-options.js` (it reads only options with numbers) and `check-charts.js`. Everything else works as it is.

## A course's own checks

`check-rules.js` checks the rules every course shares. A course with a rule of its own (a `migrate` function, say) puts its checks in `checks.js` in its folder:

```js
module.exports = function (h) {
  const { check, assert, E, C, T, ids, study, place, unitIndex, doLesson, learnBefore } = h;
  check("what this checks, as a sentence", () => {
    const S = E.fresh();          // a new student's state
    // ... change S, call the engine, assert
  });
};
```

`E` is the engine, `C` the course, `T` its topics, `ids` their ids; the others simulate a student and are documented where they are defined in `check-rules.js`. Matemática Básica's `checks.js` is an example.
