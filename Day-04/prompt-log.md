# Day 04 — Prompt Log

## Task 10 — Tokens, Context Windows & Long-Session Degradation (`2026-12-29`)

- **Status:** PASS (measurements complete; projections/estimates labeled in `Day-04/task-10.md`)
- **Environment:** `opencode v2.6.7` installed at `C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe`; repository `D:\AI-Prompt-Engineering-Roadmap` on `main` at `ab1126e` (clean start); Windows; Python `3.14.0`; pytest `9.2.0`; model/provider `opencode/deepseek-v4.1-flash-free` (variant `default`), agent `build`.
- **Artifacts created:**
  - `Day-04/task-10.md` — Task 10 measurements, diagram, three-sentence degradation projection, compaction analysis, evidence references, limitations, verification checklist.
  - `Day-04/prompt-log.md` — this execution log.
- **Raw evidence (outside repository):** `%TEMP%\opencode\task10\` (resolved as `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task10\`). Key captures: `ab_run_*.ndjson`, `ab2_run_*.ndjson`, `ab_usage_*.json`, `ab2_usage_*.json`, `repo_run.ndjson`, `repo_usage.json`, `ctrl_run_turn*.ndjson`, `ctrl_usage_after_turn*.json`, `ctrl_stats_*.json`, `ctrl_export.json`, `api_skill_repo_encoded.json`, `browse_mcp_init.json`, `browse_mcp_tools_response.json`, `browse_tools_plain.json`, `debug_agents.json`, `mcp_list_now.txt`.

### 1. Execution Summary

1. Inspected installed CLI version, help pages, paths, models, auth/provider status, agent permissions, skill discovery, MCP server status, and OpenCode API surface without modifying settings.
2. Fetched official OpenCode docs for compaction, skills, MCP servers, snapshots, instructions, and CLI commands to verify behavior and parameter names.
3. Performed two fresh A/B pairs in equivalent temp environments outside the repo (`env-a` without `AGENTS.md`; `env-b` with byte-identical root `AGENTS.md`) using the same model, agent, and prompt.
4. Captured a fresh repository startup snapshot to measure actual startup context, `AGENTS.md` injection, skill descriptions, tool definitions, and MCP guidance.
5. Measured skill descriptions vs. full bodies through `/api/skill` and observed `skill-guidance`; did not edit any skill files.
6. Queried configured MCP server `browse` via `opencode mcp list`, `/api/mcp`, and direct MCP JSON-RPC `initialize`/`tools/list`; measured tool/documentation/schema metadata without exposing configuration values or credentials.
7. Ran one controlled 3-prompt, 4-model-step session in an isolated temp replica workspace (copied `AGENTS.md` + `.opencode/` + small `notes.txt`), capturing global and project-scoped `opencode stats --cost --json` before/after, per-step `step_finish` tokens, context usage, and session export.
8. Wrote both Day-04 deliverables and ran final verification (numbers, sentence count, scope/hash checks, secrets check, tests, git status/diff).

### 2. Exact Prompts Used

**A/B baseline (two fresh pairs; pair 1 A→B, replicate pair 2 B→A):**

- System/user prompt: `Reply with only the word OK.`
- Command shape: `opencode run --format json --model opencode/deepseek-v4.1-flash-free --agent build --title "Task 10 A/B env <A|B>" --archived "Reply with only the word OK."`
- Pair 1 titles: `Task 10 A/B env A`, `Task 10 A/B env B`; pair 2 titles: `Task 10 A/B replicate 2 env B`, `Task 10 A/B replicate 2 env A`.
- No prompt differences between A and B. B environment contained only a byte-identical copy of root `AGENTS.md` (SHA-256 `5fef3c358f3c8ef86313f8b60f1531388641a4904075031b671a3bce33f90aae`).

**Fresh repository startup snapshot:**

- `Reply with only: REPO-OK`
- Session: `ses_d3db7e337ffeXgXfZc5AgZYrw9`.

**Controlled documented session (`ses_d3db85a0dffeLYHG47PFseAGOe`):**

1. `Reply with only: TURN-1-OK`
2. `Use the read tool to read notes.txt, then reply with only the exact text you read from it.`
3. `Without calling any tools, answer from the conversation you already have: what exact marker text did you read from notes.txt in the previous turn?`

`notes.txt` in the temp replica contained:

```text
Task 10 controlled-session marker: BLUE-HERON-42.
Second line: read-only evidence note.
```

The session called `read` on `notes.txt` once and answered `BLUE-HERON-42` on turn 3.

### 3. Methodology and Commands

- **CLI / help verification:** `opencode --version`, `opencode debug paths`, `opencode stats --help`, `opencode run --help`, `opencode mcp list --help`, `opencode session export --help`, `opencode api --help`, `opencode models`, `opencode plugin list`, `opencode debug agents`.
- **A/B setup:** Created sibling empty temp directories `%TEMP%\opencode\task10\exp\ab\env-a` and `env-b`; verified no ancestor `AGENTS.md` exists between the temp path and home; copied root `AGENTS.md` only into `env-b`; verified byte hash and size match (1,587 bytes). Removed `OPENCODE_SESSION_ID` from child process environment for fresh runs.
- **A/B capture:** `opencode run --format json ...`; parsed `step_finish.part.tokens`; called `opencode session export <sid>` and `opencode api GET '/api/experimental/session/<sid>/context/usage?includeText=true&topItems=50'` for both sessions and both replicates. Total prompt = `input + cache.read + cache.write`; compared provider totals and OpenCode estimated totals.
- **Repo snapshot capture:** `opencode run --format json --model opencode/deepseek-v4.1-flash-free --agent build --title "Task 10 repo startup snapshot" --archived "Reply with only: REPO-OK"`; captured usage with `includeText=true`, exported session.
- **Controlled workspace setup:** Created `%TEMP%\opencode\task10\exp\controlled\` with copied `AGENTS.md`, copied `.opencode/`, and `notes.txt`; verified file list; no repo files modified.
- **Controlled stats capture:** `opencode stats --cost --json` and `opencode stats --cost --json --project .` run before the session and after the session, captured through Python subprocess to preserve raw bytes. Note: output was observed as UTF-16LE with BOM in shell captures and decoded accordingly.
- **Controlled prompts:** Turn 1 used `opencode run --format json --model opencode/deepseek-v4.1-flash-free --agent build --title "Task 10 controlled session" --archived <prompt>`; turns 2–3 used the same command with `--session ses_d3db85a0dffeLYHG47PFseAGOe` in place of `--archived`; captured context usage after each turn with `opencode api GET /api/experimental/session/<sid>/context/usage?includeText=true&topItems=50`; captured export after completion.
- **Skill measurement:** `opencode api GET '/api/skill?location[directory]=D%3A%5CAI-Prompt-Engineering-Roadmap'`; parsed 24 skills and descriptions/content; compared with observed `core/skill-guidance` in `repo_usage.json` (18 advertised entries). Checked body token estimates with `round(chars/4)`; no skill files changed.
- **MCP measurement:** `opencode mcp list` and `opencode api GET /api/mcp` (`connected`); direct JSON-RPC over stdio to `browse.exe mcp --tools plain` (`initialize`, `notifications/initialized`, `tools/list`); saved init and tools responses; parsed exactly 26 tools and computed description/input-schema/core/full compact JSON character counts and token estimates. No secrets or config values included in report.
- **Tokenizer availability check:** Verified imports for `tiktoken`, `transformers`, `tokenizers`, `sentencepiece`, and provider SDKs were absent; no packages installed.
- **Official docs:** Retrieved with `webfetch`: `https://opencode.ai/docs/compaction/`, `https://opencode.ai/docs/skills/`, `https://opencode.ai/docs/mcp-servers/`, `https://opencode.ai/docs/snapshots/`, `https://opencode.ai/docs/instructions/`, `https://opencode.ai/docs/cli/commands/`, `https://opencode.ai/docs/cli/`, `https://opencode.ai/docs/llms.txt`.

