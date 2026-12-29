# Task 9 — Repo Instructions and Portability Audit

Date checked: `2026-12-29`

## Scope

This directory documents the portable repository instructions in root [`AGENTS.md`](../../AGENTS.md) and the two-agent portability tests performed in `D:\AI-Prompt-Engineering-Roadmap`.

## Deliverables

- [`AGENTS.md`](AGENTS.md) — Documentation copy of the active root `AGENTS.md` (kept byte-identical; root file is the live instruction file).
- [`portability-matrix.md`](portability-matrix.md) — Component × agent matrix with documented support, experimental results, evidence, official sources, and dates checked.
- [`duplication-and-precedence.md`](duplication-and-precedence.md) — Real duplication example, maintenance risk, and per-agent precedence behavior.
- [`tests/opencode-test.md`](tests/opencode-test.md) — Real OpenCode v2.6.7 test transcripts (instructions, auto/manual skill, negative trigger, precedence).
- [`tests/second-agent-test.md`](tests/second-agent-test.md) — Real Antigravity CLI v1.6.5 test transcripts (instructions, auto/manual skill, negative trigger, precedence).

## Environment Tested

| Component | Version / Path |
|---|---|
| Repository | `D:\AI-Prompt-Engineering-Roadmap` (`main` at `ea0d06d` plus uncommitted Task 9 files) |
| OpenCode CLI | `opencode v2.6.7` at `C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe` |
| Antigravity CLI | `agy.exe v1.6.5` at `C:\Users\Omar Rabih\.gemini\bin\agy.exe` (headless `-p`) |
| Antigravity IDE | Installed `v1.107.0`; Task 9 tests used the headless CLI surface |
| Python / pytest | Python `3.14.0`; pytest `9.2.0` |
| Test model (OpenCode) | `google/gemini-3.5-flash-lite` |
| Test model (Antigravity) | CLI default signed-in model (no `--model` override) |

## Root `AGENTS.md` Validation

- Length: **32 lines** (`< 60`).
- Sections: Setup, Tests, Conventions, Gotchas, Do Not.
- Gotchas: **exactly 3** bullets.
- Do-Not items: **exactly 3** bullets.
- Setup/test commands verified locally:
  - `python -m pytest` → **5 passed**.
  - `python -m pytest Day-01/test_word_frequency.py -q` → **5 passed**.
- Skill procedure is referenced, not duplicated: the root file points Python code-review requests to the existing `python-code-review` skill.
- Both agents accurately reported the requested `AGENTS.md` sections from fresh sessions (see test transcripts).

## Key Results

| Check | OpenCode v2.6.7 | Antigravity CLI v1.6.5 |
|---|---|---|
| Discovers and reads `AGENTS.md` | **Works** — `ses_d3dcef02affeo3YzRha6e89okD` | **Works** — conversation `ee4eac14-81b2-48f5-820c-30968c727f6d` |
| Reports setup/test commands accurately | **Works** — exact commands reported; locally verified 5 passed | **Works** — exact commands reported; locally verified 5 passed |
| Follows repository conventions | **Works** — read-only review used the existing skill and contract | **Works** — read-only review used `.agents/skills` skill files |
| Discovers the Task 7 Python skill | **Works** — `.opencode/skills/python-code-review` | **Works** — `.agents/skills/python-code-review` |
| Automatic skill triggering | **Works** — `skill` tool called with `{"id":"python-code-review"}` | **Works** — `read_file` on `SKILL.md` and `references/review-checklist.md` |
| Manual skill invocation | **Works** — `@python-code-review` → `skill` tool call | **Works** — `/python-code-review` → `expanded_commands: skill` |
| Negative trigger (unrelated request) | **Works** — no skill call | **Works** — no skill read/tool call |
| Instruction conflict behavior | **Verified:** `AGENTS.md` wins over same-dir `CLAUDE.md`; `CLAUDE.md` fallback works | **Verified cumulative:** both `AGENTS.md` and `GEMINI.md` loaded; conflict resolution undocumented/unknown |

No claim is made that `AGENTS.md` or skills behave identically beyond these tested cases; see the matrix for documented-only items and sources.

## Evidence Location

Raw task-9 test outputs are preserved under:

`C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task9\`

Key files include `oc_instructions.json`, `oc_auto.json`, `oc_manual.json`, `oc_negative.json`, `ag_instructions.json`, `ag_auto_stream.txt`, `ag_manual_stream.txt`, `ag_negative_stream.txt`, and `precedence\oc_both2.json`, `precedence\oc_claude_only2.json`, `precedence\ag_both2.json`.

Task 7 files, all three `python-code-review` skill copies, and Task 8 evidence under `Day-03/stack/` were not modified.
