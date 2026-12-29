# Day 04 — Task 10: Tokens, Context Windows & Long-Session Degradation

**Status:** PASS (measurements completed; projection and estimates labeled below)

**Date:** 2026-12-29

## 1. Task Overview

This task measures what occupies an OpenCode context window, how much `AGENTS.md`, skill descriptions/bodies, and MCP tool definitions contribute, how context and usage statistics grow during a controlled session, and what compaction can lose in a long session. All measurements were taken in fresh sessions with the installed OpenCode CLI; no existing Task 7/8/9 evidence, root `AGENTS.md`, skill files, MCP configuration, or OpenCode settings were modified.

Evidence is stored outside the repository under `%TEMP%\opencode\task10\` (resolved on this machine as `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task10\`). No commits or pushes were made.

## 2. Environment and Methodology

### 2.1 Environment

| Item | Value | Source |
| --- | --- | --- |
| Date | 2026-12-29 | Environment date |
| Repository | `D:\AI-Prompt-Engineering-Roadmap` | Working directory |
| Git state at start | `main`, HEAD `ab1126e1409a468dc3a9db9587431eec587492d2`, clean working tree | `git status`, `git rev-parse HEAD` |
| OpenCode version | `opencode v2.6.7` | `opencode --version`; `/api/info` returned `"version":"2.6.7"` |
| CLI executable | `C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe` | Installed executable |
| Model / provider | `opencode/deepseek-v4.1-flash-free` (variant `default`) | `opencode models`; `step_finish` model metadata |
| Agent | `build` | `opencode debug agents`; explicit `--agent build` |
| Observed model window | 200,000 tokens; compaction trigger 170,000; reserve 30,000 | `/api/experimental/session/<id>/context/usage` |
| Python / pytest | Python 3.14.0 / pytest 9.2.0 | `python --version`, `python -m pytest --version` |

### 2.2 Methodology and measurement labels

- **Measured (provider-reported):** OpenCode `run --format json` emits `step_finish.part.tokens` with `input`, `output`, `reasoning`, and `cache.read` / `cache.write`. `opencode session export` and `opencode stats --cost --json` expose the same token fields. These are exact provider-reported counts for those requests.
- **Prompt total:** Provider `input` excludes cache-read tokens in this data. Total prompt tokens processed are computed as `input + cache.read + cache.write`. Both the split and total are reported where relevant.
- **Estimated (OpenCode accounting):** `/api/experimental/session/<id>/context/usage?includeText=true&topItems=50` reports per-entry `chars` and `tokens` for system instructions, skills, tools, and conversation buckets. For text entries the values follow approximately `round(chars / 4)`. These are OpenCode accounting estimates, not provider-reported exact tokenizer counts.
- **Estimated (char-based, this report):** Char-based estimates for skill descriptions/bodies and MCP definitions use `round(chars / 4)` unless stated otherwise. A second calibrated estimate for tool JSON uses the observed built-in tool density of `12,771 chars / 3,649 tokens = 3.50 chars/token`.
- **Tokenizer availability:** No standalone tokenizer package (`tiktoken`, `transformers`, `tokenizers`, `sentencepiece`) or provider SDK was installed; nothing was installed for this task. Provider deltas are the exact measurements available; estimator values are labeled as estimates.
- **A/B isolation:** Two empty sibling directories outside the repository were created under `%TEMP%\opencode\task10\exp\ab\`: `env-a` (no `AGENTS.md`) and `env-b` (byte-identical copy of root `AGENTS.md`). Both had the same global OpenCode configuration, model, agent, prompt, and no project `.opencode` or ancestor `AGENTS.md`. Two fresh pairs were run (pair 1 A then B; replicate pair 2 B then A) to check stability.
- **Controlled session isolation:** A temporary replica workspace under `%TEMP%\opencode\task10\exp\controlled\` contained byte-identical copies of root `AGENTS.md` and `.opencode/`, plus a small read-only `notes.txt` marker file. Project-scoped stats (`opencode stats --cost --json --project .` run in that workspace) were captured before and after the 3-prompt session so the delta was isolated from the repository and other history.
- **Fresh repository startup snapshot:** A fresh read-only `opencode run` session in the real repository captured the actual repository startup prompt breakdown, including the real `AGENTS.md` path and MCP guidance.
- **CLI verification:** `opencode stats --help`, `opencode run --help`, `opencode mcp list --help`, `opencode session export --help`, `opencode api --help`, and `opencode debug paths` were checked against the installed v2.6.7 CLI before using flags and JSON fields. `opencode stats --json` output was observed to be UTF-16LE with BOM in this shell capture; it was decoded before parsing.

## 3. Baseline A/B: Context Before and After `AGENTS.md`

Two fresh isolated environments, same model (`opencode/deepseek-v4.1-flash-free`), agent (`build`), prompt (`Reply with only the word OK.`), global configuration, and no repository project files; only `env-b` contained the byte-identical root `AGENTS.md`.

| Pair | Environment | Session ID | Input (uncached) | Cache read | Cache write | Total prompt (`input + cache.read + cache.write`) | Output | Reasoning | Cost | OpenCode estimated total |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | A: no `AGENTS.md` | `ses_d3db94764ffeiITEoG338Kr05n` | 5,203 | 2,304 | 0 | **7,507** | 3 | 0 | $0 | 8,104 |
| 1 | B: with `AGENTS.md` | `ses_d3db9363bffe95PVhWzDlBH6ed` | 4,080 | 3,840 | 0 | **7,920** | 3 | 13 | $0 | 8,525 |
| 2 | A: no `AGENTS.md` | `ses_d3db68b0fffetM4Y8v8c5XMGkA` | 3,727 | 3,840 | 0 | **7,567** | 2 | 1 | $0 | 8,104 |
| 2 | B: with `AGENTS.md` | `ses_d3db693abffeFQuYSuaWBv0PMg` | 6,188 | 1,792 | 0 | **7,980** | 2 | 13 | $0 | 8,525 |

**Result (provider-reported, exact):**

- Pair 1 total prompt delta: `7,920 - 7,507 = +413 tokens`.
- Pair 2 total prompt delta: `7,980 - 7,567 = +413 tokens`.
- The uncached/cache-read split varied substantially across fresh sessions and replicates, and absolute totals shifted by 60 tokens on both sides in replicate 2; the A/B **delta was constant at +413 tokens in both pairs**. Comparing only the `input` field would be misleading because cache reads are reported separately.
- OpenCode accounting delta: `8,525 - 8,104 = +421 estimated tokens` (A `8,104`, B `8,525`). The difference from the provider delta is estimator error, not a contradiction.
- In the real repository session, the `AGENTS.md` injected entry was `1,649 chars` / `412 estimated tokens`; the equivalent temp copy had a longer path and an injected block of `1,684 chars` / `421 estimated tokens` (pair 1 B usage). The provider delta includes the injected block with its `Instructions from: <path>` wrapper.

## 4. `AGENTS.md` Measurement

| Property | Value | Evidence / method |
| --- | --- | --- |
| Path | Repository root `AGENTS.md` | Read-only inspection |
| Exact bytes | **1,587 bytes** | `Path.read_bytes()` length |
| Lines | **32 lines** (`splitlines()`), 32 newline characters, trailing newline, LF only | Python byte/text inspection |
| Characters | 1,587 | UTF-8 decode; ASCII/LF content |
| SHA-256 | `5fef3c358f3c8ef86313f8b60f1531388641a4904075031b671a3bce33f90aae` | `hashlib.sha256` |
| Real-repo injected block | 1,649 chars = 62-char `Instructions from: D:\AI-Prompt-Engineering-Roadmap\AGENTS.md\n` prefix + 1,587-char file | `/api/experimental/session/.../context/usage?includeText=true` |
| OpenCode estimate in repo | **412 tokens** (estimated, `round(1649/4)`) | Fresh repo session `ses_d3db7e337ffeXgXfZc5AgZYrw9` |
| Provider-reported delta (temp A/B) | **+413 total prompt tokens** (exact, provider-reported) | Two fresh A/B pairs; byte-identical file copy; includes `Instructions from: <temp path>` wrapper |
| Standalone tokenizer count | Unavailable locally; no tokenizer packages installed | Package import check; no install performed |

**Interpretation:** The file itself is 1,587 bytes, while the model receives a wrapped instruction block. The OpenCode accounting estimate for the real-repo block is 412 tokens; the provider-reported exact delta for the byte-identical copy in equivalent temp environments is +413 total prompt tokens (wrapper path differs). The small 1-token gap is within the estimator difference and path-length variation; both are far below the 200k model window.

## 5. Skill Descriptions vs. Full `SKILL.md` Bodies

### 5.1 Loading behavior (documented and observed)

- Official docs: at each model step, OpenCode lists permitted skills that have a description and do not set `opencode/autoinvoke`/`disable-model-invocation: true`; the list includes only ID, name, and description, not the full Markdown body. The model loads a skill body by calling the `skill` tool with the exact ID; then the Markdown body (without frontmatter) is added to the conversation. Supporting files are not loaded automatically. Source: https://opencode.ai/docs/skills/
- Observed in the fresh repo session: `core/skill-guidance` was **6,875 chars / 1,719 estimated tokens** and contained 18 advertised `<skill>` entries. No full skill body was present in the startup context (searching the prompt for `python-code-review` body phrases such as `Behavioral Constraints` returned 0 matches; no skill body bucket existed).
- The API also returned 24 skill assets in total: 4 built-in, 19 global under `~/.agents/skills`, and 1 project skill. Six were not advertised: `browser` (hidden by the build agent's `skill browser deny` permission) and five global skills with `disable-model-invocation: true` (`create-subagent`, `migrate-to-skills`, `onboard`, `review`, `shell`). Omitted skills are not in the model's automatic skill list; permitted ones can still be invoked explicitly by ID per the docs.

### 5.2 Advertised skill descriptions and body estimates

Descriptions below are the exact strings in the observed `skill-guidance` block for advertised skills. `Desc est. tokens` and `Body est. tokens` are labeled estimates using `round(chars / 4)`; loaded body length is the API `content` length (frontmatter excluded), which matches what the skill tool adds.

| Skill ID | Scope | Description chars | Desc est. tokens | Body est. tokens (loaded body chars) |
| --- | --- | ---: | ---: | ---: |
| `opencode` | built-in | 455 | 114 | 1,736 (6,943) |
| `report` | built-in | 168 | 42 | 1,951 (7,804) |
| `automate` | global | 43 | 11 | 8,844 (35,376) |
| `babysit` | global | 95 | 24 | 324 (1,298) |
| `canvas` | global | 796 | 199 | 2,061 (8,245) |
| `create-hook` | global | 133 | 33 | 2,252 (9,006) |
| `create-rule` | global | 231 | 58 | 838 (3,352) |
| `create-skill` | global | 93 | 23 | 3,567 (14,267) |
| `loop` | global | 95 | 24 | 921 (3,685) |
| `review-bugbot` | global | 41 | 10 | 1,205 (4,819) |
| `review-security` | global | 50 | 12 | 916 (3,663) |
| `sdk` | global | 899 | 225 | 4,651 (18,603) |
| `split-to-prs` | global | 116 | 29 | 524 (2,097) |
| `statusline` | global | 201 | 50 | 1,738 (6,951) |
| `update-cli-config` | global | 262 | 66 | 880 (3,522) |
| `update-cursor-settings` | global | 222 | 56 | 992 (3,970) |
| `python-code-review` | project | 446 | 112 | 1,122 (4,488) |
| `browse:browse` | built-in MCP skill | 174 | 44 | unavailable (API content length 0; MCP skill is lazy) |

**Aggregate:** 18 advertised descriptions total 4,520 chars (estimated ~1,130 tokens at 4 chars/token); the complete `skill-guidance` block, including wrapper instructions and XML tags, is 6,875 chars / **1,719 estimated tokens**. Bodies are not loaded automatically; only a triggered skill adds its body. For example, loading `python-code-review` would add roughly **1,122 estimated tokens** of body (4,488 chars, 62 lines, frontmatter excluded). Its raw file is 4,981 bytes / 66 lines; a char/4 estimate of the full raw file is ~1,245 tokens.

### 5.3 Other discoverable skills not advertised in this session

| Skill ID | Scope | Description chars | Desc est. tokens | Reason not advertised | Body est. tokens (loaded body chars) |
| --- | --- | ---: | ---: | --- | ---: |
| `browser` | built-in | 197 | 49 | `skill browser deny` on build agent | 4,188 (16,750) |
| `create-subagent` | global | 218 | 54 | `disable-model-invocation: true` | 1,538 (6,151) |
| `migrate-to-skills` | global | 298 | 74 | `disable-model-invocation: true` | 1,512 (6,049) |
| `onboard` | global | 145 | 36 | `disable-model-invocation: true` | 3,003 (12,011) |
| `review` | global | 64 | 16 | `disable-model-invocation: true` | 114 (457) |
| `shell` | global | 174 | 44 | `disable-model-invocation: true` | 155 (619) |

## 6. MCP Server Measurement: `browse`

### 6.1 Server identity and tool inventory

- Configured server: **`browse`** (local stdio server, configured in global OpenCode config; configuration values are not reproduced here).
- Connection status: `opencode mcp list` reported `✓ browse connected`; `/api/mcp` returned `{"name":"browse","status":"connected"}`.
- Direct MCP handshake (`initialize` + `tools/list` via `browse.exe mcp --tools plain`): protocol `2025-06-18`; server info `browse` version **0.5.2**; capabilities `tools`, `resources`.
- **Number of tools: 26** (`nextCursor` absent, single page).
- **Tool names:** `status`, `tabs`, `handoff`, `demonstrate`, `settings`, `navigate`, `snapshot`, `click`, `fill`, `type`, `press`, `select`, `hover`, `drag`, `scroll`, `eval`, `wait_for`, `dialog`, `upload`, `emulate`, `webmcp`, `screenshot`, `screenshot_diff`, `network`, `console`, `recording`.
- Server initialization `instructions`: present, 323 chars (~81 estimated tokens at 4 chars/token); it was **not** present in the observed fresh repo prompt.

### 6.2 Description and schema footprint

Exact character counts come from the parsed `tools/list` response; token values are estimates, because the definitions were not sent in the default Code Mode prompt (see 6.3).

| Component (all 26 tools) | Exact chars | Est. tokens (`chars / 4`) | Est. tokens calibrated (`chars / 3.50`) |
| --- | ---: | ---: | ---: |
| Descriptions only | 15,914 | 3,978 | 4,547 |
| Input schemas only (compact JSON) | 28,629 | 7,157 | 8,180 |
| Core definition JSON `{name, description, inputSchema}` compact | 45,899 | 11,475 | 13,114 |
| Full returned JSON incl. optional `outputSchema` compact | 54,732 | 13,683 | 15,638 |

Calibration reference: in the fresh repo session, 13 built-in tool definitions totaled `12,771 chars / 3,649 tokens` (`3.50 chars/token`). The `browse` server returns `outputSchema` on some tools; OpenCode's exact serialization for native MCP tool definitions was not directly observed, so the full-JSON range is an upper-bound estimate.

### 6.3 Are definitions always-available context?

**No full definitions were always-available in the observed default prompt.** Facts:

- OpenCode v2 defaults MCP servers to Code Mode (`codemode` defaults to `true` per https://opencode.ai/docs/mcp-servers/). The fresh repo prompt's tool list contained **13 built-in tools** and no `browse_*` tool definitions. `core/codemode` (2,311 estimated tokens) listed `browse` only as a **namespace name**, with no descriptions or schemas. The `core/mcp-guidance` block (53 tokens) was for a different runtime server (`rune`), not `browse`.
- Under Code Mode, the model discovers/uses namespace tools via `search`/`execute`; those definitions are not in the startup context. This is consistent with the docs: MCP tools consume model context, and `codemode: false` keeps server tools on the provider's native tool list.
- If this server were configured with `codemode: false`, the tool definitions would be on the native tool list on every request, costing roughly the core estimate above (`~11.5k` at 4 chars/token or `~13.1k` calibrated; `~13.7k–15.6k` if `outputSchema` is serialized).
- Limitation: the direct MCP server returned 323 chars of instructions, but they were not observed in the fresh repo `mcp-guidance`; the exact reason for that omission was not determined and is not asserted. The observed fact is that the default CLI prompt did not include full `browse` definitions.

## 7. Usage Statistics Before/After Controlled Session

Controlled session ID: `ses_d3db85a0dffeLYHG47PFseAGOe`. Workspace: `%TEMP%\opencode\task10\exp\controlled\`. Exact prompts:

1. `Reply with only: TURN-1-OK`
2. `Use the read tool to read notes.txt, then reply with only the exact text you read from it.`
3. `Without calling any tools, answer from the conversation you already have: what exact marker text did you read from notes.txt in the previous turn?`

The session used `read` once (`notes.txt`), returned the marker `BLUE-HERON-42`, and completed with outcome `succeeded`.

### 7.1 `opencode stats --cost --json` snapshots

**Global cumulative stats (all projects/history):**

| Field | Before | After | Delta |
| --- | ---: | ---: | ---: |
| `sessions` | 26 | 27 | +1 |
| `subagents` | 1 | 1 | 0 |
| `prompts` | 40 | 43 | +3 |
| `steps` | 312 | 316 | +4 |
| `tokens.input` (uncached) | 1,326,559 | 1,333,203 | +6,644 |
| `tokens.cache.read` | 19,108,780 | 19,135,404 | +26,624 |
| `tokens.cache.write` | 0 | 0 | 0 |
| `tokens.output` | 147,732 | 147,810 | +78 |
| `tokens.reasoning` | 163,686 | 163,995 | +309 |
| `cost` | 0.7878704900000002 | 0.7878704900000002 | 0 |
| `tools.totals.calls` | 462 | 463 | +1 (`read` succeeded) |

Extra fields observed in the JSON: `range` (`from`, `to` epoch ms), `tools.mode`/`tools.usage` (per-tool calls/success/failure/duration P50), `activeDays`, `streak`, `activity` (daily steps), and `models` (model/provider/variant, steps, tokens, cost). There is no single `total` field.

**Project-scoped stats (`--project .` inside the controlled workspace):**

| Field | Before | After | Delta |
| --- | ---: | ---: | ---: |
| `sessions` | 0 | 1 | +1 |
| `prompts` | 0 | 3 | +3 |
| `steps` | 0 | 4 | +4 |
| `tokens.input` (uncached) | 0 | 6,644 | +6,644 |
| `tokens.cache.read` | 0 | 26,624 | +26,624 |
| `tokens.cache.write` | 0 | 0 | 0 |
| `tokens.output` | 0 | 78 | +78 |
| `tokens.reasoning` | 0 | 309 | +309 |
| `cost` | 0 | 0 | 0 |
| `tools.totals.calls` | 0 | 1 | +1 (`read` succeeded) |

The project-scoped delta exactly matches the session export: `input 6,644`, `output 78`, `reasoning 309`, `cache.read 26,624`, `cache.write 0`, `cost 0`. Global stats are cumulative historical usage (and included unrelated sessions and current harness activity); the project-scoped capture isolates this session.

### 7.2 Per-step context occupancy

| Step | User turn | Tool activity | Input (uncached) | Cache read | Total prompt (`input + cache.read + cache.write`) | Output | Reasoning | Prompt delta from previous step |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | none | 5,860 | 2,304 | **8,164** | 7 | 33 | — |
| 2 | 2 | `read notes.txt` call | 292 | 7,936 | **8,228** | 38 | 32 | +64 |
| 3 | 2 | reply after tool result | 159 | 8,192 | **8,351** | 25 | 118 | +123 |
| 4 | 3 | final answer | 333 | 8,192 | **8,525** | 8 | 126 | +174 |

### 7.3 Field meaning: cumulative usage vs. context occupancy

- `tokens.input` = uncached prompt tokens; `tokens.cache.read` = prompt tokens served from a cache; `tokens.cache.write` = prompt tokens written to cache. For the controlled session, cumulative prompt processing across all four model steps was `6,644 + 26,624 + 0 = 33,268` tokens, while **final context occupancy** (the last step's prompt) was only `8,525` tokens. The stats input/cache sums count repeated prompt prefixes at every step; they are not the current context size.
- `tokens.output` (78) is visible generated output; `tokens.reasoning` (309) is reported separately. Neither is part of the current prompt until later turns include it in history.
- Cost was $0 because the chosen model is free; cumulative global cost stayed at $0.78787049 from other models. This session does not demonstrate paid-provider cost behavior.
- OpenCode accounting buckets at the end of turn 3: fixed/startup buckets `cm_catalog 5,958` (tools 3,649 + codemode 2,309), `skills 1,719`, `baseline 608`, `agents_local 422`; accumulated conversation buckets `reasoning 204`, `chat 93`, `files 71`; estimated total 9,075. Provider-reported final prompt was 8,525, showing the accounting estimator's overestimate. The temp controlled workspace did not include the 53-token `mcp-guidance` block observed in the real repo snapshot; its `AGENTS.md` path was also longer (422 estimated tokens vs. 412 in the repo).

## 8. Context-Growth Diagram

```mermaid
flowchart TB
  subgraph FIXED["Fixed startup load: present on every model request (repo snapshot, OpenCode estimates)"]
    BASE["System and environment baseline: 590"]
    CODE["Code Mode instructions: 2,311"]
    TOOLS["13 always-on built-in tool definitions: 3,649"]
    SKILLS["18 skill descriptions only: 1,719"]
    AGENTS["AGENTS.md injected block: 412"]
    MCP["MCP guidance for rune: 53"]
    BROWSE["browse full 26-tool definitions: 0 in startup; namespace label only"]
    MEM["Auto-memory: 0 observed; none configured"]
  end

  FIXED_TOTAL["Fixed startup estimate: 8,734<br/>Provider-measured repo first prompt: 8,180 incl. 6-token user message"]

  subgraph TURN["Per-turn accumulation: controlled session (measured prompt totals)"]
    S1["Step 1, turn 1: 8,164"]
    S2["Step 2, turn 2 tool call: 8,228 (+64)"]
    S3["Step 3, tool result and reply: 8,351 (+123)"]
    S4["Step 4, turn 3: 8,525 (+174)"]
  end

  THRESHOLD["Context window limit: 200,000<br/>Compaction trigger: 170,000"]

  BASE --> FIXED_TOTAL
  CODE --> FIXED_TOTAL
  TOOLS --> FIXED_TOTAL
  SKILLS --> FIXED_TOTAL
  AGENTS --> FIXED_TOTAL
  MCP --> FIXED_TOTAL
  BROWSE --> FIXED_TOTAL
  MEM --> FIXED_TOTAL
  FIXED_TOTAL --> S1
  S1 --> S2 --> S3 --> S4
  S4 -. "if growth reaches trigger" .-> THRESHOLD
