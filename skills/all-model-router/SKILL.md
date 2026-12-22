---
name: all-model-router
description: >-
  Pick the provider, model and effort for a subagent, worker or API call across
  Claude, OpenAI (ChatGPT, Codex) and Gemini together, by price against
  benchmark (Artificial Analysis, Epoch ECI, Remote Labor Index). Use BEFORE a
  delegation when more than one provider could run the work, when asked which
  model or effort to use with no provider fixed, when comparing models across
  providers, and when one is unavailable. Quick map: gpt-6-luna low/medium =
  bulk mechanical work. gpt-6.1-terra low/medium = bounded read-only work.
  gpt-6.2-sol low = short tool work, medium = specified work (default when a
  check exists), high/xhigh = work with gaps. Code to merge: sonnet medium,
  then opus low. opus medium = judgment (default when nothing checks it),
  high = hard reasoning, xhigh = hardest work. sonnet high = office documents.
  gpt-6.3-astra = science, or speed. Provider closed: OpenAI, Claude, Gemini
  on rungs 1-5, Claude, OpenAI, Gemini on 6-8. Load the skill for the full
  ladder, exceptions and launch commands.
---

# Model router across Claude, OpenAI and Gemini

Each provider's own router finds the best model inside that provider. This skill puts all three on the same scales, so a task goes to the model and effort that buys the most benchmark score per dollar, wherever it lives.

On the numbers of 2026-12-21 the ladder has two halves. OpenAI's models cost the least for their score on rungs 1 to 5, where the work is mechanical, specified or easy to check. Claude Opus takes rungs 6 to 8, where judgment decides the result. A few kinds of work leave the ladder: code you will merge and office documents go to Claude, science goes to GPT-6.3 Astra, and chores across business apps go to Claude or Gemini Neon.

The evidence for every pick (Artificial Analysis, FrontierCode, CursorBench, AutomationBench, Epoch Capabilities Index, Remote Labor Index, prices) is in [references/evidence.md](references/evidence.md). Read it when a case falls outside the ladder, when the user asks why a model lost, or when the snapshot looks stale.

## The rule

Give every worker an explicit provider, model and effort. A worker with nothing set inherits the lead's model, which is usually the most expensive one in the session.

Recommend only the pairs in the tables below. Each one comes from one of the three provider routers (`claude-model-router`, `chatgpt-model-router`, `gemini-model-router`). Other models and efforts were measured and lost, or were never measured. The one exception is Gemini Helium, which came out after the Gemini router's last update: [references/evidence.md](references/evidence.md) has its first numbers under Known gaps.

This skill chooses a model. It does not authorise a delegation that the user or the host's rules have not allowed.

## Step 1: decide whether to delegate at all

Good routing does not make a spawn worthwhile. Each worker pays a cold start, rebuilds context and hands back a report you must read. Delegate when the work is routine with a long cost tail, too large or noisy for one context, splits into independent slices, or needs a review in a fresh context. Do it yourself when it is a short dependent chain on material already in your context.

## Step 2: see which providers are open

The first pick is an OpenAI model on rungs 1 to 5 and a Claude model on rungs 6 to 8. A pick only helps if its provider is open for this task. A provider is open when all three hold:

1. **The host can launch it.** Either the host's own subagent tool for its own provider, or the other provider's command-line tool (`claude`, `codex`, `agy`) installed and signed in. [references/launch.md](references/launch.md) has the exact calls.
2. **The model is on the account.** Plans differ and models come and go. Check the live list once per session, and treat a refused model as closed.
3. **The user lets that provider see this content.** A worker on another provider receives the brief and every file it reads. Cross to another provider only where the user has allowed it for this kind of content. If that is unclear, ask once or stay on the host's provider.

When only one provider is open, use its column in Step 4. Each column follows that provider's own router, which has more detail where it is installed.

## Step 3: pick the rung

Choose the lowest rung that will do the task reliably. Index, USD and minutes are Artificial Analysis means per benchmark task at API prices. They compare the pairs. They do not predict a bill.

