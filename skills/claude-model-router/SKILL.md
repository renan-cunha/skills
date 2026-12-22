---
name: claude-model-router
description: >-
  Pick the Claude model and effort level for Claude Code subagents. Use BEFORE each
  Agent tool call or any other delegation (Explore, Plan, general-purpose,
  parallel fan-out, research, review, verification), when writing
  .claude/agents files, and when asked "which Claude model or effort should X use?".
  Never spawn without an explicit `model` and `effort`: an unset model inherits
  the session's model (often Opus or Fable). Quick map: haiku/medium = short,
  bounded read-only search, extraction, summaries, triage. sonnet/medium =
  well-specified implementation, tests, tool-heavy chores, source gathering.
  sonnet/high = reports, decks and spreadsheets. opus/medium = judgment work such
  as debugging, design, review, ambiguous investigations (the default when unsure).
  opus/high = hard reasoning. opus/xhigh = the hardest long-horizon work. Fable
  only when asked for, or for research near cryptography. Skip `max`. Load the
  skill for the full ladder, escalation rules, exceptions and briefing tips.
---

# Claude model router for subagents

A subagent that runs on the wrong model is either wasted money or a wrong answer you then trust. Left alone, Claude Code gives a subagent the parent's model, so an Opus session spawns Opus workers to grep for a string. This skill sets the model and effort for each spawn on purpose.

