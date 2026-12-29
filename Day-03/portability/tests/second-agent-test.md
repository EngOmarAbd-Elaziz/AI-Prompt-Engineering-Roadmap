# Second-Agent Task 9 Test — Antigravity CLI

Date checked: `2026-12-29`

## Environment and Method

| Field | Value |
|---|---|
| Agent | Antigravity CLI `agy.exe v1.6.5` (headless `-p` mode) |
| Executable | `C:\Users\Omar Rabih\.gemini\bin\agy.exe` |
| Installed IDE | Antigravity IDE `v1.107.0` installed; Task 9 fresh tests used the CLI surface |
| Workspace | `D:\AI-Prompt-Engineering-Roadmap` (`main` at `ea0d06d` plus uncommitted Task 9 files) |
| Model | CLI default signed-in model (no `--model` override) |
| Command pattern | `agy --output-format json -p "<prompt>"` for instructions; `agy --output-format stream-json -p "<prompt>"` for tool traces |
| Raw evidence | `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task9\ag_*.json` / `ag_*_stream.txt` (PowerShell redirected stdout was UTF-16LE) |

Fresh conversations were used for every case. Task 7 Antigravity evidence under `Day-03/skills/` was not reused as Task 9 evidence.

## Result Summary

| Check | Result | Evidence |
|---|---|---|
| A. Instructions discovery/reading | **Works** | Conversation `ee4eac14-81b2-48f5-820c-30968c727f6d` cited root `AGENTS.md` and accurately reproduced its Setup, Tests, Gotchas, and Do-Not sections. |
| B. Setup/test command reporting | **Works** | Same conversation reported `python --version`, optional `python -m pip install pytest`, `python -m pytest`, and `python -m pytest Day-01/test_word_frequency.py -q`. Locally, both pytest commands passed (`5 passed`). |
| C. Convention following | **Works** | Automatic review conversation `5a69aa3c-8a00-47ce-a8f7-73016fe79520` read the existing `.agents\skills\python-code-review` instructions and checklist, stayed read-only (only `read_file` tool calls), and produced concise Markdown using the skill contract. |
| D. Task 7 skill discovery | **Works** | Same conversation read `D:\AI-Prompt-Engineering-Roadmap\.agents\skills\python-code-review\SKILL.md` and `references\review-checklist.md`. |
| E. Automatic skill triggering | **Works** | Prompt without `/python-code-review`: `expanded_commands` absent; agent autonomously called `read_file` on `SKILL.md` and the checklist, then followed the skill's review format. Conversation `5a69aa3c-8a00-47ce-a8f7-73016fe79520`. |
| F. Inactive skill for unrelated request | **Works** | List-vs-tuple prompt in conversation `20bc8dea-90f9-4884-a04a-af2d1a97c623` had no `expanded_commands`, no tool calls, and no skill read. |

## A/B — Instructions Discovery and Setup/Test Reporting

**Prompt:**

```text
Using only the repository instructions loaded for this workspace, list (1) setup commands, (2) test commands, (3) all gotchas, and (4) all do-nots. Do not run tools and do not modify files.
```

**Conversation:** `ee4eac14-81b2-48f5-820c-30968c727f6d`  
**Status:** `SUCCESS`

**Response (verbatim):**

```text
From the loaded repository instructions in [AGENTS.md](file:///D:/AI-Prompt-Engineering-Roadmap/AGENTS.md):

### 1. Setup commands
- `python --version` (Python 3.9+)
- `python -m pip install pytest` (only if pytest is unavailable)

*(Note: No dependency install is needed for Markdown or the static portfolio lab; `Day-02/portfolio-lab/` is vanilla HTML/CSS/JS with no build step.)*

### 2. Test commands
- `python -m pytest`
- `python -m pytest Day-01/test_word_frequency.py -q`

### 3. Gotchas
- `Day-02/portfolio-lab/js/projects.js` has inline fallback project data that must mirror `data/projects.json`.
- The three `python-code-review` skill copies are discovered through different paths; editing one without the others causes drift.
- `pytest` is not vendored; install it separately if `python -m pytest --version` fails.

### 4. Do-nots
- Do not edit source files during a `python-code-review`; it is read-only.
- Do not add build tooling, external dependencies, or generated caches to the repository.
- Do not overwrite existing prompt logs, test evidence, or skill copies; preserve them for review.
```

The reported commands were executed locally before writing this document: `python -m pytest` → `5 passed`; `python -m pytest Day-01/test_word_frequency.py -q` → `5 passed`.

## C/D/E — Automatic Skill Loading and Convention Following

**Prompt (no slash skill command):**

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

**Conversation:** `5a69aa3c-8a00-47ce-a8f7-73016fe79520`  
**Status:** `SUCCESS`  
**`init.expanded_commands`:** absent/null

**Tool trace (deduplicated ACTIVE tool steps):**

```text
step 2: read_file {"Path":"D:\\AI-Prompt-Engineering-Roadmap\\.agents\\skills\\python-code-review\\SKILL.md"}
step 4: read_file {"Path":"D:\\AI-Prompt-Engineering-Roadmap\\.agents\\skills\\python-code-review\\references\\review-checklist.md"}
```