| Rung | Send this kind of work | First pick | Index | USD | Minutes |
|---|---|---|---|---|---|
| 1 | Bulk mechanical work with an obvious right answer or automatic validation: label, classify, extract, reformat. | `gpt-6-luna` / `low` for one rule, `medium` for several | 9, 16 | 0.005, 0.05 | 0.5, 3.0 |
| 2 | Bounded read-only work: look something up, summarise a file or a log, triage, read screenshots and diagrams. | `gpt-6.1-terra` / `low` for a lookup, `medium` for several steps | 25, 34 | 0.08, 0.20 | 1.6, 4.1 |
| 3 | Short tool work in a codebase: a caller search, a short tool sequence, a mechanical edit with a check. | `gpt-6.2-sol` / `low` | 36 | 0.22 | 2.1 |
| 4 | Specified work with a check to run: a script or a prototype, tests, mechanical multi-file edits, gathering sources, ordinary synthesis. **Code you will merge goes to `sonnet` / `medium`.** | `gpt-6.2-sol` / `medium` | 48 | 0.47 | 4.1 |
| 5 | Work with gaps: a spec with holes, a failing test, conflicting sources, first-pass review of an ordinary diff. Use `xhigh` for a hard but testable problem. **Code you will merge goes to `opus` / `low`.** | `gpt-6.2-sol` / `high`, `xhigh` | 51, 52 | 0.65, 0.73 | 5.8, 6.7 |
| 6 | Judgment: debugging with an unknown cause, design and planning, review of a non-trivial change, any conclusion you will act on without re-checking. | `opus` / `medium` | 59 | 1.58 | not timed |
| 7 | Hard reasoning: subtle bugs (concurrency, numerics, distributed state), architecture across subsystems, high-impact review, deliverables with weak checks. | `opus` / `high` | 61 | 2.12 | not timed |
| 8 | The hardest long or open-ended work, where a wrong result is expensive: an unresolved bug, a sprawling refactor, a project carried end to end. Use `max` only for a long project that must come out right the first time. | `opus` / `xhigh`, `max` | 62, 65 | 3.35, 11.37 | not timed |

**Why the provider changes at rung 6.** A pair is efficient when no other pair costs the same or less and scores the same or more. Up to an index of 54 every efficient pair is OpenAI's, and from 58 up every one is Opus. The cheapest pair from another provider that matches `opus` / `medium` costs twice as much, and the only one that matches `opus` / `high` costs almost four times as much.

**Why `max` is rare.** It costs over three times what `xhigh` does for 3 more points. The case for it is long projects: at `max` Opus finished 53% of the freelance projects in the Remote Labor Index at least as well as the human professional did, against 23% for Gemini Neon, the best from another provider. None of OpenAI's current models has been measured there.

Three questions place a task on the ladder:

1. **How much judgment does it need?** Mechanical work goes to rungs 1 to 3, specified work to 4 and 5, ambiguous work to 6, hard work to 7 and 8.
2. **How would a wrong answer get caught?** If a test, a grep or your own read of the diff will catch it, a lower rung is safe. If you will pass the result on or act on it unchecked, start no lower than rung 6.
3. **Is it mostly reading or mostly reasoning?** Reading-heavy work is priced by input tokens: a million input tokens cost $0.10 on Luna, $1 on Terra, $2 on Sol and Sonnet, $3 on Neon, $4 on Opus, and $8 on Astra and Fable. Reasoning-heavy work is where capability earns its price.

**When unsure**, use rung 4 if a check will catch a wrong answer and rung 6 if nothing will.

When a task fits two rungs, take the lower one if the result is checkable and a failed attempt is cheap to rerun. Take the higher one if a wrong result would go unnoticed or the task has already resisted one attempt.

## Step 4: when the first pick's provider is closed

Take the same rung from the first open provider, reading left to right. Each cell shows the pair, its index and its USD per task.

| Rung | OpenAI | Claude | Gemini |
|---|---|---|---|
| 1 | `gpt-6-luna` / `low`, `medium` · 9, 16 · 0.005, 0.05 | `haiku` / `low` · 17 · 0.18 | `gemini-3.5-flash-lite` / `minimal`, `low` · not measured on this index |
| 2 | `gpt-6.1-terra` / `low`, `medium` · 25, 34 · 0.08, 0.20 | `haiku` / `medium` · 22 · 0.46 | `gemini-4-hydrogen` / `low` · 22 · 0.41 |
| 3 | `gpt-6.2-sol` / `low` · 36 · 0.22 | `sonnet` / `low` · 46 · 0.55. Use `haiku` / `medium` for a plain search. | `gemini-4-hydrogen` / `low` · 22 · 0.41 |
| 4 | `gpt-6.2-sol` / `medium` · 48 · 0.47 | `sonnet` / `medium` · 49 · 0.73 | `gemini-4-neon` / `low` · 39 · 1.02. Use `gemini-4-hydrogen` / `medium` (36 · 0.90) when the work is mostly input. |
| 5 | `gpt-6.2-sol` / `high`, `xhigh` · 51, 52 · 0.65, 0.73 | `opus` / `low` · 59 · 1.42 | `gemini-4-neon` / `medium` · 51 · 2.18. Use `gemini-4-hydrogen` / `high` (47 · 2.17) for a long loop that follows a written plan. |