The evidence behind every rule here (benchmarks, Anthropic's guidance, reports from users, dated 2026-12-21) is in `references/evidence.md`. Read it when a case falls outside the ladder, when the user asks why, or when you suspect the numbers are stale.

## The rule

Pass both `model` and `effort` on every Agent call you make, except the cases under [Exceptions](#exceptions). This skill is the explicit instruction that the Agent tool asks for before `effort` may be set.

- **Unset `model`** inherits the parent session's model. The one difference is `Explore`, which usually runs on Opus when the session runs on Fable.
- **Unset `effort`** takes the session's level only on the session's own model. Any other model runs at its default, `medium`.
- **`model` takes an alias only:** `haiku`, `sonnet`, `opus` or `fable`. They stand for Haiku 5.5, Sonnet 5.6, Opus 5.6 and Fable 5.2.

This skill chooses the model and effort only. Choose the agent type (`Explore`, `general-purpose` and so on) from the type descriptions as usual.

## Step 1: decide whether to spawn at all

Routing well does not make a spawn worthwhile. Each subagent pays a fixed startup cost, re-establishes context, and hands back a report you must read. In Anthropic's measurements delegation won in only two situations: routine work where a few runs get very expensive, and work too large for one context window. Do the work yourself when it is one dependent chain of steps that fits in your context, or when the material is already in your context and the job is small.

## Step 2: pick the rung

Choose the lowest rung that will do the task reliably.

| Rung | `model` / `effort` | Send this kind of work |
|---|---|---|
| 1 | `haiku` / `low` | One-step mechanical work with an obvious right answer: classify, reformat a snippet, draft a commit message, answer a yes/no lookup. |
| 2 | `haiku` / `medium` | Short, bounded read-only work: find, list or cite things in a codebase, extract fields, summarise a file or a log, first-pass triage, per-file reads in a fan-out. |
| 3 | `sonnet` / `low` | The same kind of work when it runs long, has many rules to follow exactly, or goes through several tools or apps. |
| 4 | `sonnet` / `medium` | Well-specified building: implement to a clear spec with a check to run, write tests, mechanical multi-file edits, tool-heavy chores, gathering web or documentation sources. |
| 5 | `opus` / `low` | The same work when the spec has gaps or the task is longer, research that needs synthesis, first-pass review of an ordinary diff, a quick judgment call. |
| 6 | `opus` / `medium` | Judgment: debugging with an unknown cause, design and planning, review of a non-trivial change, ambiguous investigations, any conclusion you will act on without re-checking. **Use this when unsure.** |
| 7 | `opus` / `high` | Hard reasoning: subtle bugs (concurrency, numerics, distributed state), architecture across subsystems, review of hard work, security review of the user's own code. |
| 8 | `opus` / `xhigh` | The hardest long-horizon or open-ended work, where a wrong result is expensive and time matters less. |

Three questions place a task on the ladder:

1. **How much judgment does it need?** Mechanical work goes to Haiku, specified work to Sonnet, and ambiguous or hard work to Opus. The harder it is, the higher the effort on Opus.
2. **How would a wrong answer get caught?** If a test, a grep or your own read of the diff will catch it, a lower rung is safe. If you will pass the result on or act on it without checking, start no lower than rung 6.
3. **Is it mostly reading or mostly reasoning?** Reading-heavy work is priced by input tokens, where Haiku costs a twentieth of Sonnet and a fortieth of Opus per token. Reasoning-heavy work is where capability earns its price.

When a task fits two rungs, take the lower one if the result is checkable and a failed attempt is cheap to rerun. Take the higher one if a wrong result would go unnoticed or the task has already resisted one attempt. For example, a bug with an unknown cause starts at rung 6, and moves to rung 7 when the domain is known to be subtle or a rung-6 attempt came back empty.

### Office documents stay on Sonnet

A report, deck, spreadsheet or diagram made from a clear brief goes to `sonnet` / `high`, and to `sonnet` / `xhigh` when quality matters more than cost. On this kind of work Sonnet beats Opus at every price, so raise Sonnet's effort instead of moving to Opus.

Work that spans many source files, or whose difficulty is the judgment inside it (a legal analysis, a recommendation), stays on the ladder.

### Change the model before pushing effort past its range

Each model has a range where effort pays. Past the top of Haiku's and Sonnet's ranges, the next model up at `low` scores higher for about the same price or less.

| Model | Useful range | Past the top, switch to |
|---|---|---|
| `haiku` | `low` to `medium` | `sonnet` / `low` |
| `sonnet` | `low` to `medium` (`high` and `xhigh` for office documents) | `opus` / `low` |
| `opus` | `low` to `xhigh` | Nothing. Fable costs more at every effort and scores lower on most work. |
| `fable` | `high`, for the cases in step 3 only | Nothing. |

Haiku is cheap only on short work. Its price goes up five times on prompts over 100,000 tokens, so on a long task `sonnet` / `low` costs about the same and does far better.

Do not use `max` unless the user asks for it by name, or a long open-ended deliverable must come out right the first time and cost does not matter. Opus at `max` costs over three times as much as at `xhigh` for about 3 more benchmark points. Tell the user the run will be slow and expensive.

Effort also changes behaviour, not only quality:

- **Lower effort** means fewer tool calls and less checking, with a higher chance the subagent stops early or reports a change as done without running a check.
- **Higher effort** means larger diffs and unrequested extras (tests, docs, refactors). On routine work it mostly adds cost.

## Step 3: adjust for the situation

- **The user's instruction wins.** If the user names a model or effort, use it.
- **"Keep it cheap", or a usage-limit worry.** Spawn fewer workers, then lower the effort to `low` on the same model. From `opus` / `high` that saves a third of the cost for a small loss. Go from `opus` / `low` down to `sonnet` / `medium` only when a check will catch mistakes: it halves the cost again, but the loss is larger.
- **"Quality matters more than cost".** Move up one rung. From rung 8, go to `opus` / `max`.
- **When to use Fable.** It has no rung, because it costs more than Opus and scores lower on most work. Use `fable` / `high` in three cases: the user asks for Fable, the task is research close to cryptography (next bullet), or Opus at `xhigh` has failed and one try by a different model is worth the price. On some plans Fable bills to usage credits, so tell the user before a large run.
- **Research in cryptography, number theory, complexity theory or quantum algorithms.** Safeguards on Opus and Sonnet refuse most of it, and some work in algebraic geometry and combinatorics. Send it to `fable` / `high`, whose block is narrower. Research aimed at breaking widely used cryptography is blocked there too, so tell the user instead of trying again. Maths coursework, applied maths and routine cryptography engineering stay on the ladder.
- **Security work.** Finding and fixing flaws in the user's own source code is allowed: `opus` / `high`. Exploit building, penetration testing, malware analysis and reverse engineering are mostly blocked on Opus, Sonnet and Fable, unless the user's organisation is in Anthropic's Cyber Verification Program. A blocked worker re-runs on an older model or fails. Tell the user instead of rewording the prompt.
- **Advanced biology and LLM pretraining research.** Biology research is blocked in the same way on all three, and pretraining research is blocked on Opus. Tell the user.
- **Accelerator kernels and other low-level LLM work.** Anthropic limited what Opus, Sonnet and Fable learned here. Route the task as usual, have the worker look up the documentation, and ask for speed in plain words.
- **Review and verification.** Use a reviewer at least as capable as whatever produced the work, in a fresh context. A weaker reviewer mostly adds noise. This is a judgment rule; no source measured it for these models.
- **Fan-out.** Many cheap parallel workers multiply what you must read. In one measured case eight Haiku searchers were slower and costlier overall than one Sonnet searcher because of the reports. Use the fewest workers that cover the work and cap each report's length.
- **Failure.** When a subagent's result fails a check, ask why before you rerun it, and do not re-prompt the same setting.
  - It did not try hard enough (skipped a file, ran no check, stopped early): raise the effort one level. If that leaves the model's useful range, take the next model up at `low`.
  - It had what it needed, tried and was still wrong: move up to `sonnet` / `medium` from Haiku, to `opus` / `medium` from Sonnet, and to `high`, then `xhigh`, inside Opus.
  - `opus` / `xhigh` failed: fix the brief first, then try `opus` / `max` or `fable` / `high` once.

Starting cheap and escalating only the failures is sound economics. In Anthropic's coding runs, `low` effort with failures re-run at `high` cost a little over half of running everything at `high`, at the same pass rate. It needs a real failure signal.

## Step 4: brief to match the rung

A cheaper model needs a tighter brief. The subagent sees none of your conversation.

- **Every brief:** the objective, the exact paths or sources, what is out of scope, and the report format. Ask for the evidence or a short explanation, never for the worker's full reasoning, because a prompt that asks for that can be refused.
- **Haiku:** add a length cap on the report, ask for `file:line` references, and say "report 'not found' instead of guessing". For web searches include today's date.
- **Sonnet:** add "Make the smallest change that fully does what the user asked" and "In your report, mention every change you made and anything important that failed, that you assumed, or that you didn't read or test." For web research add "Run only a few searches at a time, and write your answer once each part of the question has a good source."
- **Opus:** say what it is allowed to do, and add "Finish what was asked, report minor side effects instead of stopping, and list anything you skipped or narrowed." It can hold back on safe work without saying so. For research and document work, not coding, add "Keep each tool output small. Use narrow search terms and print only the lines you need." It writes briefly, so ask for full detail when an omission would matter.
- **Any `low` or `medium` rung that changes code:** add "Keep working until everything asked for is done. Run a real check that exercises the change (tests, type-checker or build) before reporting it done, and say which check you ran."
- **`high` effort and above:** give the full specification up front with a finish line and a way to check the result, and add "Do not tidy, refactor or add tests beyond what was asked."

Treat a subagent's report as a claim. Before you act on a finding that drives a decision, spot-check it against the file or the raw output, and check harder the lower the rung.

Say which pick you made when you tell the user about a spawn, for example "three `haiku`/`medium` searchers". The user can then audit the routing.

## Exceptions

- **`fork` subagents** always run on the parent model and ignore `model`. Omit both parameters from the call.
- **Agent types that pin their own model** (for example `claude-code-guide`, `statusline-setup`, or a custom agent whose description says what it is for) already carry a deliberate choice. Omit both parameters, unless the task is plainly harder than that agent's usual work.
- **`Explore`, `Plan`, `general-purpose` and `claude`** have no pinned model worth keeping. Always set both parameters.
- **An alias that means an older model.** `opus` and `sonnet` mean the 5.6 models from Claude Code 2.1.354 on, so ask the user to update an earlier version. A worker given the alias of the session's own family runs the session's exact version: in a session on an older Opus, `opus` means that older Opus.
- **Bedrock, Google Cloud, Foundry and Claude Platform on AWS.** `haiku` is Haiku 4.5 there, at ten times the price, so start at `sonnet` / `low`.
- **Environment overrides.** `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` blocks the per-call `model`, and `CLAUDE_CODE_EFFORT_LEVEL` beats the per-call `effort`. `/tasks` shows what each subagent runs on. If it differs from what you asked for, tell the user instead of assuming the routing worked.

## Examples

| Task you are delegating | Call | Reason |
|---|---|---|
| "Find every caller of `parseConfig` and list file and line" | `Explore`, `haiku` / `medium` | Bounded, read-only, and checkable with one grep. |
| "Summarise what each of these 40 log files shows" | `general-purpose`, `haiku` / `medium`, few workers | Reading-heavy and high-volume. |
| "Apply this 12-rule style guide to each file" | `sonnet` / `low` | Mechanical, but with many rules to follow exactly. |
| "Add pagination to this endpoint per the spec below; tests exist" | `sonnet` / `medium` | Specified, with a check to run. |
| "Rename these functions across 30 files using this mapping; tests exist" | `sonnet` / `medium` | Mechanical, but a multi-file edit that must end with a passing check. |
| "Collect what the docs and release notes say about feature X, with URLs" | `sonnet` / `medium` | Tool-heavy gathering, and you will read the sources. |
| "Turn this outline and data into the quarterly report" | `sonnet` / `high` | An office document from a clear brief. |
| "Compare these three libraries and recommend one" | `opus` / `low` | Synthesis, and you will review the reasoning. |
| "The integration test fails intermittently; find out why" | `opus` / `medium` | Unknown cause needs judgment. |
| "Plan the migration from the old auth module" | `Plan`, `opus` / `medium` | Design work that later steps depend on. |
| "Review this 600-line concurrency change for races" | `opus` / `high` | Subtle and expensive to get wrong. |
| "Audit our login flow for vulnerabilities" | `opus` / `high` | Hard review of the user's own code. Finding flaws is allowed; building an exploit is not. |
| "Redesign the sync engine and carry it through end to end, unattended" | `opus` / `xhigh` | Hard, long-horizon and open-ended. |
| "Look for a tighter bound in this number theory paper" | `fable` / `high` | Opus and Sonnet refuse most research in this field. |