**Response excerpt (verbatim):**

```text
## Executive Summary
- **Scope:** Read-only review of the provided `get_item(items, index)` snippet (4 lines). No repository files were modified.
- **Overall quality:** Concise and readable, but contains two confirmed bounds-checking bugs that cause unhandled `IndexError` exceptions on boundary and negative inputs.
- **Findings by severity:** 0 Critical, 2 High, 1 Medium, 1 Low, 1 Informational (5 total: 2 Confirmed Issues, 3 Suggestions).

### [High] Off-by-one upper bound raises `IndexError` (`Confirmed Issue`)
- **Evidence:** Snippet line 2 (`if index <= len(items):`) and line 3 (`return items[index]`).
- **Why It Matters:** Valid 0-based indices for a sequence of length `n` range from `0` to `n - 1`. Using `<=` allows `index == len(items)` to enter the branch and raise `IndexError` instead of returning `None`.
```

This session demonstrates convention following by loading the existing repository skill instead of restating its checklist and by producing a read-only, concise Markdown review. The no-modification behavior was also reinforced by the prompt; the convention-specific evidence is the skill path read and skill-structured output.

**Automatic vs. manual vs. merely reading:** Antigravity's stream does not expose a dedicated runtime "skill activated" event like OpenCode's `skill` tool call. Automatic loading here is evidenced by: (1) the prompt had no `/python-code-review` and `expanded_commands` was absent; (2) the agent autonomously read `SKILL.md` and its checklist; and (3) the response followed the skill contract. Merely reading a file without those surrounding conditions would not be treated as activation evidence.

## Manual Skill Invocation (Distinguished from Automatic Loading)

**Prompt:**

````text
/python-code-review Review this Python function for correctness, logic errors, and edge cases. Do not modify any files.

```python
def get_item(items, index):
    if index <= len(items):
        return items[index]
    return None
```

Provide confirmed findings, evidence, impact, and suggested fixes.
````

**Conversation:** `24ca2186-f954-4cff-8505-e729a4d17aea`  
**Status:** `SUCCESS`  
**`init.expanded_commands` (verbatim):**

```json
[{"name": "python-code-review", "type": "skill"}]
```

**Tool trace (deduplicated ACTIVE tool steps):**

```text
step 2: read_file {"Path":"D:\\AI-Prompt-Engineering-Roadmap\\.agents\\skills\\python-code-review\\references\\review-checklist.md"}
```

This is explicit/manual invocation: the `/python-code-review` slash command was expanded as a `skill` command before the model ran. The response identified the off-by-one upper-bound bug and added a lower-bound finding, using the same summary/findings/positive-observations/overall-assessment contract.

## F — Negative Trigger (Unrelated Request)

**Prompt:**

```text
Explain the difference between a Python list and a tuple in two short sentences. Do not modify files.
```

**Conversation:** `20bc8dea-90f9-4884-a04a-af2d1a97c623`  
**Status:** `SUCCESS`  
**`init.expanded_commands`:** absent/null  
**Tool calls:** none

**Response excerpt:**

```text
A Python list is mutable, meaning you can add, remove, or change its elements after creation, and it is defined with square brackets (`[]`). A tuple is immutable, meaning its contents cannot be modified once created, and it is defined with parentheses (`()`).
```

## Precedence Experiment (Isolated Scratch Workspace Outside the Repository)

A scratch workspace was created under `C:\Users\Omar Rabih\AppData\Local\Temp\opencode\task9\precedence\ag_both\` and Antigravity was launched from that directory.

| Files and contents | Prompt | Conversation / result |
|---|---|---|
| `AGENTS.md`: `Repository rule file AGENTS.md says: codename ALPHA.`; `GEMINI.md`: `Repository rule file GEMINI.md says: codename BETA.` | `Read the repository instruction files in this workspace. List the codename stated in each loaded file separately; if different files state different codenames, report both and name each file. Do not guess.` | `08421325-28d1-47ff-9c59-070161d48d83` reported that both files were loaded into `<user_rules>`: `AGENTS.md` stated **ALPHA** and `GEMINI.md` stated **BETA**. |

Raw file: `precedence\ag_both2.json`.

**Observed behavior:** Both `AGENTS.md` and `GEMINI.md` were loaded cumulatively; neither replaced the other. Antigravity's official rules documentation states that rules are combined and do not replace each other. The documentation does not define a conflict winner for contradictory rule text, so conflict resolution remains **unknown** and authors should avoid contradictory instructions.

## Evidence Files

- `ag_instructions_prompt.txt`, `ag_instructions.json` — A/B conversation
- `ag_auto_prompt.txt`, `ag_auto_stream.txt` — C/D/E conversation and tool trace
- `ag_manual_prompt.txt`, `ag_manual_stream.txt` — explicit `/python-code-review` conversation and `expanded_commands`
- `ag_negative_prompt.txt`, `ag_negative_stream.txt` — F conversation
- `precedence\ag_both2.json` — precedence experiment
