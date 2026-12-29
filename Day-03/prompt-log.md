# Day 03 — Prompt Log

## Task 8 — Plugins, Worktrees, Commands, and Subagents (`2026-12-29`)

- **Environment**: `opencode v2.6.7` (`C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe`), repository `D:\AI-Prompt-Engineering-Roadmap` (`main` at `1060fbd`).
- **Artifacts created**:
  - Local plugin: `.opencode/plugins/task8-info/index.js` (`task8-repo-info`) — verified loaded at server startup via `--standalone --print-logs --log-level debug plugin list`.
  - Worktree: `task8-stack` created via `opencode api worktree.create` at `C:\Users\Omar Rabih\.local\share\opencode\worktree\72d26f\task8-stack` (`1060fbd (detached HEAD)`), leaving `D:\AI-Prompt-Engineering-Roadmap` intact on `main`.
  - Reusable command: `.opencode/commands/repo-check.md` (`/repo-check`, `agent: plan`) — verified expanded via `session.command` (`ses_d3e23fa5bffeaUNMrNcpTTc38f`) and executed via `opencode run` (`ses_d3e21c450ffe9GOw1jnFNPhS4T`).
  - Reviewer subagent: `.opencode/agents/reviewer.md` (`mode: subagent`, `edit` and `shell` denied) — verified resolved permissions via `opencode debug agents` and invoked via `subagent` delegation (`ses_d3e214947ffe6xszcYVcxMGUuC` -> `ses_d3e2137daffea1WVyz2BUZ33x2`).
  - Documentation: `Day-03/stack/` (`README.md`, `plugin-inventory.md`, `security-note.md`, `worktree-demo.md`, `command-demo.md`, `subagent-demo.md`, `layer-map.md`).
- **Notes**:
  - `opencode worktree create` is not a top-level CLI subcommand in `v2.6.7`; `opencode api worktree.create` was used instead.
  - Initial pass: `task8_repo_info` tool execution and isolated plugin token delta were not separately tested/measured; recorded honestly as `PARTIAL` (evidence preserved in `Day-03/stack/plugin-inventory.md`).
  - Final verification pass: corrected plugin registration to the v2.6.7 `ctx.tool.transform`/`tools.add` API; invoked `task8_repo_info` successfully in live session `ses_d3df9243fffeH7Kit10ZKEpu9T` (`status: completed`, output `{"plugin":"task8-repo-info","mode":"read-only","purpose":"Task 8 local plugin verification"}`, no tool-execution errors).
  - Final verification pass A/B context cost (same model/prompt/repo): plugin enabled `7,566` vs disabled `7,526` first-step input tokens (`+40` measured); confirmatory pair `7,535` vs `7,495` (`+40` measured). See `Day-03/stack/plugin-inventory.md` for method and limitations.
  - Worktree note: `opencode worktree create` was not a successful CLI command in v2.6.7; creation used the `opencode api worktree.create` API workaround.
  - Task 7 evidence (`Day-03/skills/`) and all three `SKILL.md` copies remain unmodified; no commits or pushes were made.

## Task 9 ? Repo Instructions and Portability Audit (`2026-12-29`)

- **Environment**: `opencode v2.6.7`, Antigravity CLI `agy.exe v1.6.5` (headless `-p`; Antigravity IDE `v1.107.0` installed), repository `D:\AI-Prompt-Engineering-Roadmap` (`main` at `ea0d06d`), Python `3.14.0`, pytest `9.2.0`.
- **Artifacts created**:
  - Root `AGENTS.md` (32 lines; Setup, Tests, Conventions, exactly 3 Gotchas, exactly 3 Do-Nots; references the existing `python-code-review` skill instead of duplicating it). Verified `python -m pytest` and `python -m pytest Day-01/test_word_frequency.py -q` both pass (`5 passed`).
  - `Day-03/portability/README.md`, `AGENTS.md` (byte-identical documentation copy), `portability-matrix.md`, `duplication-and-precedence.md`.
  - `Day-03/portability/tests/opencode-test.md`, `Day-03/portability/tests/second-agent-test.md`.
- **OpenCode tests (fresh sessions)**:
  - Instructions/setup-tests: `ses_d3dcef02affeo3YzRha6e89okD` ? reported `AGENTS.md` content and exact commands.
  - Automatic skill trigger + convention/skill discovery: `ses_d3dcec56fffe5obGHQppt4H5xn` ? `skill` tool called with `{"id":"python-code-review"}`; base `.opencode\skills\python-code-review`.
  - Manual `@python-code-review`: `ses_d3dce7970ffeCKt3oIMR3KKZcy` ? same `skill` tool call.
  - Negative trigger (list vs tuple): `ses_d3dce2467ffeKwk4ywQE5JVE8g` ? no tool calls.
  - Precedence scratch runs: `ses_d3dcac2ffffeZw13SjNE8U56QC` answered `ORANGE` (`AGENTS.md` over `CLAUDE.md`); `ses_d3dcab366ffeuc4vqE934cdee3` answered `BLUE` (`CLAUDE.md` fallback).
- **Antigravity CLI tests (fresh conversations)**:
  - Instructions/setup-tests: `ee4eac14-81b2-48f5-820c-30968c727f6d` ? cited `AGENTS.md` and exact commands.
  - Automatic skill trigger + convention/skill discovery: `5a69aa3c-8a00-47ce-a8f7-73016fe79520` ? no `expanded_commands`; autonomous `read_file` on `.agents\skills\python-code-review\SKILL.md` and `references\review-checklist.md`.
  - Manual `/python-code-review`: `24ca2186-f954-4cff-8505-e729a4d17aea` ? `expanded_commands` contained `{"name":"python-code-review","type":"skill"}`.
  - Negative trigger (list vs tuple): `20bc8dea-90f9-4884-a04a-af2d1a97c623` ? no tool calls.
  - Precedence scratch run: `08421325-28d1-47ff-9c59-070161d48d83` ? loaded both `AGENTS.md` (ALPHA) and `GEMINI.md` (BETA) cumulatively; conflict winner undocumented/unknown.
- **Notes**:
  - Antigravity's CLI trace has no distinct internal skill-activation event; automatic loading is inferred from no slash expansion, autonomous reads of the skill/checklist, and response adherence to the skill contract (distinguished from explicit `/python-code-review` expansion).
  - Raw Task 9 test outputs are preserved under `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task9\`.
  - All three `python-code-review/SKILL.md` copies remained byte-identical (`9fa4ab563f15e627b13bacbb17e53a03fd5892afb818678f91019075709cea16`); Task 7 evidence and `Day-03/stack/` Task 8 evidence were not modified. No commits or pushes were made.
