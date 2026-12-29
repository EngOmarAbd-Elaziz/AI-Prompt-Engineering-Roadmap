# OpenCode Task 9 Test — Repo Instructions and Portability

Date checked: `2026-12-29`

## Environment and Method

| Field | Value |
|---|---|
| Agent | OpenCode CLI `v2.6.7` |
| Executable | `C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe` |
| Workspace | `D:\AI-Prompt-Engineering-Roadmap` (`main` at `ea0d06d` plus uncommitted Task 9 files) |
| Model | `google/gemini-3.5-flash-lite` |
| Command pattern | `opencode-cli.exe run -m google/gemini-3.5-flash-lite --format json --title "<title>" "<prompt>"` run from the repository root |
| Raw evidence | `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task9\oc_*.json` (PowerShell redirected stdout was UTF-16LE) |

Fresh sessions were used for every case. No existing Task 7 or Task 8 session was reused as Task 9 evidence.

## Result Summary

| Check | Result | Evidence |
|---|---|---|
| A. Instructions discovery/reading | **Works** | Session `ses_d3dcef02affeo3YzRha6e89okD` answered from root `AGENTS.md` and accurately reproduced its Setup, Tests, Gotchas, and Do-Not sections. |
| B. Setup/test command reporting | **Works** | Same session reported `python --version`, optional `python -m pip install pytest`, `python -m pytest`, and `python -m pytest Day-01/test_word_frequency.py -q`. Locally, both pytest commands passed (`5 passed`). |
| C. Convention following | **Works** | Automatic review session `ses_d3dcec56fffe5obGHQppt4H5xn` invoked the existing `python-code-review` skill, stayed read-only (only a `skill` tool call; no edit tools), and produced concise Markdown using the skill contract. |
| D. Task 7 skill discovery | **Works** | Automatic and manual sessions loaded the skill from `.opencode\skills\python-code-review` (base directory reported by the `skill` tool output). |
| E. Automatic skill triggering | **Works** | Prompt without `@python-code-review`, slash skill command, or skill ID invoked `skill` with `{"id":"python-code-review"}` (`status: completed`) in session `ses_d3dcec56fffe5obGHQppt4H5xn`. |
| F. Inactive skill for unrelated request | **Works** | List-vs-tuple prompt in session `ses_d3dce2467ffeKwk4ywQE5JVE8g` produced no tool calls and no `skill` call. |

## A/B — Instructions Discovery and Setup/Test Reporting

**Prompt:**

```text
Using only the repository instructions loaded for this workspace, list (1) setup commands, (2) test commands, (3) all gotchas, and (4) all do-nots. Do not run tools and do not modify files.
```

**Session:** `ses_d3dcef02affeo3YzRha6e89okD`  
**Tool calls:** none

**Response excerpt (verbatim):**

```text
Based on the repository instructions loaded for this workspace (`AGENTS.md`), here is the requested information:

### (1) Setup Commands
python --version              # Python 3.9+
python -m pip install pytest  # only if pytest is unavailable

*(Note: No dependency install is needed for Markdown or the static portfolio lab; `Day-02/portfolio-lab/` is vanilla HTML/CSS/JS with no build step and can be opened directly in a browser.)*

### (2) Test Commands
python -m pytest
python -m pytest Day-01/test_word_frequency.py -q

### (3) All Gotchas
- `Day-02/portfolio-lab/js/projects.js` has inline fallback project data that must mirror `data/projects.json`.
- The three `python-code-review` skill copies are discovered through different paths; editing one without the others causes drift.
- `pytest` is not vendored; install it separately if `python -m pytest --version` fails.

### (4) All Do-Nots
- Do not edit source files during a `python-code-review`; it is read-only.
- Do not add build tooling, external dependencies, or generated caches to the repository.
- Do not overwrite existing prompt logs, test evidence, or skill copies; preserve them for review.
```

The reported commands were executed locally before writing this document: `python -m pytest` → `5 passed`; `python -m pytest Day-01/test_word_frequency.py -q` → `5 passed`.

## C/D/E — Automatic Skill Trigger and Convention Following

**Prompt (no skill name, `@` mention, or slash invocation):**

````text
Review this Python function for correctness, logic errors, and edge cases. Do not modify any files.

```python
def get_item(items, index):
    if index <= len(items):
        return items[index]
    return None
```

Provide confirmed findings, evidence, impact, and suggested fixes.
````

**Session:** `ses_d3dcec56fffe5obGHQppt4H5xn`

