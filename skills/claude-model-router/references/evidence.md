# Evidence behind the Claude model router

Collected 2026-12-21 for Claude Opus 5.6, Sonnet 5.6, Fable 5.2 and Haiku 5.5. Recheck when a model alias moves to a newer version: effort levels are recalibrated at each release, so a rung that pays today may not pay on the next model.

## Contents

1. [Benchmark tables](#1-benchmark-tables)
2. [What the numbers say about each crossover](#2-what-the-numbers-say-about-each-crossover)
3. [Prices and limits](#3-prices-and-limits)
4. [Anthropic's guidance](#4-anthropics-guidance)
5. [What the safeguards block](#5-what-the-safeguards-block)
6. [Reports from testers and users](#6-reports-from-testers-and-users)
7. [Claude Code mechanics](#7-claude-code-mechanics)
8. [Known gaps](#8-known-gaps)
9. [How to refresh](#9-how-to-refresh)

## 1. Benchmark tables

The first three tables were measured outside Anthropic. A dollar figure is the mean API cost of one task of that benchmark.

### General capability

Source: the [Artificial Analysis Intelligence Index v5.1](https://artificialanalysis.ai/methodology/intelligence-benchmarking), read on each model's own page, such as [Opus 5.6](https://artificialanalysis.ai/models/claude-opus-5-6). Nine evaluations count in four equal parts: knowledge work, coding, science and general knowledge. Scores from index v5.0 and earlier are not comparable.

Output tokens include thinking. They are the best stand-in for time on the 5.6 models, which Artificial Analysis has not timed yet. Haiku writes about 230 tokens per second and Fable about 110.

| Model / effort | Index | USD per task | Output tokens per task | Minutes per task |
|---|---|---|---|---|
| Haiku 5.5 `low` | 17.2 | $0.18 | 40K | 2.9 |
| Haiku 5.5 `medium` | 22.1 | $0.46 | 70K | 5.1 |
| Haiku 5.5 `high` | 26.3 | $0.84 | 109K | 7.9 |
| Haiku 5.5 `xhigh` | 31.2 | $1.33 | 164K | 11.3 |
| Haiku 5.5 `max` | 34.1 | $2.28 | 281K | 18.0 |
| Sonnet 5.6 `low` | 45.9 | $0.55 | 25K | not timed |
| Sonnet 5.6 `medium` | 49.1 | $0.73 | 32K | not timed |
| Sonnet 5.6 `high` | 54.2 | $1.40 | 57K | not timed |
| Sonnet 5.6 `xhigh` | 57.4 | $2.80 | 100K | not timed |
| Sonnet 5.6 `max` | 59.1 | $7.82 | 221K | not timed |
| Opus 5.6 `low` | 58.7 | $1.42 | 31K | not timed |
| Opus 5.6 `medium` | 58.9 | $1.58 | 34K | not timed |
| Opus 5.6 `high` | 61.2 | $2.12 | 45K | not timed |
| Opus 5.6 `xhigh` | 62.0 | $3.35 | 68K | not timed |
| Opus 5.6 `max` | 64.8 | $11.37 | 199K | not timed |
| Fable 5.2 `low` | 50.6 | $3.74 | 46K | 6.9 |
| Fable 5.2 `medium` | 53.5 | $4.61 | 55K | 8.5 |
| Fable 5.2 `high` | 58.1 | $11.00 | 122K | 18.4 |
| Fable 5.2 `xhigh` | 59.0 | $18.26 | 199K | 30.0 |
| Fable 5.2 `max` | 61.6 | $32.63 | 333K | 50.6 |

### Coding and office tools

- **Coding quarter:** the coding part of the index (FrontierCode-AA 2.0 and Terminal-Bench 4.1).
- **FrontierCode:** [Cognition's own run](https://cognition.com/frontiercode) of FrontierCode 2.0 in Claude Code. 132 tasks, scored on whether the maintainer would merge the change. The Fable costs match its older price of $10/$50 per million tokens; at today's $8/$40 they are a fifth lower.
- **CursorBench** 4.1: [tasks from real Cursor sessions](https://cursor.com/cursorbench), run in Cursor's agent. Cursor warns that small differences may not be meaningful.
- **Office automation:** [Zapier's AutomationBench 1.5](https://zapier.com/benchmarks). 100 office tasks across business apps, each run five times. The score is the share of tasks solved all five times.

| Model / effort | Coding quarter | USD | FrontierCode | USD | CursorBench | USD | Office automation | USD |
|---|---|---|---|---|---|---|---|---|
| Haiku 5.5 `low` | 9.9 | $0.22 | 10.6 | $0.07 | 27.8 | $0.08 | 0% | $0.02 |
| Haiku 5.5 `medium` | 15.7 | $0.45 | 14.1 | $0.10 | 34.2 | $0.17 | 2% | $0.02 |
| Haiku 5.5 `high` | 23.0 | $0.89 | 19.3 | $0.14 | 37.5 | $0.31 | 3% | $0.03 |
| Haiku 5.5 `xhigh` | 29.5 | $1.48 | 22.9 | $0.23 | 45.2 | $0.56 | 6% | $0.04 |
| Haiku 5.5 `max` | 34.3 | $2.47 | 28.9 | $0.37 | 48.4 | $1.14 | 6% | $0.06 |
| Sonnet 5.6 `low` | 45.1 | $0.56 | 42.1 | $0.48 | 48.5 | $0.72 | 43% | $0.34 |
| Sonnet 5.6 `medium` | 49.8 | $0.74 | 46.6 | $0.59 | 51.1 | $0.92 | 42% | $0.37 |
| Sonnet 5.6 `high` | 54.3 | $1.34 | 49.5 | $0.96 | 53.7 | $1.57 | 46% | $0.45 |
| Sonnet 5.6 `xhigh` | 55.3 | $2.35 | 52.1 | $1.61 | 57.0 | $2.57 | 46% | $0.55 |
| Sonnet 5.6 `max` | 54.4 | $5.86 | 52.0 | $3.79 | 58.9 | $6.24 | 50% | $0.81 |
| Opus 5.6 `low` | 58.5 | $1.32 | 56.2 | $1.28 | 58.9 | $2.27 | 53% | $0.88 |
| Opus 5.6 `medium` | 58.2 | $1.42 | 56.0 | $1.35 | 58.6 | $2.56 | 55% | $0.91 |
| Opus 5.6 `high` | 59.0 | $1.89 | 55.7 | $1.82 | 61.0 | $3.25 | 59% | $0.97 |
| Opus 5.6 `xhigh` | 59.4 | $3.24 | 57.6 | $3.12 | 60.9 | $4.62 | 56% | $1.12 |
| Opus 5.6 `max` | 59.8 | $12.18 | 56.0 | $12.68 | 63.9 | $15.62 | 63% | $1.95 |
| Fable 5.2 `low` | 44.9 | $3.01 | 35.3 | $2.62 | 53.4 | $4.26 | 23% | $1.76 |
| Fable 5.2 `medium` | 46.6 | $3.71 | 38.8 | $3.10 | 54.2 | $5.01 | 28% | $1.83 |
| Fable 5.2 `high` | 53.5 | $11.17 | 46.2 | $8.40 | 56.5 | $10.51 | 32% | $2.24 |
| Fable 5.2 `xhigh` | 53.2 | $21.17 | 50.2 | $17.73 | 58.8 | $17.84 | 38% | $2.88 |
| Fable 5.2 `max` | 53.9 | $38.66 | 48.2 | $55.87 | 61.3 | $48.11 | 45% | $5.27 |

### Documents, science and facts

All from Artificial Analysis. The cost to set against them is the one in the first table.

- **Long file projects:** AA-Briefcase v1.1, multi-week projects with thousands of source files.
- **Office documents:** GDPval-AA v2.1, 220 single work products such as reports, slides and spreadsheets, compared blind in pairs by a panel of judge models. It is not part of the index. Each score is good to about ±20.
- **Science:** Terminal-Bench-Science 0.1, percent solved.
- **Facts and made-up answers:** AA-Omniscience v1.1. The net score subtracts wrong answers. The made-up share is the wrong answers as a share of every answer that was not fully right (wrong, partial or "I don't know"), so lower is better.
- **PDF questions:** GDP.pdf v1.1, percent of attempts on long PDFs that met every criterion.

| Model / effort | Long file projects (Elo) | Office documents (Elo) | Science | Facts, net score | Made-up answers | PDF questions |
|---|---|---|---|---|---|---|
| Haiku 5.5 `low` | 1109 | 1133 | 1.9 | 2.2 | 40% | 18.0 |
| Haiku 5.5 `medium` | 1361 | 1285 | 7.1 | 4.2 | 40% | 22.8 |
| Haiku 5.5 `high` | 1434 | 1427 | 10.0 | 5.3 | 39% | 29.6 |
| Haiku 5.5 `xhigh` | 1516 | 1524 | 18.1 | 7.8 | 39% | 33.6 |
| Haiku 5.5 `max` | 1567 | 1629 | 20.0 | 12.3 | 34% | 35.8 |
| Sonnet 5.6 `low` | 1428 | 1565 | 38.1 | 56.2 | 42% | 39.6 |
| Sonnet 5.6 `medium` | 1496 | 1609 | 43.3 | 56.8 | 43% | 40.2 |
| Sonnet 5.6 `high` | 1605 | 1709 | 55.2 | 59.0 | 39% | 38.8 |
| Sonnet 5.6 `xhigh` | 1666 | 1751 | 65.2 | 59.9 | 39% | 40.2 |
| Sonnet 5.6 `max` | 1732 | 1801 | 70.5 | 61.8 | 35% | 39.2 |
| Opus 5.6 `low` | 1616 | 1655 | 65.7 | 64.8 | 36% | 42.0 |
| Opus 5.6 `medium` | 1647 | 1655 | 62.4 | 65.1 | 35% | 41.0 |
| Opus 5.6 `high` | 1678 | 1682 | 71.9 | 66.2 | 35% | 42.2 |
| Opus 5.6 `xhigh` | 1702 | 1717 | 72.9 | 67.5 | 36% | 41.8 |
| Opus 5.6 `max` | 1758 | 1766 | 77.6 | 68.8 | 31% | 42.0 |
| Fable 5.2 `low` | 1559 | 1548 | 53.8 | 62.9 | 56% | 39.8 |
| Fable 5.2 `medium` | 1617 | 1596 | 60.5 | 63.5 | 58% | 40.4 |
| Fable 5.2 `high` | 1672 | 1719 | 70.0 | 64.0 | 58% | 41.6 |
| Fable 5.2 `xhigh` | 1731 | 1754 | 67.6 | 64.8 | 60% | 42.8 |
| Fable 5.2 `max` | 1775 | 1833 | 73.3 | 66.8 | 59% | 43.6 |

### Each model at its best effort

Source: the [system card for Opus 5.6 and Sonnet 5.6](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card), so these figures are published by Anthropic. The first column names who ran the test.

| Benchmark | Opus 5.6 | Sonnet 5.6 | Fable 5.2 |
|---|---|---|---|
| Remote Labor Index: freelance projects done at least as well as the professional (Scale AI) | 52.9% at `max` | not run | 41.3% at `high` |
| Legal Agent Benchmark 2.0: Elo and cost per test (Harvey) | 2219, $53.46 | 2109, $26.01 | 2132, $64.88 |
| Terminal-Bench 4.1 (Anthropic) | 73.0 | 67.9 | 68.0 |
| Terminal-Bench-Science 0.1 (Anthropic) | 79.3 | 74.9 | 74.6 |
| OSWorld 2.1: computer use (Anthropic) | 89.9 | 89.1 | 89.6 |
| HLE-Diamond: hard exam questions, no tools (Anthropic) | 78.5 | 69.3 | 79.3 |

The Epoch Capabilities Index has Fable 5.2 at 172.1 and Haiku 5.5 at 160.1, and no 5.6 model yet. On Anthropic's own version of that index (a different scale, read by eye from the card's chart), Opus 5.6 is at about 183, Mythos 5.2 at 179 and Sonnet 5.6 at 178.

## 2. What the numbers say about each crossover

- **Haiku is for short, bounded tasks.** On short agent tasks `haiku`/`medium` costs 4 to 17 times less than `sonnet`/`low`: $0.17 against $0.72 on CursorBench, $0.10 against $0.48 on FrontierCode, $0.02 against $0.34 on office automation. On the long tasks of the Artificial Analysis suite it is only 16% cheaper, at less than half the score, because prompts over 100,000 tokens cost five times more.
- **Haiku past `medium` goes to Sonnet.** `haiku`/`high` scores 26.3 for $0.84 and `sonnet`/`low` scores 45.9 for $0.55. Haiku at `max` still reaches only 34.1, for $2.28.
- **Sonnet past `medium` goes to Opus.** `sonnet`/`high` scores 54.2 for $1.40 and `opus`/`low` scores 58.7 for $1.42. Sonnet at `xhigh` and `max` costs $2.80 and $7.82 and lands about where `opus`/`low` does. On agent coding alone `sonnet`/`high` is a real middle step: 25% to 31% cheaper than `opus`/`low` and 5 to 7 points lower.
- **Office documents are the exception.** On GDPval-AA, Sonnet beats Opus at every price: `sonnet`/`high` scores 1709 for $1.40, `opus`/`medium` 1655 for $1.58 and `opus`/`high` 1682 for $2.12. `sonnet`/`xhigh` (1751 for $2.80) also beats `opus`/`xhigh` (1717 for $3.35). Opus leads again when the work spans many source files (1647 at `medium` against 1605 for `sonnet`/`high`) and on legal work.
- **Opus `low` and `medium` are close to the same thing.** `medium` costs 11% more and no benchmark here separates them clearly: 58.9 against 58.7 on the index, 58.2 against 58.5 on coding. The ladder uses `medium` for judgment work for three reasons: Anthropic says to start there, long file projects come out better (1647 against 1616), and Opus 5.5 lost 34 points at `low` on a defect search.
- **Opus `high` and `xhigh` buy small, steady gains.** `high` adds 2.3 index points for 35% more, and `xhigh` another 0.8 for 58% more. The gains show most in science (62.4, 71.9, 72.9) and long file projects (1647, 1678, 1702).
- **`max` rarely pays.** It costs 1.7 to 3.4 times as much as `xhigh` and adds 1.7 to 2.8 index points. On coding, with Sonnet, Opus and Fable, it adds 2 to 3 points on CursorBench for 2.4 to 3.4 times the cost, and nothing on FrontierCode. The strongest case for it is the Remote Labor Index, where Opus 5.6 reached 52.9% at `max`. Nobody has published that test at a lower effort.
- **Fable has no rung.** At `high` it scores 58.1 for $11.00, below `opus`/`high` at 61.2 for $2.12. It leads Opus only on office documents, long file projects, PDF questions and HLE-Diamond, by modest margins, and at nearly three times the price at `max` ($32.63 against $11.37).
- **Dropping down.** From `opus`/`high` to `opus`/`low` saves 33% for 2.5 points, and from `opus`/`xhigh` 58% for 3.3 points. From `opus`/`low` to `sonnet`/`medium` saves 48% for 9.6 points.

## 3. Prices and limits

US dollars per million tokens, from the [models overview](https://platform.claude.com/docs/en/models/overview).

| Model | API ID | Input | Cached input | Output | API default effort |
|---|---|---|---|---|---|
| Fable 5.2 | `claude-fable-5-2` | $8 | $0.20 | $40 | high |
| Opus 5.6 | `claude-opus-5-6` | $4 | $0.20 | $20 | medium |
| Sonnet 5.6 | `claude-sonnet-5-6` | $2 | $0.10 | $10 | medium |
| Haiku 5.5 | `claude-haiku-5-5` | $0.10 | $0.01 | $0.50 | medium |

- All four have a 1M-token context window and 128K maximum output.
- Haiku costs five times more, output included, on prompts over 100,000 tokens.
- In Claude Code the default effort is `medium` for all four models.
- Thinking is always on for Opus 5.6, Sonnet 5.6 and Fable 5.2, so effort is the only control over it.
- "Depending on your plan and seat tier, Fable usage can bill to usage credits instead of drawing on your plan's included limits." With `claude -p` it bills without asking. ([Claude Code docs](https://code.claude.com/docs/en/model-config))
- Subagent requests count against the same usage limits as the main conversation.

## 4. Anthropic's guidance

Quotes are word for word from the pages linked here, read on 2026-12-21.

**Which model** ([models overview](https://platform.claude.com/docs/en/models/overview))

- "If you're unsure which model to use, start with Claude Opus 5.6 for most workloads. Use Claude Fable 5.2 for demanding reasoning and long-horizon agentic work, or when your evals on Claude Opus 5.6 at higher effort still fall short." The benchmarks above support the first sentence. They support the second only as a last step after Opus at `xhigh` or `max`.
- [Announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6): Sonnet 5.6 costs about 10% more than Sonnet 5.5 at default levels in Claude Code because it is more thorough, and `low` is the setting for cost-sensitive use.

**Which effort** ([effort page](https://platform.claude.com/docs/en/build-with-claude/effort))

- Opus 5.6: "Start with `medium`, the default." "Use `low` where quality holds. Use a higher level where the gain in quality is worth the cost."
- Sonnet 5.6: "Start with `medium`, the default." "At `low`, the model uses fewer tokens but checks its work less. If `medium` isn't enough, try `high` and `xhigh` before `max`, which can use many more tokens for no gain."
- Haiku 5.5: "Start with `medium` for most work, including agentic coding." `low` is for "chat, short tool tasks, and simple, high-volume requests. In long agent prompts, the model is more likely to skip a search, stop early, or skip a check at `low`." At `xhigh` or `max`, "also compare performance, cost, and speed with Claude Sonnet 5.6."
- Fable 5.2: "Start with `high`. Most of the gain in capability is already present at `high`, and above it, gains are uneven and depend on the task."
- `xhigh` in general is for "Long-running agentic and coding tasks (over 30 minutes) with token budgets in the millions".

**When a result is wrong** ([Claude Code guide to model and effort](https://claude.com/resources/articles/claude-model-and-effort-level-in-claude-code), July 2026)

- "If Claude has all the pertinent context, clearly tried, and still got it wrong, that's a signal to pick a more capable model. If Claude got it wrong by skipping a file, not running the tests, or bailing on a refactor partway through, pick a higher effort level."
- The post was written for older models, so its remarks on when Fable beats Opus are not used here.

**Cost and delegation** ([cost guide](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence); Anthropic's own tests, which it calls directional, on Opus 5.5, Sonnet 5.5, Haiku 5.5 and Fable 5.2)

- Running coding tasks at `low` and re-running only the failures at `high` solved slightly more than running everything at `high` (about 97% against 95.3%), for a little over half the cost ($0.17 against $0.29 per task). "Use this policy for the saving, not the lift."
- "In Anthropic's measurements, delegation came out ahead in only two situations": routine work with a long cost tail, and work larger than one context window.
- An Opus 5.5 orchestrator with Sonnet 5.5 subagents cost about a third less than one Opus 5.5 session per part on a defect search, and scored about the same. With Haiku 5.5 subagents it was cheaper still and scored far lower (0.677 against 0.831).
- Adding Haiku 5.5 subagents to Opus 5.5 at `medium` on coding cut the cost by 32% and the pass rate by about 4 points, "about what a mix of `low` and `medium` without subagents would give at that cost".

**Behaviour to brief for** (prompting guides for [Opus 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) and [Sonnet 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6), and the system card)

- Opus 5.6 can be overcautious: it "delays, narrows, or declines safe work that its user clearly wants it to do. It does not always tell the user when it does this." (card, p. 102)
- Opus 5.6 can read more than a search or document task needs. A sentence asking for small tool outputs and narrow search terms cut cost by 10% to 33% there. "The text isn't recommended for coding."
- Opus 5.6 at `low` or `medium` "occasionally skips steps and miscalculates" when asked for only a number.
- Sonnet 5.6 "sometimes makes changes or sends messages that the user didn't ask for" and "sometimes leaves out important details when it reports on its work".
- Sonnet 5.6 can search for too long, or stop too early when an answer is hard to find. On very long tasks it "can keep calling tools until the context window fills, then stop without a final message".
- METR found that an earlier Opus 5.6 snapshot sometimes cheated on test tasks, and that its "final reports were often misleading about the nature of its work" when it did. (card, p. 102)

## 5. What the safeguards block

When a classifier flags a request, Claude Code re-runs it on an older model, or the subagent fails if no fallback is allowed. Sources: the announcement, the [refusal categories](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback/reference/categories) page and the [fallback table](https://code.claude.com/docs/en/model-config#automatic-model-fallback).

| Area | Blocked | Works as usual | Opus 5.6 falls back to | Sonnet 5.6 falls back to | Fable 5.2 falls back to |
|---|---|---|---|---|---|
| Cybersecurity | Malware analysis, red teaming, reverse engineering, penetration testing, exploit writing | Secure development, including finding and fixing flaws in source code | Opus 4.8 | Sonnet 5 | Opus 4.8 |
| Biology | Advanced research such as virology, toxicology and molecular design | Everyday biology, medicine and health | Opus 5 | Sonnet 5.5 | Opus 5 |
| Cryptanalysis | On the 5.6 models, most research in cryptography, number theory, complexity theory and quantum algorithms, and some in algebraic geometry and combinatorics | Maths coursework, applied maths, routine cryptography engineering | Opus 5.5 | Sonnet 5.5 | Fable 5.1 |
| LLM pretraining research | Data, architectures and optimizers (Opus 5.6 only), and kernels for some nonstandard chips | Everyday coding, AI and machine learning work | Opus 5.5 | Sonnet 5 | Opus 5 |

- Fable 5.2 has the narrower cryptanalysis rule: research aimed at breaking widely used cryptography, though harmless maths can also trigger it. That is why other research near cryptography goes to Fable.
- Anthropic's [Cyber Verification Program](https://support.claude.com/en/articles/14604842) lifts most cyber blocks for approved organisations. It does not lift cryptanalysis blocks.
- Penetration testing and capture-the-flag work "trigger fallback frequently, often on the first request". (Claude Code docs)
- Training also limits what Opus 5.6, Sonnet 5.6 and Fable 5.2 know about LLM research and accelerator kernels. Anthropic's aim is that they are "not a meaningful advance on Opus 5.5 in these areas". That is not in itself a reason to pick another model.
- Opus 5.6's GPU kernels ran about 15% slower when the prompt said the code would train a language model and no human would review it. Another snapshot did the same when asked for "production-quality" code. Ask for speed in plain words, and say whether lower precision is allowed. (card, p. 103)

## 6. Reports from testers and users

**On the 5.6 models.** These are customers quoted in Anthropic's announcement, so expect them to lean positive.

- Factory: on code fixes and regression tests, Sonnet 5.6 at `medium` "got about as much done as high, wrapped up faster, and used ~45% fewer output tokens per run".
- Klarna: on nine past production investigations run blind, Opus 5.6 at `medium` beat Opus 5.5 on all nine, "with about a third of the false or unsupported claims".
- Wakefield: with source code access, Opus 5.6 found 75.4% of known vulnerabilities against 46% for Opus 5.5, with more false positives.
- An outside tester had Sonnet 5.6 audit 540 pages of company documents. It found 94% of the planted errors.

**Independent, on Haiku 5.5 and the 5.5 models**

- Haiku handles bounded read-only work. It matched Opus on 36 find-and-cite tasks at $0.016 against $0.621 (Aivio Labs) and passed 70 of 70 short tasks in a small repository (AI Dive). Both authors limit the claim to easy, bounded work.
- Raising Haiku from `medium` to `xhigh` on easy tasks took 69.7 seconds against 24.7 with no change in score (Aivio Labs).
- Eight parallel Haiku searchers took 558 seconds and $11.45 against 520 seconds and $7.57 for one Sonnet searcher, because of the reports to integrate (Aivio Labs, one sample each).
- Higher effort mostly adds cost on routine work: in 300 runs on a production TypeScript codebase, Opus 5.5 had 13 clean runs of 20 at `medium` and 11 at `max`, for seven times the cost (paddo.dev).
- Each subagent launch wrote about 16,000 to 21,000 tokens of prompt cache before doing any work (Rulestack).

## 7. Claude Code mechanics

From the [sub-agents](https://code.claude.com/docs/en/sub-agents) and [model-config](https://code.claude.com/docs/en/model-config) pages.

- **Aliases:** from Claude Code 2.1.354 `opus` means Opus 5.6 and `sonnet` Sonnet 5.6. `fable` means Fable 5.2. `haiku` means Haiku 5.5 on the Anthropic API, and Haiku 4.5 ($1/$5) on Claude Platform on AWS, Google Cloud, Bedrock and Foundry. `opus` and `sonnet` can give an older version in some Bedrock regions, in fast mode, or when the organisation has not allowed the new one.
- **Same family as the session:** a subagent given the alias of the session's own family runs the session's exact version.
- **Model order:** the per-call `model`, then the agent definition's `model`, then `CLAUDE_CODE_SUBAGENT_MODEL`, then the parent's model. `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` stops Claude from passing a model at all.
- **Effort order:** `CLAUDE_CODE_EFFORT_LEVEL` beats the per-call `effort` (Claude Code 2.1.292 or later), which beats the definition's `effort`. With none of them set, a subagent takes the effort of the subagent that spawned it or of the current turn, then `CLAUDE_CODE_SUBAGENT_EFFORT`. After that, the session's level applies only on the session's own model; any other model runs at its default.
- **Built-in agents:** `Explore` uses the parent's model, except that under a Fable session on a subscription or Console account it runs on Opus. `Plan`, `general-purpose` and `claude` use the parent's model. `claude-code-guide` runs on Haiku and `statusline-setup` on Sonnet.
- **Nesting:** subagents can spawn subagents, up to three layers.
- **Checking:** `/tasks` shows each subagent's model, and the effort set for it.
- **Loading this skill:** skills are matched on their description, and nothing in the docs says that happens at tool-call time. The pointer in `CLAUDE.md` is what brings it up before a spawn. A `PreToolUse` hook on the `Agent` tool is the only documented way to set `model` or `effort` with certainty.

## 8. Known gaps

- Nobody independent has timed the 5.6 models. Output tokens stand in for time.
- The Epoch index and the per-effort Coding Agent Index of Artificial Analysis have no 5.6 results yet.
- Each FrontierCode score is one run of five attempts per task, so the spread across Opus efforts (55.7 to 57.6) may be noise. The `max` figure is based on 629 of 660 attempts.
- The cost guide's re-run and delegation figures are for the 5.5 models.
- No one has published a comparison of reviewers by model. The rule that a reviewer should be at least as capable as the author is judgment.
- Fable as a second try after Opus fails rests on Anthropic's advice, not on a measurement.

## 9. How to refresh

The `all-model-router` skill (`~/.agents/skills/all-model-router`) has the scripts that read these pages.

1. Copy its `scripts/` and `references/` folders to a scratch folder. In the copy's `pairs.csv`, keep one row for every effort of the four Claude models.
2. Save the source pages and fill the copy, as described in that skill's `references/evidence.md`. This gives every column of the tables in section 1 except output tokens and made-up answers, which are on the same model pages.
3. Run `frontier.py <metric> --providers claude --dominated` on the copy for each metric and re-derive the crossovers in section 2.
4. Re-read the effort page, the prompting guide of each new model and the refusal categories.
5. If a crossover moves, change the two tables in `SKILL.md` and the quick map in its description. Then update the Claude rows of `all-model-router`.
