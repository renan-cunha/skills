# Skills

Skills for coding agents. Each one is a folder under `skills/` with a `SKILL.md`, the open format that Claude Code, OpenAI's Codex and ChatGPT read.

| Skill | What it does |
|---|---|
| [course-maker](skills/course-maker/) | Makes a full self-study course on any subject, as a web page that works like Math Academy |
| [learning-coach](skills/learning-coach/) | Coaches a person to get good at anything: a topic, a sport, a craft, a job |
| [claude-model-router](skills/claude-model-router/) | Picks the Claude model and effort for each Claude Code subagent |
| [all-model-router](skills/all-model-router/) | Picks the provider, model and effort for a worker across Claude, OpenAI and Gemini |

## course-maker

You name a subject, an exam syllabus, a book or your own notes. The agent researches how the subject is best taught, draws a map of topics and their prerequisites, writes the lessons and checks them, and builds a web page to study from.

![The home screen of a course: the study streak and today's tasks](docs/home.png)

The page has:

- **A map of topics with prerequisites.** A topic opens only when what it needs is learned.
- **Lessons of three or four steps.** Each step is a worked example, then practice with five-option questions. Each wrong option comes from a likely mistake, and the solution names it.
- **Spaced reviews, timed quizzes and mixed problems,** scheduled by the page.
- **A placement test** that settles several topics with each answer, so a student who knows part of the course skips it.
- **XP, a study streak and a 25-minute timer.**
- **A graph of the whole course,** and a log of what was done each day with the wrong answers.
- **One HTML file that works offline,** on a phone as well.

![A lesson: a worked example before the practice](docs/lesson.png)

The skill holds the page's code (the "engine"), the tools that build and check a course, and the writing method. A new course only needs its content. `skills/course-maker/examples/git-basics/` is a small complete course to look at.

### What it needs

- An agent that can read and write files and run a shell.
- Node.js 18 or newer, for the build and the checks.
- Google Chrome or Chromium, for the check that clicks through the built page (`walk.sh`).

### Install

**Claude Code**, as a plugin:

```
/plugin marketplace add renan-cunha/skills
/plugin install course-maker@renan-cunha-skills
```

or by copying the folder:

```
git clone https://github.com/renan-cunha/skills
cp -R skills/skills/course-maker ~/.claude/skills/
```

**Codex** (OpenAI's coding agent):

```
git clone https://github.com/renan-cunha/skills
mkdir -p ~/.agents/skills
cp -R skills/skills/course-maker ~/.agents/skills/
```

Restart Codex if the skill does not show up. To use it in one repository only, copy it to `.agents/skills/` in that repository.

**ChatGPT** (the app), on a plan that has Skills:

```
git clone https://github.com/renan-cunha/skills
cd skills/skills && zip -r course-maker.zip course-maker
```

Then, in ChatGPT, open Skills, choose to add one, and upload `course-maker.zip` from your computer. The build and the checks are Node.js scripts, so the course can only be built where ChatGPT can run them. Codex is the surer way to use this skill with a ChatGPT account.

**Any other agent that reads `SKILL.md`:** copy `skills/course-maker/` to where that agent looks for skills.

### Use

Ask for a course in your own words:

> Make a course on SQL joins for someone who knows basic SELECT.

> Turn this syllabus into a course I can study from. I have two months.

The agent settles four things with you first (what the course covers, who studies it, the language, where the files go), shows you the map and then one lesson before it writes the rest.

### Where the course is published

| Where | Progress | Works in |
|---|---|---|
| A Claude Artifact | Saved per person on the server: the phone and the computer show the same. The person who shared the course sees each student's log | Claude Code |
| Any static host (GitHub Pages, Netlify, your own server) | Saved in the browser that opens the page | Any agent |
| The offline HTML file | Saved in the browser that opens the file | Any agent |

### What was tested

The skill was written and used in Claude Code, where three courses of 41, 114 and 155 topics were made with it. The tools and the example course run with plain Node.js and Chrome. The Codex and ChatGPT installs follow those products' documentation and were not tried.

### Notes

- The page's look and study rules are settled defaults, listed with their reasons in `skills/course-maker/references/preferences.md`. Change them in your own copy.
- The page's texts come in English and Brazilian Portuguese. Another language is one more file in `engine/lang/`.
- This project is not affiliated with Math Academy. It follows publicly described ideas of how that product teaches: mastery learning, spaced repetition, and a graph of prerequisites.

## learning-coach

You say what you want to get good at. The agent finds what holds you back, says what you can skip, and coaches you through practice, feedback and review.

> I want to learn bouldering.

> I want to be an amazing presenter.

> I'm stuck. Four videos in six months, and nobody watches them.

- **It starts with practice.** The first reply sets a target you could watch yourself reach and ends with one practice card for today: what to do, what good looks like, the likely mistake, when to stop and what to report back.
- **It changes role** as you need it: tutor, drill partner, critic, role play, examiner, homework planner.
- **It fits the kind of goal.** A sport, an exam, a craft, a job that needs judgment and a creative field are practised differently.
- **It keeps a short plan file** and checks what you can do without help, because people judge their own learning badly.
- **It gives its evidence.** `references/evidence.md` lists the studies, their sizes and limits, and marks which figures were checked at the source. Most studies are on students over short periods. For some fields, such as DJing or product management, the advice is coaching consensus, and the file says so.

It works without the other skills. For a large subject it can hand over to `course-maker`. The tutor format is based in part on Jane Street's [socratic-tutor](https://github.com/janestreet/agent_skills/blob/HEAD/socratic-tutor/SKILL.md).

It was tried in Claude Code only. It does not replace a doctor, a coach who can see you move, or a licence.

### Install

**Claude Code**, as a plugin:

```
/plugin marketplace add renan-cunha/skills
/plugin install learning-coach@renan-cunha-skills
```

or by copying the folder:

```
git clone https://github.com/renan-cunha/skills
cp -R skills/skills/learning-coach ~/.claude/skills/
```

**Codex:** copy the folder to `~/.agents/skills/` in the same way.

## claude-model-router and all-model-router

Both skills choose a model and an effort level before an agent hands work to another one, by price against benchmark. Each has a ladder from mechanical work to the hardest long tasks, rules for special cases, and a file with the evidence and its sources.

- **claude-model-router** covers the Claude models, for subagents in Claude Code.
- **all-model-router** compares Claude, OpenAI and Gemini on the same scales, and has the commands to start a worker on each. It also mentions `chatgpt-model-router` and `gemini-model-router`, which are not in this repository. It works without them.

The numbers are a snapshot of 2026-12-21. Models and prices change often, so check the date before relying on a pick. `all-model-router` has scripts (Python 3, no packages) that read the source pages again and recompute the comparisons.

### Install

**Claude Code**, as plugins:

```
/plugin marketplace add renan-cunha/skills
/plugin install subagent-model-router@renan-cunha-skills
/plugin install all-model-router@renan-cunha-skills
```

The plugin `subagent-model-router` holds the skill `claude-model-router`, because plugin names cannot start with `claude-`.

or by copying the folders:

```
git clone https://github.com/renan-cunha/skills
cp -R skills/skills/claude-model-router skills/skills/all-model-router ~/.claude/skills/
```

**Codex:** copy `all-model-router` to `~/.agents/skills/` in the same way.

To have Claude Code use the router before every subagent, add a line to your `CLAUDE.md`:

> Before each Agent call, follow the `claude-model-router` skill. Pass an explicit `model` and `effort`.

## License

MIT, in [LICENSE](LICENSE). The page uses the Source Sans 3 typeface, © Adobe, under the SIL Open Font License, in [skills/course-maker/engine/fonts/OFL.txt](skills/course-maker/engine/fonts/OFL.txt).
