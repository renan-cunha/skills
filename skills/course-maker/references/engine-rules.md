# How the page decides what the student does

The rules live in `engine/engine.js`, which has no screen code, so `check-rules.js` can run them on simulated students. The numbers are constants at its top. This file is for explaining the page's behaviour to the user and for knowing what a change would touch.

## The numbers

| Constant | Value | Meaning |
|---|---|---|
| `NEED` | 2 | Right answers in a row that pass a step of a lesson |
| `REVIEW_GOAL` | 3 | A review ends at 3 right (passed) or 3 wrong (failed) |
| `REVIEW_XP` | 4 | Points for a review |
| `QUIZ_EVERY` | 60 | Points earned between one quiz and the next |
| `QUIZ_XP` | 12 | Points for a quiz |
| `QUIZ_SECONDS` | 180 | Time per question in quizzes and mixed sets |
| `INTERVALS` | 1, 3, 7, 14, 30, 60, 120, 240 | Days until the next review, by level |
| `GOAL` | 25 | Points in a day that keep the streak going |
| `PLACE_NEED` | 2 | Right answers that mark a topic as known in the placement test |
| `MAX_LESSONS` | 4 | Lessons offered at one time |
| `PLACE_UNTIL` | 5 | The placement test is offered until this many lessons are done |
| `PLACE_XP` | 1 | Points for each right answer in the placement test |
| `STUDY_SECONDS` | 1500 | Length of the study timer: 25 minutes |
| `MISS_KEEP` | 300 | Wrong answers kept for the log, the newest first |

Mixed sets: a module's has 10 questions, asks 5, passes at 3, gives 15 XP; a unit's has 12, asks 8, passes at 5, gives 24 XP.

## The task list

The Home tab lists what to do today, in this order:

1. **Reviews that unblock a stopped lesson** (see "Lessons").
2. **A quiz**, when 60 points have been earned since the last one.
3. **Due reviews**, the most overdue first.
4. **Mixed sets** that are open.
5. **Lessons**: at most four.
6. **The placement test**, last, while it is still on offer.

**A new student sees the placement test alone.** While nothing is learned, no step of a lesson is passed and the test is not taken, the Home tab lists only the test, marked as the place to start (`E.offer`; `E.tasks` still returns the whole list, and the simulated students use it). A lesson can still be opened from the Units tab. From the first step passed, or once the test ends (a student starting from zero stops it or answers "I don't know"), the list is the whole one.

After three reviews in a row the order becomes lessons, mixed sets, reviews, so that reviews never crowd out new material. The first task is marked as recommended; the student may pick any.

**Which lessons are offered.** A lesson under way comes first. Then the first open lesson of each unit, in course order, then the second of each, until there are four. A topic is open when all its prerequisites are learned. So a student with several units open is offered one lesson from each and can vary between them, while a student with one unit open gets its next lessons in order.

**A due review is left off the list** when another task on it exercises that topic with a weight of 0.5 or more: doing that task will review it.

## Lessons

A lesson shows its introduction, then each step: the worked example, then questions one at a time, the least seen first, until two in a row are right. A step that runs out of questions without two in a row is failed: the lesson stops and comes back the next day, from that step. At the second failure of the same step, the topics in that step's `key` are put up for review first, and the lesson returns after them.

Finishing the last step marks the topic as learned, gives its `xp`, and sets its first review for the next day.

## Reviews

A review asks up to five questions of a learned topic, taking one from each step, the last step first, and ends at three right or three wrong.

- **Passed**: the topic rises one level and its next review moves out to that level's interval. A review done early counts for less: nothing on the day of the last one, in full once the whole interval has passed.
- **Credit flows down**: the topics this one `encompasses` get their weight of the repetition, so their own reviews move out too. This is why a student far into the course is not buried in reviews of the early topics. In a course of 114 topics a student at 30 minutes a day does 794 reviews with the links and 913 without.
- **Failed**: the topic drops a level and comes back the next day. The penalty flows up: learned topics that exercise it lose part of a level and come due sooner.
- **A topic the placement test marked as known is not reviewed.** The course takes it that the student knows it: it has no review date, is left out of quizzes, and gets no review credit or penalty from other topics. Only a mistake brings it back: a missed question of a mixed set that uses it puts it up for one review. Passed, it rests again with no review date. Failed, it was not really known: it loses its mark and goes back to being a lesson.

## Quizzes