### 4. Findings

- **CLI/version:** `opencode v2.6.7`; `/api/info` confirmed version `2.6.7`; model window reported 200,000, reserve 30,000, compaction trigger 170,000 for the tested model.
- **A/B baseline (provider-reported, exact):**
  - Pair 1: A total prompt `7,507` (input 5,203 + cache.read 2,304); B `7,920` (4,080 + 3,840); delta **+413**.
  - Pair 2: A `7,567` (3,727 + 3,840); B `7,980` (6,188 + 1,792); delta **+413**.
  - OpenCode estimated totals: A `8,104`, B `8,525`, delta `+421`.
  - Cached/uncached split varied; total delta was stable across two pairs.
- **`AGENTS.md`:** 1,587 bytes, 32 lines (`splitlines`), LF, trailing newline, SHA-256 `5fef3c358f3c8ef86313f8b60f1531388641a4904075031b671a3bce33f90aae`. Real repo injected block 1,649 chars (`62`-char prefix + file) / **412 estimated tokens**. Temp B injected block 1,684 chars / 421 estimated tokens; provider-reported exact delta +413 tokens including wrapper/path.
- **Skills:** 24 discovered via API (4 built-in, 19 global, 1 project). 18 advertised in `skill-guidance` (6,875 chars / **1,719 estimated tokens**; descriptions alone 4,520 chars, ~1,130 estimated tokens). Full bodies are not loaded automatically; only descriptions are advertised per model step. Project `python-code-review`: description 446 chars / ~112 est tokens; loaded body 4,488 chars / ~1,122 est tokens (raw file 4,981 bytes / 66 lines; frontmatter excluded in loaded body). Other 6 omitted from advertisement due `browser` skill denial or `disable-model-invocation: true`.
- **MCP `browse`:** Connected; direct MCP server `browse` version `0.5.2`; **26 tools** (`status`, `tabs`, `handoff`, `demonstrate`, `settings`, `navigate`, `snapshot`, `click`, `fill`, `type`, `press`, `select`, `hover`, `drag`, `scroll`, `eval`, `wait_for`, `dialog`, `upload`, `emulate`, `webmcp`, `screenshot`, `screenshot_diff`, `network`, `console`, `recording`). Descriptions 15,914 chars (~3,978 est tokens at 4 chars/token); input schemas 28,629 chars (~7,157); core JSON 45,899 chars (~11,475 at 4 chars/token or ~13,114 calibrated at 3.50 chars/token); full JSON incl. optional `outputSchema` 54,732 chars (~13,683–15,638 est tokens). In the observed default Code Mode prompt, no full browse definitions were present; only the `browse` namespace name inside `core/codemode` (13 built-in tool definitions present, no `browse_*` tools). The 53-token `mcp-guidance` in the fresh repo run was for `rune`, not `browse`.
- **Controlled stats:**
  - Project-scoped before: all zeros; after: `sessions 1`, `prompts 3`, `steps 4`, `input 6,644`, `cache.read 26,624`, `cache.write 0`, `output 78`, `reasoning 309`, `cost 0`, `tools.calls 1` (`read` succeeded). Exactly matches export.
  - Global cumulative before: sessions 26, prompts 40, steps 312, input 1,326,559, output 147,732, reasoning 163,686, cache.read 19,108,780, cache.write 0, cost 0.78787049; after: sessions 27, prompts 43, steps 316, input 1,333,203, output 147,810, reasoning 163,995, cache.read 19,135,404, cost 0.78787049.
  - Per-step prompt totals: `8,164` → `8,228` → `8,351` → `8,525`; final context occupancy 8,525 vs cumulative processed prompt tokens 33,268 (`6,644 + 26,624`).
