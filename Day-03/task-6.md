# Task 6 — Skills: Packaging Judgment

## 1. Decision Table

| Scenario | Correct Layer | Justification |
|---|---|---|
| Explain recursion once to a student | Prompt | A one-time task does not need reusable instructions. |
| Review code using the same criteria across projects | Skill | A repeatable workflow with reusable judgment. |
| Follow project rules and test commands | AGENTS.md | Persistent project-wide instructions. |
| Read GitHub issues and pull requests | MCP | Connects the agent to an external service. |
| Add tools, hooks, and extra agent capabilities | Plugin | Extends the agent through packaged functionality. |

---

## 2. Annotate a Real `SKILL.md`

**Source analyzed:** Anthropic [`skill-creator/SKILL.md`](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) (485 lines).

### Metadata (`name` field)

```yaml
name: skill-creator
```

- Located in the YAML frontmatter at the top of `SKILL.md`.
- Acts as the unique identifier for the skill. Under the skill's **Progressive Disclosure** model, `name` and `description` (~100 words combined) remain in context at all times so the agent knows the skill exists without loading the full 485-line body until needed.
- When updating an existing skill, the instructions explicitly require preserving the original `name` frontmatter field and directory name unchanged.

### Trigger (`description` field)

```yaml
description: Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to create a skill from scratch, edit, or optimize an existing skill, run evals to test a skill, benchmark skill performance with variance analysis, or optimize a skill's description for better triggering accuracy.
```

- Serves as the **primary triggering mechanism** (as stated in the `Write the SKILL.md` section, all "when to use" information belongs in `description`, not in the body).
- Combines **what the skill does** (create, modify, improve, and measure skills) with **specific activation contexts**:
  - Creating a skill from scratch.
  - Editing or optimizing an existing skill.
  - Running evals to test a skill.
  - Benchmarking skill performance with variance analysis.
  - Optimizing a skill's description for better triggering accuracy.

### Procedure (body instructions and workflow)

The Markdown body (`# Skill Creator`) defines an iterative, flexible workflow that adapts to where the user is in the skill-building lifecycle:

1. **Capture Intent & Interview/Research:** Determine what the skill should enable, when it should trigger, the expected output format, and whether test cases are needed (recommended for objectively verifiable tasks, optional for subjective ones). Ask clarifying questions about edge cases and research context using available MCPs.
2. **Write the `SKILL.md`:** Structure the skill folder (`SKILL.md` plus optional `scripts/`, `references/`, and `assets/`), keep `SKILL.md` ideally under 500 lines, use imperative instructions, and apply Progressive Disclosure (three levels: metadata → `SKILL.md` body → bundled resources).
3. **Run & Evaluate Test Cases:** Spawn with-skill and baseline runs in parallel, draft assertions while runs execute, capture timing data, grade and aggregate results, and launch `eval-viewer/generate_review.py` so the human can review outputs before the agent revises the skill.
4. **Improve the Skill:** Revise based on user feedback and benchmark gaps, repeating the eval loop until satisfied (with optional blind A/B comparison using `agents/comparator.md` and `agents/analyzer.md`).
5. **Optimize Description & Package:** Optionally generate trigger eval queries and run the description optimization loop (`claude -p`), then package the skill if `present_files` is available.
6. **Environment Adaptations:** Includes dedicated sections adapting the workflow for **Claude.ai** (single-threaded, no subagents or `claude -p`) and **Cowork** (`--static` eval viewer HTML and `feedback.json` download).

### Output Contract (expected deliverables and structure)

The deliverables produced by `skill-creator` depend on how much of the workflow the user runs:

- **Core Deliverable — Skill Directory (`<skill-name>/`):**
  - Required `SKILL.md` containing YAML frontmatter (`name`, `description`) and Markdown instructions.
  - Optional bundled resources: `scripts/` (executable code), `references/` (on-demand docs), and `assets/` (output templates, icons, fonts).
- **Conditional Deliverables — Evaluation Artifacts (when the evaluation workflow is performed, per `references/schemas.md`):**
  - Test definitions and outputs (`evals.json`, `grading.json`, `benchmark.json`) if test cases and benchmarking are run (note that `SKILL.md` explicitly allows skipping quantitative evals for subjective skills or when the user chooses a lighter workflow).
  - Human-reviewable evaluation output via `eval-viewer/generate_review.py` (interactive server or `--static <output_path>` HTML) when test cases are reviewed in the viewer.
- **Optional Deliverable — Packaged Skill Archive (when packaging and file presentation are available):**
  - A `.skill` file generated by `python -m scripts.package_skill <path/to/skill-folder>` when `present_files` (or packaging) is available and requested.

---

## 3. Trigger Predictions

> **Important:** The table below records **predictions made BEFORE testing**, not actual test results. No trigger tests have been executed.

| Test Prompt | Predicted Result |
|---|---|
| Create a new skill for reviewing Python code | Should Trigger |
| Improve an existing SKILL.md trigger | Should Trigger |
| Run evals comparing two skill versions | Should Trigger |
| Explain Python decorators | Should Not Trigger |
| Create a responsive portfolio using HTML/CSS | Should Not Trigger |

---

## 4. Reflection

- **When a Prompt is enough:** A plain Prompt is sufficient for one-off, ad-hoc tasks (such as explaining recursion once to a student) where the instructions do not need to be reused, versioned, or shared across sessions.
- **When a Skill is more appropriate:** A Skill is appropriate when a task is a **repeatable workflow with reusable judgment** (such as reviewing code with consistent criteria across multiple projects or creating and evaluating skills). Packaging it into a `SKILL.md` with Progressive Disclosure keeps the workflow consistent without cluttering every conversation's context.
- **Why `AGENTS.md`, `MCP`, and `Plugins` solve different problems:**
  - **`AGENTS.md`** provides persistent, project-wide rules and conventions (e.g., repository structure, coding standards, and test commands) that apply automatically within a specific codebase.
  - **`MCP` (Model Context Protocol)** solves external connectivity by giving the agent standardized access to external services, APIs, and tools (such as reading GitHub issues and pull requests).
  - **`Plugins`** solve distribution and capability extension by bundling tools, hooks, skills, and extra agent capabilities into an installable package.