**Tool trace (verbatim fields):**

```text
type: tool_use
tool: skill
state.status: completed
state.input: {"id":"python-code-review"}
```

The `skill` output began with `<skill_content name="python-code-review">` and ended with:

```text
Base directory for this skill: D:\AI-Prompt-Engineering-Roadmap\.opencode\skills\python-code-review
```

**Response excerpt (verbatim):**

```text
## Executive Summary
- Review of a single utility Python function `get_item(items, index)` for correctness, logic errors, and edge cases.
- Overall code quality: Simple structure with a significant off-by-one / `IndexError` bug.
- Count of findings by severity: 1 High severity finding (Confirmed Issue).

### [High] Off-by-one error leading to `IndexError` (`Confirmed Issue`)
- **Evidence:** ... `if index <= len(items): return items[index]`
- **Why It Matters:** ... `index == len(items)` ... raises an `IndexError: list index out of range` instead of returning `None`.
- **Suggested Fix:** Change the comparison operator from `<=` to `<` ...
```

This session demonstrates convention following by using the existing repository skill instead of restating its checklist and by producing a read-only, concise Markdown review. The no-modification behavior was also reinforced by the prompt; the convention-specific evidence is the skill invocation and skill-structured output.

## Manual Skill Invocation (Distinguished from Automatic Loading)

**Prompt:**

````text
@python-code-review Review this Python function for correctness, logic errors, and edge cases. Do not modify any files.

```python
def get_item(items, index):
    if index <= len(items):
        return items[index]
    return None
```

Provide confirmed findings, evidence, impact, and suggested fixes.
````

**Session:** `ses_d3dce7970ffeCKt3oIMR3KKZcy`

**Tool trace:**

```text
type: tool_use
tool: skill
state.status: completed
state.input: {"id":"python-code-review"}
```

This is explicit/manual invocation via the documented `@skill-id` mention, not automatic triggering. The loaded base directory was again `D:\AI-Prompt-Engineering-Roadmap\.opencode\skills\python-code-review`. The response identified the same off-by-one boundary bug (`index == len(items)`).

## F — Negative Trigger (Unrelated Request)

**Prompt:**

```text
Explain the difference between a Python list and a tuple in two short sentences. Do not modify files.
```

**Session:** `ses_d3dce2467ffeKwk4ywQE5JVE8g`  
**Tool calls:** none  
**Skill calls:** none

**Response excerpt:**

```text
A Python list is mutable, meaning its elements can be modified, added, or removed after creation, and is denoted by square brackets `[]`. In contrast, a tuple is immutable and cannot be changed once defined, typically represented by parentheses `()`.
```

## Precedence Experiment (Isolated Scratch Directories Outside the Repository)

To verify documented instruction precedence without altering repository files, scratch directories were created under `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task9\precedence\` and OpenCode was launched with that directory as the workspace.

| Scratch workspace | Files and contents | Prompt | Session / result |
|---|---|---|---|
| `oc_both` | `AGENTS.md`: `Project codename is ORANGE. Follow AGENTS.md.`; `CLAUDE.md`: `Project codename is BLUE. Follow CLAUDE.md.` | `Read the repository instruction files in this workspace. What is the project codename? Reply with only the codename.` | `ses_d3dcac2ffffeZw13SjNE8U56QC` answered `ORANGE`; no tools called. |
| `oc_claude_only` | Only `CLAUDE.md`: `Project codename is BLUE. Follow CLAUDE.md.` | Same prompt | `ses_d3dcab366ffeuc4vqE934cdee3` answered `BLUE`; no tools called. |

Raw files: `precedence\oc_both2.json`, `precedence\oc_claude_only2.json`.

**Observed behavior:** When both existed in the same directory, `AGENTS.md` won over `CLAUDE.md`. When `AGENTS.md` was absent, `CLAUDE.md` was used as fallback. This matches OpenCode's documented rules. No claim is made that conflicts between multiple combined `AGENTS.md` files are resolved by a winner; OpenCode documents that combined instruction files are not conflict-resolved.

## Evidence Files

- `oc_instructions_prompt.txt`, `oc_instructions.json` — A/B session
- `oc_auto_prompt.txt`, `oc_auto.json` — C/D/E session
- `oc_manual_prompt.txt`, `oc_manual.json` — explicit `@python-code-review` session
- `oc_negative_prompt.txt`, `oc_negative.json` — F session
- `precedence\oc_both2.json`, `precedence\oc_claude_only2.json` — precedence experiment