| Rung | Claude | OpenAI | Gemini |
|---|---|---|---|
| 6 | `opus` / `medium` · 59 · 1.58 | `gpt-6.3-astra` / `medium` · 54 · 1.20 | `gemini-4-neon` / `high` · 57 · 4.39 |
| 7 | `opus` / `high` · 61 · 2.12 | `gpt-6.3-astra` / `high` · 58 · 2.39 | `gemini-4-neon` / `high` · 57 · 4.39 |
| 8 | `opus` / `xhigh`, `max` · 62, 65 · 3.35, 11.37 | `gpt-6.3-astra` / `xhigh`, `max` · 59, 61 · 3.37, 8.06 | `gemini-4-neon` / `xhigh` · 59 · 7.52 |

Two rungs have a close second:

- **Rung 2 with OpenAI closed.** Haiku and Hydrogen are level. Take Haiku in a codebase, and Hydrogen for documents, facts or speed.
- **Rung 8 with Claude closed.** For repository coding take `gemini-4-neon` / `xhigh` before Astra. It leads the Coding Agent Index (59 against 55) at a similar cost.

## Kinds of work that leave the ladder

Some tests inside the benchmarks point away from the ladder. When a task is plainly one of these kinds, use this table instead.

| Kind of work | Pick | If that provider is closed |
|---|---|---|
| **Code you will merge,** rungs 4 and 5 | `sonnet` / `medium` for rung 4, `opus` / `low` for rung 5. On FrontierCode, which asks whether a maintainer would merge the change, they score 47 and 56, against 38 and 40 for the Sol picks. | `gpt-6.2-sol` / `medium`, then `max` (44) |
| **Chores across business apps** (CRM, inbox, calendar) | `sonnet` / `low` solves 43% of the tasks every time for $0.34, `opus` / `high` 59% for $0.97, and `gemini-4-neon` / `xhigh` 71% for $2.15. Check the end state yourself: models often report success when they failed. | Claude: `gemini-4-neon` / `low` (43% for $0.47). Gemini: `opus` / `max` (63% for $1.95). |
| **Science and terminal analysis** | `gpt-6.3-astra` / `medium` (73) or `high` (78), up to `max` (83). `gpt-6.2-sol` / `high` (68) on a budget. | `opus` / `high` (72) |
| **Office documents from a clear brief:** a report, a deck, a spreadsheet | `sonnet` / `high`, then `xhigh`. Both beat Opus at the same effort for less money. When the work spans many source files, stay on the ladder at rung 6 or above. | `gpt-6.2-sol` / `max`, then `gpt-6.3-astra` / `high` |
| **Questions answered from long PDFs** | `gpt-6.1-terra` / `medium`. It scores 42 for $0.20, and the best pair 48 for $8.06. Check the answers: no pair gets even half of them fully right. | `sonnet` / `low` (40), then `gemini-4-neon` / `low` (44) |
| **Factual recall where a wrong guess is costly** | `opus` / `low`: 74% right, 9% wrong, the rest partial or declined. `sonnet` / `low` on a budget: 69% and 13%. | `gemini-4-neon` / `low`: 57% and 8%. On OpenAI alone `gpt-6.2-astra` / `xhigh`: 67% and 19%. |
| **Deep questions about a repository** | `gpt-6.1-sol` / `max` (60 for $1.51, but 22 minutes), or `gemini-4-neon` / `xhigh` for the most (68 for $6.86). The 5.6 models have not been run on this test. | Each covers for the other. On Claude alone, `opus` / `medium`. |
| **Waiting time matters more than cost** | `gpt-6.3-astra` / `medium` or `high`: 3 and 5 minutes a task. The 5.6 models have no published times. | `gemini-4-neon` / `low` (3 minutes, index 39) |

