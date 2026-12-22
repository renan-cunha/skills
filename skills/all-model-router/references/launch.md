# Passing the pick to a worker

How to give a worker the model and effort you chose, for each provider, from its own host and from another host. The read-only command-line forms were each run: on 2026-12-21 with Claude Code 2.1.354, and on 2026-12-13 with Codex CLI 0.177.4 and Antigravity CLI (`agy`) 1.5.30. The options that let a worker edit files come from each tool's help and were not run. Flags change between versions: check `--help` when a command is refused.

## Contents

1. [Claude models](#1-claude-models)
2. [OpenAI models](#2-openai-models)
3. [Gemini models](#3-gemini-models)
4. [Workers on another provider's command line](#4-workers-on-another-providers-command-line)

## 1. Claude models

**From Claude Code (the Agent tool).** Pass both `model` and `effort` on every call.

- `model` takes an alias only: `haiku`, `sonnet`, `opus` or `fable`. `opus` and `sonnet` mean Opus 5.6 and Sonnet 5.6 from Claude Code 2.1.354 on. In a session on an older Opus or Sonnet, the alias of that family means the session's own version.
- An unset `model` inherits the parent's model. The one difference is `Explore`, which usually runs on Opus when the parent runs on Fable.
- An unset `effort` on a model other than the parent's falls back to that model's default (`medium` in Claude Code), not to the session's effort.
- Custom agents in `.claude/agents/*.md` take `model` and `effort` in their frontmatter.

Cases where the call's `model` is ignored or should be left out:

- **`fork` subagents** always run on the parent model. Omit both parameters.
- **Agent types that pin their own model** (`claude-code-guide`, `statusline-setup`, a custom agent with a stated purpose) already carry a deliberate choice. Omit both parameters unless the task is plainly harder than that agent's usual work.
- **Environment overrides.** `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` blocks the per-call `model`, and `CLAUDE_CODE_EFFORT_LEVEL` beats the per-call `effort`. If a subagent visibly ran on a different model than you asked for, tell the user.
- **Bedrock, Google Cloud, Foundry and Claude Platform on AWS.** `haiku` means Haiku 4.5 there, at ten times the price of Haiku 5.5, so start at `sonnet` / `low`. Where an alias points to an older model than you want, use an agent definition with the full model ID (`claude-sonnet-5-6`, `claude-opus-5-6`, `claude-fable-5-2`).

**From another host.**

```sh
claude -p "<brief>" --model opus --effort high --no-session-persistence
```

- Add `--tools "Read,Grep,Glob"` for a read-only worker, or `--tools ""` when the brief carries everything.
- A worker that must edit files needs `--permission-mode acceptEdits`. A headless run cannot approve its own edits.
- Add `--output-format json` to get the result together with the model that actually ran (`modelUsage`) and the cost.
- Efforts are `low`, `medium`, `high`, `xhigh` and `max`.

## 2. OpenAI models

**From Codex.**

1. Check `list_agent_models` or its equivalent once per session and after availability changes. If a pick is missing, take the next provider in the order from the skill's Step 4, and tell the user when a model they named is unavailable.
2. For `collaboration.spawn_agent` pass `fork_turns="none"`, `model` and `reasoning_effort` every time. A full-history fork inherits the parent and rejects overrides.
3. Custom agent TOML uses `model` and `model_reasoning_effort`. Check for pinned settings before overriding.

Stay on Standard speed. The Fast and Ultrafast tiers return the same score for two to six times the cost. Leave out `ultra` (not measured) and `persistent` (it scored below `gpt-6.3-astra` / `max` at three times the cost) unless the user names them.

**From another host.**

```sh
codex exec -m gpt-6.3-astra -c model_reasoning_effort='"high"' \
  --sandbox read-only --skip-git-repo-check --ephemeral --color never \
  -C <directory> -o <answer file> "<brief>" < /dev/null
```

- `--sandbox workspace-write` lets the worker edit files under `-C`. Keep `read-only` for research and review.
- The answer lands in the `-o` file. The log on standard output opens with the model, the effort and the sandbox the run actually used: read those three lines.
- Model IDs are `gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6.2-sol`, `gpt-6.2-astra` and `gpt-6.3-astra`.

## 3. Gemini models

**From Antigravity.** How the pick is passed depends on the tool:

- **`/swarm`** (the `swarm` tool, only inside an active or requested swarm): run `swarm(action="models", all=true)` to see the exact names on the board, such as `Gemini 4 Neon (Medium)`, then pass `model` in `swarm(action="add", ...)`. A worker with no `model` inherits the coordinator's model and effort.
- **`invoke_subagent` and `run_workflow`** take a tier and no effort: `flash_lite` (Gemini 3.5 Flash-Lite), `flash` (Gemini 4 Hydrogen), `pro` (Gemini 4 Neon) or `inherit` (the lead's exact model and effort). Map the pick to its tier and make up for the missing effort with a tighter brief. Avoid `inherit` from a Neon lead at `xhigh` unless the task is rung 8 work.
- **Gemini API, Gemini CLI subagents and custom agent `.md` files** take the model ID (`gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-4-neon`) and a `thinking_level`.

Limits on the thinking level:

- `minimal` works only on Flash-Lite. On a Gemini 4 model it returns `400 INVALID_ARGUMENT`: use `low`.
- `xhigh` exists on Hydrogen and Neon only.
- For offline API work, the Batch and Flex tiers halve token prices.

Forked swarm workers inherit the forked member's conversation and model. A custom agent that pins its own model keeps it unless the task is plainly harder or simpler than that agent's usual work.

**From another host.**

```sh
agy -p "<brief>" --model gemini-4-neon-xhigh --sandbox --print-timeout 1200s
```

- The model name carries the effort: `gemini-4-neon-low`, `-medium`, `-high`, `-xhigh`, and the same four for `gemini-4-hydrogen`. `agy models` prints the live list.
- `agy` does not offer Flash-Lite as a session model. Rung 1 on Gemini is reachable only as the `flash_lite` tier inside Antigravity or through the API.
- The worker sees the directory `agy` is started in. Give `--print-timeout` generously: Neon at `xhigh` averaged 20 minutes a task on the general benchmark.
- A worker that must edit files needs `--mode accept-edits`.

## 4. Workers on another provider's command line

A worker launched through another provider's command line is a separate program with its own sign-in, sandbox and global instructions. Four things follow:

- **What it can read leaves the machine for that provider.** Start it in the directory it should see. When the brief carries everything it needs, start it in an empty directory so nothing else is sent.
- **It shares none of the lead's tools or permissions.** Put what it needs in the brief, and ask for the answer as text or as one named file.
- **Long runs outlast a foreground shell call.** Run the command in the background and read the answer file when it finishes.
- **Signing in is the user's job.** If a command reports that it is not signed in, tell the user which login to run (`claude`, `codex login`, `agy login`) and treat that provider as closed meanwhile. Never enter credentials.

Each tool loads its own configured MCP servers at start. A warning that one of them needs authentication does not affect the run.