A quiz is timed and closed-book: no worked examples, solutions only at the end. It takes one question from each of the six topics practised longest ago among those learned in a lesson (two each when three or fewer are). Topics the placement test marked are left out, and its points do not bring a quiz closer. A missed question puts its topic up for review today.

## Mixed sets

A module's set opens when the whole module is learned, and a unit's when every module set of the unit is passed. They are timed like a quiz. Each sitting takes the least seen questions of the bank, spread from easy to hard, in the written order. A missed question puts the topics it uses up for review today; right answers count as half a repetition of the topics used. Below the pass mark the set comes back the next day with other questions. Passing a set is never required to go on to later lessons.

A set is not offered when the placement test marked every topic of its module (or, for a unit's set, of its unit): the student already knows them. The unit map shows such a set as not needed, and it counts as passed for opening the unit's set.

## The placement test

Untimed, the only task a new student is offered (see "The task list"), and after that optional and offered until five lessons are done. It does not ask about every topic: each answer settles several.

- Two right answers on a topic mark it as known, together with every topic before it on the map.
- A wrong answer, or "I don't know", marks it as not known, together with every topic that depends on it.
- The next topic asked is the one expected to settle the most, given the student's answers so far: a strong student is asked about the far end of the map first, a beginner about the start.
- The two questions for a topic come from the last step of its lesson and the step before it.
- The student can stop at any point: what is unsettled stays as lessons.
- Each right answer gives 1 XP, on the day it was given, and the top strip shows the points during the test. They count for the day's goal and the streak.
- The test can be left and carried on later, on another day or another device: it is part of the saved state, and comes back at the question where the student stopped.

The topics marked as known are not reviewed (see "Reviews") and their mixed sets are not offered (see "Mixed sets"). The length of the test grows with what the student knows: in a course of 114 topics a beginner answers 4 questions and a student who knows nearly everything about 100.

## Points and the streak

A lesson gives its `xp`, about one point per minute of work. A task done with no mistake gives 15% more, a good one (70% right or more) the full amount, a bare pass 60%, a failed one nothing. Points are kept per day. The streak counts days in a row with 25 points or more; today counts once it reaches the goal, and until then yesterday's streak stays open. The Home tab shows the streak, the record, today's progress and a calendar of the last weeks.

## The study timer

A small button fixed to the corner of every screen, tasks included, counts down 25 minutes. One press starts it, the next stops it, and it carries on from where it stopped; "Reset" appears while it is stopped. While it runs the button is only a small clock: the time left shows when the mouse is over it or the keyboard is on it. Stopped or done, the time is always shown. On a touch screen there is no hover, so the student sees the time by pausing. It is part of the saved state, so it keeps running over a change of tab, a reload or a closed page, and shows as done when its time has passed. The time it ran is added to that day's record and shown in the log. It gives no points and changes nothing in the tasks.

## The log

The Log tab shows what a student did: topics learned (and how many of them by the placement test), points, days studied, the streak, time on the study timer, the state of the placement test, topics learned per unit, a table per day (points, right answers of those given, what was done) and the wrong answers, the newest first, each opening to the question, the option chosen, the right one and the solution. "I don't know" in the placement test counts as a wrong answer here. The engine keeps the per-day record in `S.hist` and the wrong answers in `S.miss`; `report(S)` makes the small object the tab draws, and `readReport` checks one that came from somewhere else.

Seeing another person's log:

- **Automatically, when the page is a Claude Artifact** (see `publishing.md`). A student's page writes its report to `reports/<their id>` in the artifact's database, where only that student and the artifact's owner can read it. The owner's Log tab lists every student found there, by the name on their account. This needs the student to be allowed to write to the artifact (Contributor or above): a visitor from outside the owner's organization with only a link can read and never write, so nothing of theirs reaches the server, their progress included.
- **By code.** Any student can make a code of their report in the Log tab and send it as a message; the other person pastes it in the same tab of their own page. This works for a visitor with a link and for the offline file.

Progress saved before the log existed has points per day and nothing else for those days.

## Saving

The state is written to the browser at every step. When the page is a Claude Artifact, opened from its link, it is also kept on the server, in the viewer's private space, so the phone and the computer show the same progress. Before every write the page reads the server again: if another device wrote in between, it takes that copy, unless this device has unsaved work too, in which case the copy with more work done wins. The offline file saves in the browser only.

Progress saved by an older form of a course still loads: new topics are added as not started, and a course's `migrate` function renames what changed name.
