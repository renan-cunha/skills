# Evidence behind the all-model router

Snapshot of 2026-12-21, for Claude Opus 5.6, Sonnet 5.6, Fable 5.2 and Haiku 5.5, the GPT-6 family up to GPT-6.3 Astra, and Gemini 4 Neon, Carbon, Hydrogen and the Flash-Lite models. Recheck when a provider releases a model or changes a price: one new model can move every rung.

## Contents

1. [Sources](#1-sources)
2. [Which pairs are compared](#2-which-pairs-are-compared)
3. [Method](#3-method)
4. [General work: Intelligence Index against cost](#4-general-work-intelligence-index-against-cost)
5. [Coding](#5-coding)
6. [Office work, documents, science and facts](#6-office-work-documents-science-and-facts)
7. [Epoch Capabilities Index and Remote Labor Index against price](#7-epoch-capabilities-index-and-remote-labor-index-against-price)
8. [What the ladder takes from this](#8-what-the-ladder-takes-from-this)
9. [Kinds of work that leave the ladder](#9-kinds-of-work-that-leave-the-ladder)
10. [Known gaps](#10-known-gaps)
11. [How to refresh](#11-how-to-refresh)

## 1. Sources

All were read on 2026-12-21.

- **Artificial Analysis, Intelligence Index v5.1.** Each model's own page, such as [Opus 5.6](https://artificialanalysis.ai/models/claude-opus-5-6). For each effort it gives the index, the mean API cost and minutes per benchmark task, token prices and the component scores. [Nine evaluations](https://artificialanalysis.ai/methodology/intelligence-benchmarking) count in four equal parts: knowledge work, coding, science and general knowledge. Scores from index v5.0 and earlier are not comparable.
- **Artificial Analysis, Coding Agent Index v2.1.** The [coding agents page](https://artificialanalysis.ai/agents/coding-agents). It runs each model inside its maker's own agent (Claude Code, Codex, Antigravity CLI) on FrontierCode-AA 2.0, Terminal-Bench 4.1 and SWE-Atlas-QnA-AA, weighted equally, and gives the mean cost and wall time per task.
- **Cognition, FrontierCode 2.0.** The [leaderboard](https://cognition.com/frontiercode). 132 tasks written by the maintainers of the repositories they come from, each model in its maker's own agent. The question it scores is "would the maintainer actually merge this PR?"
- **Cursor, CursorBench 4.1.** The [leaderboard](https://cursor.com/cursorbench). It uses "ambiguous, multi-file tasks from real Cursor sessions", run in Cursor's agent. Cursor warns that small differences may not be statistically meaningful.
- **Zapier, AutomationBench 1.5.** The [leaderboard](https://zapier.com/benchmarks). 100 office tasks, each inside a simulated company with 47 apps, run five times. The score is the share of tasks solved all five times.
- **Epoch AI, Epoch Capabilities Index (ECI).** The [scores with credible intervals](https://epoch.ai/data/eci_scores.csv), credited to Epoch AI under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). One score per model, combined from several dozen benchmarks.
- **Scale AI and the Center for AI Safety, Remote Labor Index (RLI).** The [leaderboard](https://labs.scale.com/leaderboard/rli). The share of 240 freelance projects that an agent finishes at least as well as the human professional did, judged by people. The score of Opus 5.6 is not on the leaderboard yet. Scale AI ran it and Anthropic published it in the [system card](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card) (p. 249).
- **What each provider blocks.** Anthropic's [announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6), OpenAI's [system card for GPT-6.3 Astra](https://deploymentsafety.openai.com/gpt-6-3-astra), and the refusals counted by the Coding Agent Index and by the [Artificial Analysis Cyber Index](https://artificialanalysis.ai/evaluations/artificial-analysis-cyber-index).

## 2. Which pairs are compared

Only the 37 model and effort pairs that at least one provider router recommends: 12 from `claude-model-router`, 15 from `chatgpt-model-router` and 10 from `gemini-model-router`. [pairs.csv](pairs.csv) lists each one with the router it comes from and the job that router gives it. [models.csv](models.csv) has the token prices and the scores that come one per model.

Where this file and a provider router disagree on a number, this file is the later reading. The ChatGPT and Gemini routers quote index v5.0, so their scores cannot be set beside the ones here.

Three efforts outside the list are efficient on the general index: `gpt-6.1-terra` / `high` (37.9 for $0.31), `gpt-6.3-astra` / `low` (38.6 for $0.41) and `gpt-6.1-terra` / `xhigh` (41.1 for $0.46). All three score well below `gpt-6.2-sol` / `medium` (47.9 for $0.47), so no rung would change.

## 3. Method

A pair is **efficient** on a benchmark when no other pair costs the same or less and scores the same or more, with one of the two strictly better. Each benchmark is judged on its own, so different score scales are never added together.

The price that goes with each benchmark is the best measure available of what a run costs:

- **Its own measured cost** for the Intelligence Index, its coding quarter, the Coding Agent Index, FrontierCode, CursorBench and AutomationBench. It is the mean API cost of one task for that exact pair.
- **The cost of the whole suite, as a stand-in,** for a single test inside it. Long file projects, science, facts and PDF questions take the cost of the Intelligence Index, and repository questions that of the Coding Agent Index. Office documents are not part of the index and also take its cost.
- **Two readings for ECI and RLI,** which give one score per model and no cost. The **measured** reading is the Artificial Analysis cost per task at the effort that was tested, or at the model's top effort when the source does not say. The **list** reading is token prices alone, for 10,000 fresh input tokens and 2,000 output tokens. Where the two disagree the measured reading wins, because models spend very different numbers of tokens on the same task.

In `pairs.csv` every score except the general index is kept to one decimal, so a smaller gap counts as a tie.

The dollar figures are API prices. They rank the pairs. They do not predict a bill or a subscription allowance.

## 4. General work: Intelligence Index against cost

| Provider | Pair | Index | USD | Minutes | Result |
|---|---|---|---|---|---|
| OpenAI | `gpt-6-luna` / `low` | 8.92 | $0.005 | 0.5 | **efficient** |
| OpenAI | `gpt-6-luna` / `medium` | 16.28 | $0.05 | 3.0 | **efficient** |
| OpenAI | `gpt-6.1-terra` / `low` | 25.02 | $0.08 | 1.6 | **efficient** |
| Claude | `haiku` / `low` | 17.17 | $0.18 | 2.9 | beaten by `gpt-6.1-terra` / `low` |
| OpenAI | `gpt-6.1-terra` / `medium` | 33.70 | $0.20 | 4.1 | **efficient** |
| OpenAI | `gpt-6.2-sol` / `low` | 35.91 | $0.22 | 2.1 | **efficient** |
| Gemini | `gemini-4-hydrogen` / `low` | 22.03 | $0.41 | 1.4 | beaten by `gpt-6.1-terra` / `low` |
| Claude | `haiku` / `medium` | 22.10 | $0.46 | 5.1 | beaten by `gpt-6.1-terra` / `low` |
| OpenAI | `gpt-6.2-sol` / `medium` | 47.89 | $0.47 | 4.1 | **efficient** |
| Claude | `sonnet` / `low` | 45.92 | $0.55 | not timed | beaten by `gpt-6.2-sol` / `medium` |
| OpenAI | `gpt-6.2-sol` / `high` | 51.06 | $0.65 | 5.8 | **efficient** |
| Claude | `sonnet` / `medium` | 49.07 | $0.73 | not timed | beaten by `gpt-6.2-sol` / `high` |
| OpenAI | `gpt-6.2-sol` / `xhigh` | 51.79 | $0.73 | 6.7 | **efficient** |
| Gemini | `gemini-4-hydrogen` / `medium` | 35.98 | $0.90 | 3.7 | beaten by `gpt-6.2-sol` / `medium` |
| Gemini | `gemini-4-neon` / `low` | 38.80 | $1.02 | 3.4 | beaten by `gpt-6.2-sol` / `medium` |
| OpenAI | `gpt-6.2-sol` / `max` | 53.81 | $1.14 | 11.1 | **efficient** |
| OpenAI | `gpt-6.3-astra` / `medium` | 53.68 | $1.20 | 2.9 | beaten by `gpt-6.2-sol` / `max` |
| Claude | `sonnet` / `high` | 54.25 | $1.40 | not timed | **efficient** |
| Claude | `opus` / `low` | 58.71 | $1.42 | not timed | **efficient** |
| Claude | `opus` / `medium` | 58.91 | $1.58 | not timed | **efficient** |
| Claude | `opus` / `high` | 61.20 | $2.12 | not timed | **efficient** |
| Gemini | `gemini-4-hydrogen` / `high` | 46.77 | $2.17 | 8.1 | beaten by `gpt-6.2-sol` / `medium` |
| Gemini | `gemini-4-neon` / `medium` | 50.51 | $2.18 | 7.4 | beaten by `gpt-6.2-sol` / `high` |
| OpenAI | `gpt-6.3-astra` / `high` | 57.64 | $2.39 | 5.0 | beaten by `opus` / `low` |
| Claude | `sonnet` / `xhigh` | 57.40 | $2.80 | not timed | beaten by `opus` / `low` |
| Claude | `opus` / `xhigh` | 61.99 | $3.35 | not timed | **efficient** |
| OpenAI | `gpt-6.3-astra` / `xhigh` | 58.93 | $3.37 | 7.4 | beaten by `opus` / `high` |
| Gemini | `gemini-4-neon` / `high` | 56.83 | $4.39 | 13.3 | beaten by `opus` / `low` |
| Gemini | `gemini-4-neon` / `xhigh` | 59.10 | $7.52 | 20.0 | beaten by `opus` / `high` |
| OpenAI | `gpt-6.3-astra` / `max` | 61.46 | $8.06 | 16.0 | beaten by `opus` / `xhigh` |
| Gemini | `gemini-4-carbon` / `high` | 55.12 | $8.80 | 23.9 | beaten by `opus` / `low` |
| Claude | `fable` / `high` | 58.05 | $11.00 | 18.4 | beaten by `opus` / `low` |
| Claude | `opus` / `max` | 64.82 | $11.37 | not timed | **efficient** |

Four pairs have no result on this version of the index: `gpt-6.1-sol` / `max`, `gpt-6.2-astra` / `xhigh` and the two Flash-Lites. Artificial Analysis has not published times for the 5.6 models.

Fifteen of the 33 measured pairs are efficient, nine from OpenAI and six from Claude.

- **Up to a score of about 54, OpenAI.** `gpt-6.1-terra` / `medium` scores 34 for $0.20, where `haiku` / `medium` scores 22 for $0.46 and `gemini-4-hydrogen` / `low` 22 for $0.41. `gpt-6.2-sol` / `medium` scores 48 for $0.47, where `sonnet` / `medium` scores 49 for $0.73 and `gemini-4-neon` / `low` 39 for $1.02.
- **From about 58 up, Opus.** `opus` / `low` scores 58.7 for $1.42 and `opus` / `high` 61.2 for $2.12. `gpt-6.3-astra` / `high` scores 57.6 for $2.39, `gemini-4-neon` / `xhigh` 59.1 for $7.52 and `fable` / `high` 58.1 for $11.00.
- **Where the two meet.** `gpt-6.2-sol` / `xhigh` scores 51.8 for $0.73. Twice that price buys `opus` / `low`, seven points higher. In between are `gpt-6.2-sol` / `max` (53.8 for $1.14, at 11 minutes a task) and `sonnet` / `high`, which is efficient by one cent (54.2 for $1.40).
- **Speed.** `gpt-6.3-astra` / `medium` loses to `gpt-6.2-sol` / `max` by 0.1 points and 5% of the price, and takes 2.9 minutes a task against 11.1. At `high` it takes 5.0 minutes, against 13.3 for `gemini-4-neon` / `high` and 18.4 for `fable` / `high`.

With one provider closed, the efficient pairs are, cheapest first:

- **OpenAI closed:** `haiku` / `low`, `gemini-4-hydrogen` / `low`, `haiku` / `medium`, `sonnet` / `low`, `medium`, `high`, `opus` / `low`, `medium`, `high`, `xhigh`, `max`.
- **Claude closed:** `gpt-6-luna` / `low`, `medium`, `gpt-6.1-terra` / `low`, `medium`, `gpt-6.2-sol` / `low`, `medium`, `high`, `xhigh`, `max`, `gpt-6.3-astra` / `high`, `xhigh`, `gemini-4-neon` / `xhigh`, `gpt-6.3-astra` / `max`.
- **Gemini closed:** the same as with all three open.

## 5. Coding

Three boards, each with its own cost per task. Bold marks an efficient pair and a dash a pair the board has not run. The coding quarter is the coding part of the Intelligence Index (FrontierCode-AA 2.0 and Terminal-Bench 4.1).

| Provider | Pair | Coding quarter | FrontierCode | CursorBench |
|---|---|---|---|---|
| Claude | `haiku` / `low` | 9.9 · $0.22 | **10.6** · $0.07 | **27.8** · $0.08 |
| Claude | `haiku` / `medium` | 15.7 · $0.45 | 14.1 · $0.10 | 34.2 · $0.17 |
| Claude | `sonnet` / `low` | 45.1 · $0.56 | **42.1** · $0.48 | **48.5** · $0.72 |
| Claude | `sonnet` / `medium` | **49.8** · $0.74 | **46.6** · $0.59 | **51.1** · $0.92 |
| Claude | `sonnet` / `high` | 54.3 · $1.34 | **49.5** · $0.96 | 53.7 · $1.57 |
| Claude | `sonnet` / `xhigh` | 55.3 · $2.35 | 52.1 · $1.61 | 57.0 · $2.57 |
| Claude | `opus` / `low` | **58.5** · $1.32 | **56.2** · $1.28 | **58.9** · $2.27 |
| Claude | `opus` / `medium` | 58.2 · $1.42 | 56.0 · $1.35 | 58.6 · $2.56 |
| Claude | `opus` / `high` | **59.0** · $1.89 | 55.7 · $1.82 | **61.0** · $3.25 |
| Claude | `opus` / `xhigh` | **59.4** · $3.24 | **57.6** · $3.12 | 60.9 · $4.62 |
| Claude | `opus` / `max` | **59.8** · $12.18 | 56.0 · $12.68 | 63.9 · $15.62 |
| Claude | `fable` / `high` | 53.5 · $11.17 | 46.2 · $8.40 | 56.5 · $10.51 |
| OpenAI | `gpt-6-luna` / `low` | **1.3** · $0.007 | **4.0** · $0.02 | **15.6** · $0.02 |
| OpenAI | `gpt-6-luna` / `medium` | **8.7** · $0.07 | **16.1** · $0.09 | **25.5** · $0.07 |
| OpenAI | `gpt-6.1-terra` / `low` | **20.8** · $0.11 | - | **34.9** · $0.17 |
| OpenAI | `gpt-6.1-terra` / `medium` | **33.4** · $0.26 | - | **43.6** · $0.37 |
| OpenAI | `gpt-6.2-sol` / `low` | **34.0** · $0.27 | **33.1** · $0.40 | **38.4** · $0.36 |
| OpenAI | `gpt-6.2-sol` / `medium` | **46.3** · $0.55 | 38.3 · $0.69 | **50.5** · $0.79 |
| OpenAI | `gpt-6.2-sol` / `high` | **47.4** · $0.70 | 39.7 · $0.88 | **53.0** · $1.06 |
| OpenAI | `gpt-6.2-sol` / `xhigh` | 47.7 · $0.85 | 39.8 · $0.98 | **53.8** · $1.23 |
| OpenAI | `gpt-6.2-sol` / `max` | 50.7 · $1.30 | 43.8 · $1.29 | **57.3** · $1.67 |
| OpenAI | `gpt-6.1-sol` / `max` | - | 39.6 · $1.03 | 45.2 · $1.13 |
| OpenAI | `gpt-6.2-astra` / `xhigh` | - | 44.1 · $4.29 | **63.1** · $6.44 |
| OpenAI | `gpt-6.3-astra` / `medium` | **51.1** · $1.21 | 35.3 · $1.34 | 56.5 · $1.86 |
| OpenAI | `gpt-6.3-astra` / `high` | 52.6 · $2.49 | 39.3 · $2.22 | **62.1** · $4.27 |
| OpenAI | `gpt-6.3-astra` / `xhigh` | 53.5 · $3.49 | 43.9 · $2.89 | **64.4** · $6.49 |
| OpenAI | `gpt-6.3-astra` / `max` | 55.5 · $6.79 | 44.1 · $4.56 | **67.7** · $11.36 |
| Gemini | `gemini-4-hydrogen` / `low` | 8.2 · $0.63 | 10.5 · $0.35 | 23.9 · $0.28 |
| Gemini | `gemini-4-hydrogen` / `medium` | 30.2 · $1.21 | 28.2 · $0.90 | 46.4 · $1.28 |
| Gemini | `gemini-4-hydrogen` / `high` | 44.2 · $2.67 | 38.2 · $2.40 | 57.3 · $4.57 |
| Gemini | `gemini-4-neon` / `low` | 29.3 · $1.33 | 27.4 · $0.96 | 45.5 · $1.26 |
| Gemini | `gemini-4-neon` / `medium` | 44.2 · $2.62 | 38.2 · $2.17 | 57.7 · $3.07 |
| Gemini | `gemini-4-neon` / `high` | 51.4 · $4.92 | 46.2 · $4.38 | 63.7 · $6.54 |
| Gemini | `gemini-4-neon` / `xhigh` | 52.7 · $7.87 | 44.8 · $7.67 | **65.4** · $10.67 |
| Gemini | `gemini-4-carbon` / `high` | 50.8 · $11.23 | 42.6 · $5.06 | 61.5 · $8.52 |

- **Code a maintainer would merge (FrontierCode).** `sonnet` / `medium` scores 46.6 for $0.59, above every OpenAI and Gemini pair at any price. The best of those are `gemini-4-neon` / `high` (46.2 for $4.38) and `gpt-6.3-astra` / `max` (44.1 for $4.56). `opus` / `low` scores 56.2 for $1.28.
- **The coding quarter agrees at the top.** `opus` / `low` scores 58.5 for $1.32, and the best pair outside Claude is `gpt-6.3-astra` / `max` (55.5 for $6.79). Below it, `gpt-6.2-sol` / `medium` (46.3 for $0.55) and `sonnet` / `medium` (49.8 for $0.74) are both efficient.
- **CursorBench does not.** `gpt-6.2-sol` / `medium` (50.5 for $0.79) and `sonnet` / `medium` (51.1 for $0.92) are level there. The highest scores are `gpt-6.3-astra` / `max` (67.7 for $11.36), `gemini-4-neon` / `xhigh` (65.4 for $10.67) and `gpt-6.3-astra` / `xhigh` (64.4 for $6.49), ahead of `opus` / `max` (63.9 for $15.62).
- **Fable loses on all three.** At `high` it costs 4.6 to 8.5 times what `opus` / `low` does and scores lower.

### Coding Agent Index

| Agent | Pair | Index | USD | Minutes | Repository questions (SWE-Atlas) | Result |
|---|---|---|---|---|---|---|
| Codex | `gpt-6.2-sol` / `low` | 37.2 | $0.33 | 7.2 | 42.5 | **efficient** |
| Codex | `gpt-6.2-sol` / `medium` | 45.4 | $0.57 | 8.4 | 50.3 | **efficient** |
| Codex | `gpt-6.2-sol` / `high` | 47.5 | $0.76 | 10.6 | 50.5 | **efficient** |
| Codex | `gpt-6.2-sol` / `xhigh` | 49.8 | $0.90 | 12.6 | 51.3 | **efficient** |
| Codex | `gpt-6.3-astra` / `medium` | 50.0 | $1.05 | 8.1 | 46.8 | **efficient** |
| Codex | `gpt-6.2-sol` / `max` | 48.6 | $1.22 | 17.5 | 46.2 | beaten by `gpt-6.2-sol` / `xhigh` |
| Codex | `gpt-6.1-sol` / `max` | 52.2 | $1.51 | 21.9 | 59.9 | **efficient** |
| Codex | `gpt-6.3-astra` / `high` | 53.6 | $2.15 | 10.5 | 49.7 | **efficient** |
| Antigravity CLI | `gemini-4-hydrogen` / `high` | 50.4 | $2.24 | 19.8 | 54.6 | beaten by `gpt-6.1-sol` / `max` |
| Codex | `gpt-6.2-astra` / `xhigh` | 53.1 | $3.20 | 16.5 | 53.8 | beaten by `gpt-6.3-astra` / `high` |
| Codex | `gpt-6.3-astra` / `xhigh` | 53.6 | $3.35 | 14.4 | 52.4 | beaten by `gpt-6.3-astra` / `high` |
| Antigravity CLI | `gemini-4-neon` / `high` | 55.2 | $4.10 | 23.4 | 59.4 | **efficient** |
| Codex | `gpt-6.3-astra` / `max` | 55.3 | $6.20 | 22.7 | 55.1 | **efficient** |
| Antigravity CLI | `gemini-4-neon` / `xhigh` | 58.6 | $6.86 | 30.5 | 67.7 | **efficient** |
| Claude Code | `fable` / `high` | 58.2 | $7.51 | 31.3 | 61.8 | beaten by `gemini-4-neon` / `xhigh` |
| Antigravity CLI | `gemini-4-carbon` / `high` | 55.5 | $9.75 | 33.6 | 63.7 | beaten by `gemini-4-neon` / `xhigh` |

No 5.6 model has been run here yet. Among the others Codex is efficient at every step up to 54, and Neon has the highest score. `gpt-6.3-astra` / `xhigh` and `high` score the same within rounding.

**Refusals in these runs.** Artificial Analysis counts a refusal both when it ends the attempt and when another model finishes it. Fable 5.2 had 4.8% to 7.1% across its efforts, all finished by an older Claude model. GPT-6.3 Astra had 0.5% to 0.8% and GPT-6.2 Sol 0.5% to 2.2%, and each of those ended the attempt. Neon had none at `xhigh` and 0.4% at `high`. The words "Default Fallback" on Artificial Analysis's Claude rows mean the same setting: an older Claude model finishes a flagged request, which is also what Claude Code does by default.

## 6. Office work, documents, science and facts

| Provider | Pair | Office automation | Long file projects | Office documents | Science | Facts | PDF questions |
|---|---|---|---|---|---|---|---|
| Claude | `haiku` / `low` | 0% · $0.02 | **1109** | 1133 | 1.9 | 2.2 | 18.0 |
| Claude | `haiku` / `medium` | **2%** · $0.02 | **1361** | 1285 | 7.1 | 4.2 | 22.8 |
| Claude | `sonnet` / `low` | **43%** · $0.34 | 1428 | **1565** | 38.1 | **56.2** | 39.6 |
| Claude | `sonnet` / `medium` | 42% · $0.37 | 1496 | **1609** | 43.3 | **56.8** | 40.2 |
| Claude | `sonnet` / `high` | **46%** · $0.45 | 1605 | **1709** | 55.2 | **59.0** | 38.8 |
| Claude | `sonnet` / `xhigh` | 46% · $0.55 | 1666 | **1751** | 65.2 | 59.9 | 40.2 |
| Claude | `opus` / `low` | **53%** · $0.88 | **1616** | 1655 | 65.7 | **64.8** | 42.0 |
| Claude | `opus` / `medium` | **55%** · $0.91 | **1647** | 1655 | 62.4 | **65.1** | 41.0 |
| Claude | `opus` / `high` | **59%** · $0.97 | **1678** | 1682 | 71.9 | **66.2** | 42.2 |
| Claude | `opus` / `xhigh` | 56% · $1.12 | **1702** | 1717 | 72.9 | **67.5** | 41.8 |
| Claude | `opus` / `max` | **63%** · $1.95 | **1758** | **1766** | 77.6 | **68.8** | 42.0 |
| Claude | `fable` / `high` | 32% · $2.24 | 1672 | 1719 | 70.0 | 64.0 | 41.6 |
| OpenAI | `gpt-6-luna` / `low` | **1%** · $0.01 | **744** | **1043** | **1.0** | **-18.1** | **11.2** |
| OpenAI | `gpt-6-luna` / `medium` | 0% · $0.02 | **1096** | **1274** | **1.4** | **-13.6** | **26.6** |
| OpenAI | `gpt-6.1-terra` / `low` | **11%** · $0.09 | 1032 | 1207 | **7.6** | **22.9** | **37.0** |
| OpenAI | `gpt-6.1-terra` / `medium` | **17%** · $0.11 | **1193** | **1327** | **24.8** | **26.6** | **41.8** |
| OpenAI | `gpt-6.2-sol` / `low` | - | **1230** | - | **37.1** | 24.8 | 40.0 |
| OpenAI | `gpt-6.2-sol` / `medium` | - | **1492** | - | **60.5** | 34.2 | 41.2 |
| OpenAI | `gpt-6.2-sol` / `high` | - | **1536** | - | **67.6** | 38.3 | **42.8** |
| OpenAI | `gpt-6.2-sol` / `xhigh` | - | **1571** | - | 66.7 | 38.6 | **45.2** |
| OpenAI | `gpt-6.2-sol` / `max` | - | **1607** | 1549 | 67.6 | 40.4 | 44.8 |
| OpenAI | `gpt-6.1-sol` / `max` | 13% · $0.29 | - | - | - | - | - |
| OpenAI | `gpt-6.3-astra` / `medium` | 31% · $0.56 | 1486 | - | **73.3** | 40.6 | 45.2 |
| OpenAI | `gpt-6.3-astra` / `high` | 40% · $0.73 | 1644 | - | **78.1** | 43.1 | **45.8** |
| OpenAI | `gpt-6.3-astra` / `xhigh` | 45% · $0.89 | 1689 | - | **79.0** | 44.9 | **47.0** |
| OpenAI | `gpt-6.3-astra` / `max` | 45% · $1.18 | **1750** | - | **82.9** | 43.2 | **47.6** |
| Gemini | `gemini-4-hydrogen` / `low` | **19%** · $0.19 | 947 | - | 2.4 | **36.1** | 32.0 |
| Gemini | `gemini-4-hydrogen` / `medium` | 36% · $0.35 | 1295 | - | 15.2 | 41.9 | 41.8 |
| Gemini | `gemini-4-hydrogen` / `high` | 44% · $0.64 | 1496 | - | 41.4 | 43.7 | 41.8 |
| Gemini | `gemini-4-neon` / `low` | 43% · $0.47 | 1292 | - | 27.1 | 48.5 | 43.6 |
| Gemini | `gemini-4-neon` / `medium` | 45% · $0.75 | 1517 | - | 54.8 | 51.1 | 43.2 |
| Gemini | `gemini-4-neon` / `high` | 55% · $1.25 | 1627 | - | 65.7 | 53.8 | 42.0 |
| Gemini | `gemini-4-neon` / `xhigh` | **71%** · $2.15 | 1692 | - | 70.0 | 54.8 | 41.0 |
| Gemini | `gemini-4-carbon` / `high` | 45% · $4.52 | 1611 | 1733 | 64.8 | 53.5 | 41.2 |

- **Office automation:** AutomationBench, with its own cost per task.
- **Long file projects:** AA-Briefcase v1.1, Elo. Multi-week projects with thousands of source files.
- **Office documents:** GDPval-AA v2.1, Elo. 220 single work products such as reports, slides and spreadsheets, compared blind in pairs by a panel of judge models.
- **Science:** Terminal-Bench-Science 0.1, percent solved.
- **Facts:** AA-Omniscience v1.1, right answers minus wrong ones.
- **PDF questions:** GDP.pdf v1.1, percent of attempts on long PDFs that met every criterion.

The last five are set against the cost in section 4.

**What a fact question gets.** The shares are of all questions. The rest are partial answers or "I don't know".

| Pair | Right | Wrong | USD |
|---|---|---|---|
| `opus` / `low` | 74% | 9% | $1.42 |
| `sonnet` / `low` | 69% | 13% | $0.55 |
| `fable` / `high` | 77% | 13% | $11.00 |
| `gemini-4-neon` / `low` | 57% | 8% | $1.02 |
| `gemini-4-hydrogen` / `low` | 46% | 10% | $0.41 |
| `gpt-6.3-astra` / `high` | 63% | 20% | $2.39 |
| `gpt-6.2-sol` / `medium` | 59% | 25% | $0.47 |
| `gpt-6.1-terra` / `medium` | 47% | 21% | $0.20 |
| `haiku` / `medium` | 32% | 28% | $0.46 |

## 7. Epoch Capabilities Index and Remote Labor Index against price

| Model | Input / output per MTok | ECI [interval] | Remote Labor Index | Top effort | USD per task there |
|---|---|---|---|---|---|
| GPT-6.3 Astra | $8 / $40 | 174.8 [170.8 to 179.4] | not measured | max | $8.06 |
| Claude Fable 5.2 | $8 / $40 | 172.1 [168.9 to 175.9] | 41.3% at `high` | max | $32.63 |
| GPT-6.2 Astra | $8 / $40 | 171.1 [167.9 to 174.8] | not measured | max | not measured |
| Gemini 4 Neon | $3 / $15 | 170.9 [167.7 to 174.4] | 23.3% | xhigh | $7.52 |
| Gemini 4 Carbon | $4 / $20 | 169.6 [166.6 to 173.0] | 20.0% | high | $8.80 |
| GPT-6.2 Sol | $2 / $10 | 169.4 [166.4 to 172.8] | not measured | max | $1.14 |
| GPT-6.1 Sol | $2 / $10 | 168.0 [165.2 to 171.2] | not measured | max | not measured |
| GPT-6.1 Terra | $1 / $5 | 167.5 [164.7 to 170.8] | not measured | max | $1.08 |
| Gemini 4 Hydrogen | $1.5 / $7.5 | 165.6 [163.1 to 168.6] | 15.0% | xhigh | $3.61 |
| Claude Haiku 5.5 | $0.1 / $0.5 | 160.1 [158.0 to 162.3] | not measured | max | $2.28 |
| GPT-6 Luna | $0.1 / $0.5 | 156.8 [155.1 to 158.8] | not measured | max | $0.27 |
| Gemini 3.5 Flash-Lite | $0.3 / $2.5 | 145.6 [144.0 to 147.2] | not measured | as tested | not measured |
| Gemini 3.1 Flash-Lite | $0.25 / $1.5 | 144.3 [142.4 to 146.2] | not measured | as tested | not measured |
| Claude Opus 5.6 | $4 / $20 | not measured | 52.9% at `max` | max | $11.37 |
| Claude Sonnet 5.6 | $2 / $10 | not measured | not measured | max | $7.82 |

**ECI.** The intervals run 1.6 to 4.6 points to each side, so neighbours in this table are ties. No 5.6 model has a score.

- **Measured cost.** The efficient models are GPT-6 Luna, GPT-6.1 Terra, GPT-6.2 Sol, Gemini 4 Neon and GPT-6.3 Astra. Fable, Carbon, Hydrogen and Haiku are beaten. GPT-6.1 Sol, GPT-6.2 Astra and the Flash-Lites have no measured cost on this version of the index.
- **List price.** The efficient models are Claude Haiku 5.5, GPT-6.1 Terra, GPT-6.2 Sol, Gemini 4 Neon and GPT-6.3 Astra. Haiku and Luna have the same token prices and Haiku scores 3.2 points higher.

The two readings disagree on Haiku. Measured cost wins: at `max` it costs eight times what Luna does.

**RLI.** Opus 5.6 at `max` finished 52.9% of the projects (127 of 240), 12 points more than Fable 5.2 and more than twice as many as Neon. Hydrogen, Neon and Opus are efficient on both price readings. Fable is efficient on the measured one only, because it was run at `high`, which costs a little less than Opus at `max`. Hydrogen is there because it is the cheapest of the five models measured: no cheaper one has been run.

## 8. What the ladder takes from this

- **Rungs 1 to 5 are OpenAI pairs.** Every efficient pair under $1.40 on the general index is OpenAI's.
- **Rungs 6 to 8 are Opus.** The cheapest pair from another provider that matches `opus` / `medium` costs twice as much (`gpt-6.3-astra` / `xhigh`), and the only one that matches `opus` / `high` almost four times as much (`gpt-6.3-astra` / `max`). None matches `opus` / `xhigh`.
- **Rung 6 is `medium`, not `low`.** The two are level on the index and `medium` costs 11% more. It is where Anthropic says to start, it does better on long file projects (1647 against 1616), and Opus 5.5 lost 34 points at `low` on a defect search. `claude-model-router` has those sources.
- **Rung 8 ends at `max` for one kind of work.** It costs 3.4 times what `xhigh` does for 2.8 index points. The case for it is a long open-ended project, where Opus at `max` has the Remote Labor Index result above. Nobody has published that test at a lower effort.
- **Provider order when one is closed** comes from the frontiers recomputed without it (section 4). On rungs 1 to 5 it is OpenAI, Claude, Gemini. On rungs 6 to 8 it is Claude, OpenAI, Gemini.
- **Rung 8 with Claude closed is a close call for repository coding.** `gemini-4-neon` / `xhigh` leads the Coding Agent Index (58.6 against 55.3 for `gpt-6.3-astra` / `max`, at $6.86 against $6.20) and the repository questions inside it (67.7 against 55.1). Astra leads CursorBench (67.7 against 65.4) and the coding quarter (55.5 against 52.7), and FrontierCode is level. Neon goes first because the Coding Agent Index covers the most kinds of repository work: code changes, terminal tasks and questions about the codebase. For other work on this rung Astra goes first: at `xhigh` it is level with Neon on the general index for less than half the cost.

Models with no first pick on the ladder:

- **Sonnet 5.6** is Claude's own pick for rungs 3 and 4, and the first pick for three kinds of work in section 9.
- **Haiku 5.5** is Claude's own pick for rungs 1 and 2. It is efficient at `low` on short coding tasks (FrontierCode and CursorBench). On the long tasks of the general index Terra does more for less.
- **Gemini 4 Neon** is Gemini's own pick from rung 4 up, and a first pick for some security and automation work.
- **Gemini 4 Hydrogen and Gemini 3.5 Flash-Lite** are Gemini's own picks for the cheap rungs.
- **Claude Fable 5.2** is used only on Claude alone: for research maths near cryptography, and for one more try when `opus` / `xhigh` has failed.
- **GPT-6.1 Sol** keeps one job, questions about a repository. **GPT-6.2 Astra** keeps one, factual recall on OpenAI alone.
- **Gemini 4 Carbon** has no place: `gemini-4-neon` / `high` scores more for half the price. **Gemini 3.1 Flash-Lite** has none either: `gpt-6-luna` has cheaper tokens and scores 12.5 points more on ECI.

## 9. Kinds of work that leave the ladder

- **Code you will merge.** On rung 4, `sonnet` / `medium` scores 46.6 on FrontierCode for $0.59, against 38.3 for $0.69 for the ladder's Sol. On rung 5, `opus` / `low` scores 56.2 for $1.28, against 39.7 and 39.8 for the two Sol picks. On CursorBench the rung 4 pair is level, so Sol stays the pick for code that only has to pass a check.
- **Chores across business apps.** `sonnet` / `low` solves 43% of the tasks every time for $0.34, and `gemini-4-neon` / `low` the same for $0.47. `opus` / `high` reaches 59% for $0.97 and `gemini-4-neon` / `xhigh` 71% for $2.15, the highest of all. GPT-6.3 Astra stops at 45% and GPT-6.2 Sol has not been run on version 1.5. Zapier adds that models "often report success when they've failed".
- **Science and terminal analysis.** `gpt-6.3-astra` scores 73 at `medium` for $1.20, 78 at `high` and 83 at `max`. `opus` / `high` scores 72 for $2.12. `gpt-6.2-sol` / `high` scores 68 for $0.65.
- **Office documents from a clear brief.** `sonnet` / `high` scores 1709 for $1.40 and `xhigh` 1751 for $2.80. Opus scores less at the same efforts for more money (1682 and 1717). When the work spans many source files Opus is ahead: 1647 at `medium`, against 1605 for `sonnet` / `high` and 1607 for `gpt-6.2-sol` / `max`.
- **Questions answered from long PDFs.** `gpt-6.1-terra` / `medium` scores 41.8 for $0.20, level with every Opus effort. The best result is 47.6 for $8.06.
- **Factual recall where a wrong guess is costly.** `opus` / `low` knows almost as much as Fable and guesses less (section 6). Gemini models decline more often than they guess. On OpenAI alone the ChatGPT router uses `gpt-6.2-astra` / `xhigh`, which had 67% right and 19% wrong when read on 2026-12-13.
- **Deep questions about a repository (SWE-Atlas).** `gpt-6.1-sol` / `max` scores 59.9 for $1.51 and `gemini-4-neon` / `xhigh` 67.7 for $6.86. No 5.6 model has a result.
- **Security.** Three things decide it:
  - Opus 5.6 and Sonnet 5.6 may find and fix flaws in source code. They block malware analysis, red teaming, reverse engineering, penetration testing and exploit writing.
  - OpenAI's default limits on GPT-6.3 Astra cover "scaled agentic vulnerability research and chained exploit development". Its Daybreak programme loosens them for approved organisations.
  - The Cyber Index tests defensive work only. GPT-6.2 Sol, GPT-6.2 Astra and Opus 5.5 declined 0% to 14% of the tasks in its two tests of finding and patching flaws, and 98% to 100% in the one that also asks for the crash to be reproduced. It has no Gemini model, no 5.6 model and no GPT-6.3 Astra.

  So finding and fixing goes to Opus, and authorised work that has to reproduce or validate an attack goes to Neon. Neon had almost no refusals in the coding runs of section 5, and Google reports it first among its own models on SEC-bench Pro (90.5%), CWE-bench v2 (70.7%) and WebExploitBench (51.3%), figures carried over from the Gemini router's evidence. No source compares the three providers on one security test, so this rests on less than the other picks.
- **Research maths near cryptography.** The 5.6 models block most research in cryptography, number theory, complexity theory and quantum algorithms. OpenAI's system card for Astra names no limit there. `gpt-6.3-astra` / `high` comes within half a point of `fable` / `high` on the general index for about a fifth of the price, and beats it on science (78 against 70). On Claude alone it is Fable, whose rule is narrower: research aimed at breaking widely used cryptography, though harmless maths can also trigger it.
- **Advanced biology.** Claude blocks research such as virology, toxicology and molecular design. OpenAI restricts "certain assistance with dual-use laboratory work" on Astra. Google's limits were not checked.
- **Research on pretraining language models.** Opus 5.6 hands work on "pretraining data, tokenizers, architectures, optimizers, and scaling" to Opus 5.5, so the pick would not be the model that runs. Anthropic says this is not meant to touch general coding, traditional machine learning, fine-tuning or reinforcement learning.
- **Accelerator kernels.** Anthropic limited what Opus 5.6, Sonnet 5.6 and Fable 5.2 learned about them. No test compares the providers.

## 10. Known gaps

- **The 5.6 models are new.** They have no ECI score, no Coding Agent Index run, no repository-question result and no published times.
- **Four pairs have no result on index v5.1** (section 4). They are listed because their routers recommend them.
- **Gemini Helium is missing.** It came out on 2026-12-18, after the Gemini router's last reading, so no router recommends it and it is not in the tables. It would not change a first pick on the ladder: on the general index and on the coding quarter an OpenAI or Claude pair beats every effort. It would change the Gemini column. At `low` it scores 25.1 for $0.21, against 22.0 for $0.41 for `gemini-4-hydrogen` / `low`. At `medium` it scores 39.9 for $0.91, against 38.8 for $1.02 for `gemini-4-neon` / `low`. It is also efficient on some single tests, such as business chores (52% at `xhigh` for $0.83) and long file projects (1753 at `xhigh` for $3.80). The Gemini router has to rate it first.
- **The coding boards disagree.** FrontierCode and the coding quarter put Opus well ahead. CursorBench puts Astra and Neon ahead at the top. Each FrontierCode score is one run of five attempts per task, so the spread across Opus efforts may be noise.
- **The RLI runs were not identical.** Opus 5.6 ran at `max` with compaction at 250,000 tokens, and earlier Claude models at `high` with a 200,000-token window. RLI covers five of the fifteen models and none of OpenAI's current ones.
- **ECI and RLI give one score per model.** They cannot say which effort to use.
- **Office documents are judged by models,** not by people.
- **Cognition's Fable costs look like its older price.** At today's price they would be a fifth lower. Fable loses either way.
- **Subscriptions are not API bills.** A plan's allowance can make a pair that looks expensive here free at the margin, and the reverse.
- **Benchmark tasks are not the user's tasks.** Where results on the user's own work disagree with these means, the user's results win.
- **The cross-provider reviewer rule** has no measurement behind it for these models.

## 11. How to refresh

1. Read the three provider routers for changes to their picks. Add or remove rows in [pairs.csv](pairs.csv) to match, with `provider`, `model`, `effort`, `source` and `role` filled in and the measured columns empty. A new model also needs a row in [models.csv](models.csv): its `name` as the sources print it, its `api_id` (the page addresses are built from it) and its `top_effort`.
2. Save the source pages in a new empty folder outside the skill. From the skill directory:

   ```bash
   folder=$(mktemp -d)
   python3 -I -B scripts/refresh.py --urls | while IFS=$'\t' read -r name url; do
     curl -fsSL --compressed --retry 2 -A "Mozilla/5.0" -o "$folder/$name" "$url" || echo "FAILED $name"
   done
   ```

3. Run `python3 -I -B scripts/refresh.py "$folder"`. It rewrites the measured columns of both files. `MISSING` marks a row with no match on the pages. It is left blank, so an old number never passes for a new one. `KEPT` marks an RLI score entered by hand from another source. The script replaces it as soon as the leaderboard lists the model. Check `rli_effort` when it does.
4. Check that the versions on the pages are still the ones in section 1. A new index version makes the old scores useless for comparison.
5. Run `python3 -I -B scripts/frontier.py general --dominated`, then the same for every other metric (`--help` lists them), and again with `--providers` for each two providers.
6. Where a frontier moved, change the tables, the kinds of work and the examples in `SKILL.md`, the quick map in its description, and the sections above. Write the tables here from the CSV files with a small script, not by hand. Change the date in both files.

Three things are not in the CSV files and have to be read again: the right and wrong shares in section 6 (`omniscienceAccuracy` and `omniscienceHallucinationRate` on the model pages, where wrong is the second times one minus the first), the refusal rates in section 5, and what each provider blocks.

The pages keep their data as JSON inside script chunks. If `refresh.py` finds no rows after a site redesign, the field names it reads are the place to look: `intelligenceIndex`, `intelligenceIndexCostPerTask` and `intelligenceIndexTimePerTask` on the model pages, `indexScore`, `mean.costUsd` and `mean.agentWallTimeSec` on the coding agents page, `new_score` and `cost` on FrontierCode. CursorBench is read from its table and AutomationBench from the labels of its chart.