### Work a provider blocks

Safeguards stop some kinds of work. A blocked worker fails, or an older model finishes the job. Tell the user what was blocked instead of rewording the prompt.

- **Security.** To find and fix flaws in the user's own source code use `opus` / `high`. With Claude closed use `gemini-4-neon` / `high`, because OpenAI limits large-scale vulnerability hunting on Astra. To reproduce or validate a flaw, test a system by attacking it, analyse malware or reverse engineer, first have the user say that the work is authorised, then use `gemini-4-neon` / `high`: Claude and OpenAI models refuse most of it. No test compares the three providers on security, so these picks rest on less than the others.
- **Research in cryptography, number theory, complexity theory or quantum algorithms.** Use `gpt-6.3-astra` / `high`. Opus and Sonnet refuse most of it. On Claude alone use `fable` / `high`, whose block is narrower. Research aimed at breaking widely used cryptography is blocked on every Claude model, so tell the user and stop there. Coursework, applied maths and routine cryptography engineering stay on the ladder.
- **Advanced biology** (virology, toxicology, molecular design). Claude blocks it and OpenAI limits part of it. Tell the user and let them choose. Everyday biology and medicine stay on the ladder.
- **Research on pretraining language models.** Opus passes it to an older Opus. Use the rung's OpenAI pick and say so. On Claude alone, tell the user that the older model will do the work. Fine-tuning, reinforcement learning and traditional machine learning stay on the ladder.
- **Accelerator kernels.** Nothing is blocked, but Anthropic limited what Opus, Sonnet and Fable learned here, and no test compares the providers. Route as usual, have the worker look up the documentation, and judge the result by its measured speed.

## Step 5: adjust for the situation

- **The user's instruction wins.** If the user names a provider, model or effort, use it.
- **Efforts outside the tables.** No provider router recommends them, mostly because they cost more than the next pair up for about the same score. Use one only when the user names it, and say so when the run will be slow or costly.
- **"Keep it cheap".** Drop one rung when the result is checkable. When it is not, keep the model and lower the effort one level. Spawn fewer workers too.
- **"Quality matters more than cost".** Move up one rung.
- **One provider's allowance is running short.** The dollar figures are API prices used as a common yardstick. On subscriptions each provider has its own allowance. Treat the short one as closed and read Step 4.
- **Fable has no rung.** `fable` / `high` costs seven times what `opus` / `medium` does and scores lower. Use it when the user asks for it, for the cryptography case above, or for one more try on Claude alone after `opus` / `xhigh` failed.
- **Review and verification.** Use a reviewer at least as capable as whatever produced the work, in a fresh context. Where the stakes justify it, take the reviewer from a different provider than the author, because models from one maker tend to share blind spots. This is a judgment rule. No source measured it for these models.
- **Fan-out.** Many cheap parallel workers multiply what you must read. Use the fewest workers that cover the work and cap each report's length.
- **Failure.** Fix a missing input or a broken tool first. When the result fails a real check, rerun it one rung up with the failed check in the brief instead of re-prompting the same pair. When the result is sound but incomplete because the worker stopped early, raise the effort one level. Starting low and escalating only the failures costs less than starting high, but it needs a real failure signal.
- **Stuck at rung 8.** Start a fresh context on another provider's rung 8 pick with a tighter breakdown of the problem. Astra at `max` and Neon at `xhigh` both score above Opus on CursorBench, the one coding board where Opus 5.6 has been tested and does not lead.

## Step 6: brief to match the rung

A cheaper pair needs a tighter brief. The worker sees none of your conversation.

- **Every brief:** the objective, the exact paths or sources, what is out of scope, and the report format.
- **Rungs 1 to 3:** add a length cap on the report, ask for `file:line` references, and say "report 'not found' instead of guessing". For web searches include today's date.
- **Any `low` or `medium` pair that changes code:** add "Keep working until everything asked for is done. Run a real check that exercises the change (tests, type-checker or build) before reporting it done, and say which check you ran."
- **Rungs 7 and 8, and any `high` effort:** give the full specification up front with a finish line and a way to check the result, and add "Do not tidy, refactor or add tests beyond what was asked."
- **Opus:** say what it is allowed to do, and add "Finish what was asked, report minor side effects instead of stopping, and list anything you skipped or narrowed." It can hold back on safe work without saying so.
- **Sonnet:** add "Make the smallest change that fully does what the user asked."
- **GPT-6.3 Astra:** name the actions it must not take without approval. OpenAI found it more likely than GPT-6.2 Astra to go ahead without asking.
- **Gemini models:** do not add "think step by step". The thinking level already sets how much the model reasons, and the phrase only adds output tokens.

