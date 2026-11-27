# The settled defaults

These came out of building the first courses with a real student in mind, one correction at a time. They are built into the engine, so a new course gets them without doing anything. They are listed so that you do not undo them, do not ask about them, and know the reason when a new case comes up. If the user asks for something that goes against one of them, do what they ask: their word wins, and in their own copy of the skill this file should then be updated.

## The page

- **Plain and readable, like Math Academy.** One narrow column on a white page, thin grey borders, one blue for actions, green and red only for right and wrong. An earlier, more "designed" editorial look was rejected. Do not add decoration, gradients, cards with shadows, illustrations or animations.
- **A typeface made for long reading.** Source Sans 3, large body text (19 px), generous line spacing. Digits and letters must be easy to tell apart. Monospace appears only in code blocks.
- **Light and dark themes**, following the device.
- **Four tabs: Home, Units, Graph, Log.** Home is the student's desk: the study streak and today's tasks. Units lists the units, and a unit opens the maps of its modules. Graph is the whole course. Log shows what was done each day and the wrong answers, and lets the person who shared the course see a student's progress.
- **A 25-minute study timer** in the corner of every screen, tasks included, for the student to measure a sitting. While it runs it shows no counting, only a clock; the time appears when the mouse is over it.
- **A task opens alone**, without the tabs, and there is always a way back to the task list. The first version had no way back from a lesson and the student was stuck in it.
- **No end-of-lesson score summary.** A lesson ends with a short "done" screen and the next step, not a report card.
- **No "how it works" boilerplate** on the first screen, and no standing notes such as "no calculator". The page explains a thing where the student meets it: the placement test, a quiz and a mixed set each start with a short list of their own rules.
- **No test tools in the page**: no toggle to move the date forward, skip a lesson or reveal answers. Reviews and quizzes appear on their real dates. Testing is done outside the page, with `walk.sh` and `check-rules.js`.
- **Works on a phone** (Android, at about 360 px wide) as well as on a computer, from the same link.
- **Works offline** from the single HTML file.
- **Progress follows the student** from one device to another where the page is published with a place to save it (see `publishing.md`). Everywhere else it stays in the browser.

## The graph and the maps

- **The whole-course graph is drawn bottom-up**: the first topics at the bottom, later topics above them, so progress climbs.
- **Three states in the legend: available, learning and learned**, told apart by more than colour, so that learning and learned are never confused. Topics still locked are drawn plain and are not in the legend. There is no "review today" state on the graph.
- **Curved lines** between topics, not straight segments with corners.
- **No explanatory paragraph** above the graph beyond the short hint the page already has.
- **Module maps** (in the Units tab) are small diagrams of three columns, arrows going down. A topic can be tapped to see its details.

## Study rules

- **Mastery before moving on**: a lesson step is passed with two right answers in a row; a topic opens only when its prerequisites are learned.
- **Spaced reviews** on growing intervals, with credit flowing to the simpler topics a review exercises.
- **Timed quizzes** on learned topics, and **mixed problems** per module and per unit that use two or more topics without saying which.
- **A placement test**, the only task a new student is offered on the Home tab, that settles several topics with each answer so a student who knows part of the course skips it. It gives XP, can be paused and carried on another day, and what it marks is taken as known, as Math Academy does: no reviews of it, and no mixed problems for a module it marked whole.
- **Courses that follow one another share one page**, with a selector on the Home tab to choose the course, each keeping its own progress and log (`build-many.js`).
- **Up to four lessons offered at a time, from different units** when more than one unit is open, so the student can vary.
- **XP and a study streak**: about 1 XP per minute of focused work, a goal of 25 XP a day, a calendar of the last weeks on the Home tab.

The numbers behind these are in `engine-rules.md`.

## The lessons

- **Three or four steps per lesson.** Each step: a title, one worked example that shows every step of the reasoning, then five questions of the same kind and difficulty as the example.
- **Multiple choice with five options**, each wrong option coming from a specific, likely mistake. After answering, the student sees the solution, a closing sentence that states the answer, and the usual mistake.
- **Explain why a rule works before stating it**, briefly, with a small example.
- **Plain, direct language**: short sentences, no exclamation marks, no emoji, no praise, no slang, no dash "—". The tone of a good textbook, not of an app.
- **Drawings only where they help understanding**: a picture that shows why a rule works or what the quantities are. Never decoration, never a picture that gives away the answer. Most questions have none.
- **Original questions.** Nothing is presented as a real past-exam item.
- **Wrong answer keys are the worst mistake.** Every course gets all four checking layers in SKILL.md.

## Working with the user on a course

- **Recommend first, then build.** For a choice with real trade-offs (the scope of a course, a new kind of screen), give a recommendation and the reason in a few lines before doing it.
- **Show one lesson before writing many.**
- **Say what was checked and what was not.** When you delegate, say which model and effort you picked.
- **What you write down states the current state only.** What changed along the way goes in the chat.
- **Do not commit or push** unless asked.