```

**Reading the diagram:** Fixed startup is the block loaded before conversation growth: system/harness baseline, Code Mode instructions, always-on tools, skill descriptions, `AGENTS.md`, observed MCP guidance, and auto-memory (none observed). In this environment, `browse`'s full 26-tool definitions were **not** in that fixed block under default Code Mode; only the `browse` namespace label inside the Code Mode catalog was present, so its full definitions can appear in conversation history on demand when searched/used. Per-turn accumulation adds user messages, assistant responses, reasoning, tool calls, and tool outputs (for example, the `read notes.txt` result); measured growth in the 3-turn controlled session was +361 prompt tokens from step 1 to step 4 (`8,164 -> 8,525`).

Fixed startup remains relevant because it occupies context on each model step and competes with conversation history for attention and room. Providers may report prefix cache reads separately (cache reads were observed here) and price them differently, but caching does not reduce logical occupancy, is not guaranteed across providers or sessions, and should not be assumed universal.

## 9. Why a 200-Turn Session Can Degrade

**Evidence-based projection (not a 200-turn run):** The measured ~8,200-token fixed startup, including the 412-token `AGENTS.md` block and 1,719-token skill catalog, competes with a growing transcript, so by turn 200 earlier instructions and decisions are diluted across far more tokens and receive weaker attention. Information buried in the middle of a long history is especially vulnerable to lost-in-the-middle failures, so a constraint or measurement from early turns can be overlooked even when it remains technically in context. If growth reaches the observed 170,000-token compaction trigger within the 200,000-token window, context competition forces OpenCode's lossy summary compaction that keeps only about 15,000 recent tokens by default, risking loss of exact details and compounding errors; this projection uses the measured `8,164 -> 8,525` growth over 3 turns/4 steps and the observed trigger, not a fabricated 200-turn experiment.

## 10. Compaction Analysis for Installed OpenCode (v2.6.7)

### 10.1 Documented behavior vs. inference

**Documented** (official documentation https://opencode.ai/docs/compaction/, installed v2.6.7 diagnostic values):

- Compaction replaces older conversation with a summary so the session can continue past the model's context limit. Automatic compaction is on by default; when approaching the limit OpenCode summarizes the entire current conversation and keeps the most recent conversation, about **15,000 tokens by default**, beside the summary. Later compactions update the existing summary using conversation since the prior checkpoint.
- Compaction is explicitly **lossy**. The summary is structured around objective/requirements, decisions, completed and active work, blockers/next moves, and relevant files; in the recent kept portion, long tool output is shortened and attachment data is replaced by a short description. Earlier messages remain stored even when not sent to the model.
- Settings: `compaction.auto` default `true`; `compaction.keep.tokens` default `15000`; `buffer` default `15%` with at least 16k kept free (observed in this environment: limit 200,000, reserve 30,000, trigger 170,000). **Background compaction** is also default `true` per docs. Manual compaction is available via `POST /api/session/<id>/compact` (docs example: `opencode api post /api/session/ses_example/compact --data '{}'`) and works even when auto is off.
- Snapshots are separate from compaction: snapshots support `/undo` and file rollback, capture before/after each model step in a Git worktree, and do not preserve or restore compacted model context. Source: https://opencode.ai/docs/snapshots/.
- The docs note compaction cannot create room when most context is fixed instructions/tool schemas, and if the conversation itself is too long the compaction request may be shortened and omit oldest exchanges.

**Inference** (derived from documented behavior and our measurements; not a live compaction run):

- Exact values, line numbers, code snippets, or caveats from older tool outputs can disappear or be paraphrased once outside the kept recent window, causing a model to guess or re-read files.
- Constraints stated only once in an early user turn can be flattened into a summary sentence; subtle scope boundaries are especially at risk.
- Because the fixed startup block is ~8.2k provider-reported tokens here and the compaction trigger is 170,000, compaction is triggered by accumulated conversation/tool history, not by startup alone; heavy tool outputs accelerate reaching it.

### 10.2 Concrete examples of information summarized, compressed, or lost

| Example | Documented behavior involved | Why it matters | How to preserve critical information |
| --- | --- | --- | --- |
| **Older `read`/shell tool output** (for example, exact line numbers or a code block read early in the session, like the controlled `notes.txt` result) | Compaction summarizes older conversation and shortens long tool output in the kept recent portion; only ~15k recent tokens are kept verbatim by default (docs). | The model may lose exact paths, values, or syntax it previously observed, then re-read files or assert an inaccurate detail. | Write durable facts/outputs to repository files or an evidence log immediately; reference the path and re-open it after compaction; raise `compaction.keep.tokens` when exact recent details matter; state key excerpts again in a recent turn. |
| **Early user constraints and decisions** (for example, "do not modify Task 7/8/9 evidence" or "no commit/push") | Compaction replaces older conversation with a summary covering objective, decisions, and requirements (docs); it is explicitly lossy. | A paraphrased summary can drop scope nuance or exceptions, leading to boundary violations or rework. | Put durable repository-wide constraints in `AGENTS.md` (current instruction files become the session baseline after compaction per docs); restate task-specific constraints in the current prompt; keep a short checklist file in the workspace and verify against it. |
| **Measured numbers and evidence tables** (for example, the A/B `+413` delta or stats before/after counts) | Long history is compressed; exact details outside the retained recent window may survive only as a summary or not at all (docs/inference). | A reporting task can invent or misquote numbers after compaction, invalidating evidence. | Persist raw measurements to files outside the chat as they are produced; log source paths in the prompt; after compaction, re-read raw JSON/evidence and re-check numbers against it rather than relying on memory. |

**Preservation checklist:** keep a concise external evidence file as the source of truth; use `AGENTS.md` for durable rules; increase `compaction.keep.tokens` when recent exactness matters; consider manual compaction before automatic thresholds; review the generated summary and re-inject any missing critical facts; use backups/Git for files because snapshots are not a backup or context-preservation mechanism.

## 11. Evidence and Official References

### 11.1 Raw evidence (outside repository)

`%TEMP%\opencode\task10\`:

- A/B: `ab_run_a.ndjson`, `ab_run_b.ndjson`, `ab2_run_a.ndjson`, `ab2_run_b.ndjson`, `ab_export_a.json`, `ab_export_b.json`, `ab_usage_a.json`, `ab_usage_b.json`, `ab2_usage_a2.json`, `ab2_usage_b2.json`.
- Repo snapshot: `repo_run.ndjson`, `repo_usage.json`, `repo_export.json`.
- Controlled session: `ctrl_run_turn1.ndjson`, `ctrl_run_turn2.ndjson`, `ctrl_run_turn3.ndjson`, `ctrl_usage_after_turn1.json`, `ctrl_usage_after_turn2.json`, `ctrl_usage_after_turn3.json`, `ctrl_export.json`, `ctrl_stats_before_global.json`, `ctrl_stats_after_global.json`, `ctrl_stats_before_project.json`, `ctrl_stats_after_project.json`.
- Skills/MCP/CLI: `api_skill_repo_encoded.json`, `browse_mcp_init.json`, `browse_mcp_tools_response.json`, `browse_tools_plain.json`, `debug_agents.json`, `mcp_list_now.txt`, `api_mcp_repo.json`, `openapi.json`.
- Exploratory/pre-check captures also remain under the same temp directory; they were not used as substitutes for fresh Task 10 runs.

### 11.2 Official documentation verified/used

- Compaction: https://opencode.ai/docs/compaction/
- Skills: https://opencode.ai/docs/skills/
- MCP servers: https://opencode.ai/docs/mcp-servers/
- Snapshots: https://opencode.ai/docs/snapshots/
- Instructions / `AGENTS.md`: https://opencode.ai/docs/instructions/
- CLI commands: https://opencode.ai/docs/cli/commands/
- CLI intro: https://opencode.ai/docs/cli/
- Documentation index: https://opencode.ai/docs/llms.txt

Installed CLI behavior was verified directly with `opencode v2.6.7` help/help subcommands rather than assumed from docs. `stats` flags verified from `opencode stats --help`: `--days`, `--year`, `--all`, `--project` (`.` for current project), `--models`, `--tools`, `--cost`, `--full`, `--limit`, `--json`. `session export` supports `--sanitize`; `run` supports `--format json`, `--model`, `--agent`, `--session`, `--title`, `--archived`.

## 12. Limitations and Confidence

- **High confidence:** exact byte/line/hash measurements of `AGENTS.md`; exact provider-reported A/B delta (+413 in two pairs); exact controlled-session provider tokens and stats fields; exact MCP tool count/names/character counts; CLI version/help/flag checks; git/scope preservation.
- **Medium confidence:** OpenCode estimator breakdown (char/4 approximation); skill body token estimates (char/4, frontmatter excluded); MCP token estimates and hypothetical native-tool footprint (definitions not observed in default Code Mode prompt; `outputSchema` handling unverified); exact reason browse instructions were absent from observed mcp-guidance.
- **Projection / low experimental confidence:** 200-turn degradation and specific compaction losses are evidence-based projections from 3-turn growth, startup measurements, observed 170k trigger, and official docs; **no 200-turn session and no live compaction were run**.
- **A/B caveats:** two fresh pairs only; provider absolute totals shifted by +60 on both sides in replicate 2 while delta stayed +413; provider caching split varied. Cache behavior is provider-specific and not assumed universal. Temp `AGENTS.md` wrapper path is longer than the real repo path, so +413 is the measured provider delta for the temp environment while 412 is the OpenCode estimate for the actual repo block.
- **Controlled workspace caveat:** the controlled session ran in a temp replica so project-scoped stats were isolated; its path was longer and its prompt did not include the 53-token `mcp-guidance` block seen in the real repo. The growth sequence is from the same model/agent and replicated `AGENTS.md`/`.opencode` contents, not the real repo path.
- **Global stats caveat:** global `opencode stats` includes all historical sessions and concurrent work; the controlled session's exact usage was verified with project-scoped stats and session export.
- **Auto-memory:** no auto-memory entry was observed in context buckets or configured plugins; this finding applies to this environment, not a claim that no such feature exists in every OpenCode configuration.
- **No secrets:** no credentials, API keys, auth tokens, or private config values are included in this report; MCP details are limited to server name/status/tool metadata.

## 13. Final Verification Checklist

- [x] `Day-04/task-10.md` and `Day-04/prompt-log.md` created; all existing files preserved.
- [x] Both deliverables read fully and numbers checked against raw evidence.
- [x] Exactly three sentences in the 200-turn degradation explanation, explicitly labeled evidence-based projection.
- [x] Diagram distinguishes fixed startup items (system, `AGENTS.md`, skill descriptions, MCP definitions/namespace, auto-memory) from per-turn accumulation; cache caveat stated.
- [x] Official OpenCode documentation URLs fetched/verified.
- [x] No secrets, credentials, or private configuration values included.
- [x] Task 7/8/9 evidence, root `AGENTS.md`, skill copies, MCP config, and OpenCode/Antigravity settings remain untouched.
- [x] `git status` shows only new Day-04 deliverables; no commit or push performed.
- [x] Repository tests run for regression confirmation (`python -m pytest`: 5 passed).