`claude-model-router` has more briefing lines for the Claude models.

Treat a worker's report as a claim. Before you act on a finding that drives a decision, spot-check it against the file or the raw output, and check harder the lower the rung.

Say which pick you made when you tell the user about a delegation, for example "two `gpt-6.2-sol`/`medium` workers through Codex". The user can then audit the routing.

## Passing the pick

| Provider | From its own host | From another host |
|---|---|---|
| Claude | Agent tool with `model` (`haiku`, `sonnet`, `opus`, `fable`) and `effort` | `claude -p "<brief>" --model <alias> --effort <level>` |
| OpenAI | `collaboration.spawn_agent` with `fork_turns="none"`, `model` and `reasoning_effort` | `codex exec -m <model> -c model_reasoning_effort='"<level>"' -s read-only "<brief>"` |
| Gemini | `swarm(action="add", model=...)`, or the tier (`flash_lite`, `flash`, `pro`) on `invoke_subagent` and `run_workflow` | `agy -p "<brief>" --model <model>-<level> --sandbox` |

[references/launch.md](references/launch.md) has the full commands, the sandbox and output options, and the cases where a host ignores the model you pass (forks, pinned agents, environment overrides, tier-only tools).

## Examples

| Task | Pick | If that provider is closed |
|---|---|---|
| "Classify these 200 support tickets into 6 categories" | `gpt-6-luna` / `medium` | `haiku` / `low` |
| "Summarise what each of these 40 log files shows" | `gpt-6.1-terra` / `low`, few workers | `haiku` / `medium` or `gemini-4-hydrogen` / `low` |
| "Find every caller of `parseConfig` and list file and line" | `gpt-6.2-sol` / `low` | `haiku` / `medium`, then `gemini-4-hydrogen` / `low` |
| "Write a one-off script that converts these exports; compare it with the sample" | `gpt-6.2-sol` / `medium` | `sonnet` / `medium`, then `gemini-4-neon` / `low` |
| "Add pagination to this endpoint per the spec below; tests exist" | `sonnet` / `medium` | `gpt-6.2-sol` / `medium`, then `gemini-4-neon` / `low` |
| "Compare these three libraries and recommend one" | `gpt-6.2-sol` / `high` | `opus` / `low`, then `gemini-4-neon` / `medium` |
| "Turn this outline and data into the quarterly report" | `sonnet` / `high` | `gpt-6.2-sol` / `max` |
| "The integration test fails intermittently; find out why" | `opus` / `medium` | `gpt-6.3-astra` / `medium`, then `gemini-4-neon` / `high` |
| "Review this 600-line concurrency change for races" | `opus` / `high` | `gpt-6.3-astra` / `high`, then `gemini-4-neon` / `high` |
| "Audit the login flow for exploitable vulnerabilities" | `opus` / `high` | `gemini-4-neon` / `high`, then `gpt-6.3-astra` / `high` |
| "Work out why the simulation diverges after step 10,000" | `gpt-6.3-astra` / `xhigh` | `opus` / `xhigh`, then `gemini-4-neon` / `xhigh` |
| "Look for a tighter bound in this number theory paper" | `gpt-6.3-astra` / `high` | `fable` / `high` |
| "Untangle this 80-file module; the last attempt broke the build" | `opus` / `xhigh` | `gemini-4-neon` / `xhigh`, then `gpt-6.3-astra` / `max` |
| "Redesign the sync engine and carry it through end to end, unattended" | `opus` / `xhigh`, or `max` if it must be right the first time | `gpt-6.3-astra` / `max`, then `gemini-4-neon` / `xhigh` |

From the skill directory, [the calculator](scripts/frontier.py) recomputes any frontier from the snapshot, for example `python3 scripts/frontier.py coding --providers claude,gemini` or `python3 scripts/frontier.py general --max-usd 1 --within 2`. It compares benchmark means only.