- **Diagram:** Mermaid diagram in `task-10.md` distinguishes fixed startup (system baseline 590, Code Mode 2,311, built-in tools 3,649, skill descriptions 1,719, `AGENTS.md` 412, `rune` MCP guidance 53, `browse` full defs 0/namespace only, auto-memory 0) from per-turn accumulation and the 170k/200k limits.
- **200-turn explanation:** exactly three sentences in `task-10.md`, explicitly labeled evidence-based projection; no 200-turn run was performed.
- **Compaction:** documented default auto compaction near limit, ~15,000 kept recent tokens, lossy summaries, tool output shortened/attachments replaced, snapshot distinction; three concrete examples of potential loss plus preservation strategies documented in `task-10.md`.

### 5. Verification Performed

- Read both Day-04 deliverables fully; checked all numbers against raw JSON/NDJSON captures.
- Verified degradation paragraph has exactly three sentences and is labeled projection.
- Verified diagram includes fixed startup components (system, `AGENTS.md`, skills, MCP definitions/namespace, auto-memory) and per-turn accumulation; added cache caveat.
- Verified official docs URLs were fetched successfully; verified CLI flags from installed v2.6.7 help.
- Checked no secrets/credentials/private config values included in deliverables.
- Verified Task 7/8/9 evidence, root `AGENTS.md`, all three `python-code-review/SKILL.md` copies, MCP config, and settings untouched; root `AGENTS.md` hash unchanged; skill copies remain byte-identical (`9fa4ab563f15e627b13bacbb17e53a03fd5892afb818678f91019075709cea16`).
- Ran `python -m pytest` (5 passed) and inspected `git status --short` / `git diff` (only new `Day-04/task-10.md` and `Day-04/prompt-log.md`; no tracked modifications).
- No commit or push performed.

### 6. Limitations / Uncertainties

- No standalone tokenizer packages were available; skill/body/MCP/OpenCode accounting token values are estimates, clearly labeled. Provider-reported counts are exact for the captured requests.
- A/B provider totals varied by 60 tokens on both sides between pairs while delta remained +413; only two pairs run. Temp `AGENTS.md` wrapper path differs from repo path; repo estimate 412 vs temp provider delta +413.
- MCP full definitions were measured directly from server response, but default Code Mode did not put them in the prompt; native-list cost is an estimate. Reason browse's initialization instructions were not observed in the prompt was not determined.
- Controlled session ran in an isolated temp replica (to isolate project stats), with a longer workspace path and without the 53-token `mcp-guidance` block observed in the real repo.
- No 200-turn run or live compaction was executed; compaction examples combine official documented behavior with explicitly labeled inference.
- Global usage stats include unrelated/current history; project-scoped snapshot and session export were used to isolate the controlled session.

## Pending User Judgment

- **Personal reflection / takeaways / user opinion on the measurements:** PENDING — intentionally left for the user; not invented by the agent.
- **Any follow-up exploration the user wants beyond the required measurements:** PENDING.
