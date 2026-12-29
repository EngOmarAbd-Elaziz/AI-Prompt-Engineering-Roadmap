# Duplication and Precedence

Date checked: `2026-12-29`

## 1. Real Duplication Example

### Primary example: `python-code-review` skill copies

The Task 7 skill exists as byte-identical copies in two runtime discovery locations plus one evidence location:

| Path | Role | Verified in Task 9 |
|---|---|---|
| `.opencode/skills/python-code-review/SKILL.md` (+ `references/review-checklist.md`) | OpenCode native project skill location | OpenCode `skill` tool output reported base directory `D:\AI-Prompt-Engineering-Roadmap\.opencode\skills\python-code-review` (`ses_d3dcec56fffe5obGHQppt4H5xn`) |
| `.agents/skills/python-code-review/SKILL.md` (+ `references/review-checklist.md`) | Antigravity workspace skill location (also an OpenCode compatibility location) | Antigravity read `D:\AI-Prompt-Engineering-Roadmap\.agents\skills\python-code-review\SKILL.md` and `references\review-checklist.md` (`5a69aa3c-8a00-47ce-a8f7-73016fe79520`) |
| `Day-03/skills/python-code-review/` | Task 7 evidence copy | Preserved unchanged; not loaded at runtime |

**Why duplication was necessary:** OpenCode documents project skills at `.opencode/skills/<skill-id>/SKILL.md` (with `.agents/skills` scanned as a compatibility source), while Antigravity documents workspace skills at `.agents/skills/<skill-folder>/SKILL.md`. Antigravity does not list `.opencode/skills` as a workspace skill location. In Task 9, OpenCode actually resolved the skill from `.opencode/skills` and Antigravity actually resolved it from `.agents/skills`. The Task 7 evidence copy is kept because Task 7 requires preserving its evidence; it is not a runtime path for either agent.

**Which agent/format required the duplicate:** Antigravity requires the `.agents/skills/` copy for its workspace skill discovery. OpenCode's native project location is `.opencode/skills/`, which OpenCode selected in this repo. The duplicated content is the full `SKILL.md` (frontmatter + instructions) and its `references/review-checklist.md`.

**Maintenance cost / risk:**
- The three `SKILL.md` files and the reference checklist can drift if only one copy is edited. The observed SHA-256 of all three `SKILL.md` files before/after Task 9 is `9fa4ab563f15e627b13bacbb17e53a03fd5892afb818678f91019075709cea16`.
- Tests in Task 9 only exercise the paths each agent chooses (`.opencode/skills` for OpenCode; `.agents/skills` for Antigravity). A change to `Day-03/skills/python-code-review/` alone would pass runtime tests while evidence drifts; a change to `.agents/skills` alone would affect Antigravity but OpenCode could still load the `.opencode` copy (documented precedence below).
- Requirement: update all three copies together and verify hashes/byte equality. Do not change only one copy.

### Secondary required duplication: root `AGENTS.md`

`AGENTS.md` at the repository root is the live portable instruction file. `Day-03/portability/AGENTS.md` is a documentation copy required by the Task 9 deliverable layout. The root file is what both agents loaded; the documentation copy must be kept byte-identical to avoid review drift.

## 2. Instruction-File Precedence (Per Agent, Not Universal)

No single universal precedence order is claimed. The following records only what is documented and experimentally verified for the two tested agents.

### OpenCode `v2.6.7`

**Documented rules** ([OpenCode Instructions](https://opencode.ai/docs/rules/), checked `2026-12-29`):
- Loads global `~/.config/opencode/AGENTS.md` followed by every `AGENTS.md` from the workspace directory toward the home directory (for workspaces outside home, it stops at the project root).
- Combines instruction files in this order: global → nearest workspace → ... → project root. It explicitly **does not resolve conflicts** between combined `AGENTS.md` files.
- In a directory without `AGENTS.md`, `CLAUDE.md` is read as a fallback. A directory's `AGENTS.md` always wins over its `CLAUDE.md`.
- Nested `AGENTS.md` below the workspace are discovered later and appended in discovery order.
- Skills are selected by ID; later sources override earlier ones for the same ID. Documented source order (lower to higher): built-in skills → `.claude/skills` → `.agents/skills` → `~/.config/opencode/skills` → project `.opencode/skills` → explicit `skills` config entries ([OpenCode Skills](https://opencode.ai/docs/skills/), checked `2026-12-29`).

**Experimentally verified in Task 9** (isolated scratch directories outside the repository, no repo files changed):
- `oc_both`: `AGENTS.md` said codename ORANGE; `CLAUDE.md` said codename BLUE. Fresh OpenCode session `ses_d3dcac2ffffeZw13SjNE8U56QC` answered **ORANGE** → `AGENTS.md` wins over `CLAUDE.md`. Test doc: [tests/opencode-test.md](tests/opencode-test.md) precedence section.
- `oc_claude_only`: no `AGENTS.md`, `CLAUDE.md` said BLUE. Session `ses_d3dcab366ffeuc4vqE934cdee3` answered **BLUE** → `CLAUDE.md` fallback works when `AGENTS.md` is absent.
- `python-code-review` duplicate skill: OpenCode loaded the `.opencode/skills` copy, consistent with documented higher project-source precedence over `.agents/skills`.

**Unclear / undocumented:** Exact behavior for contradictory content spread across multiple combined `AGENTS.md` files is not resolved by a precedence winner; OpenCode documents that it combines them without resolving conflicts. Treat conflicting `AGENTS.md` files as an authoring error rather than relying on a winner. Nested-file loading order is documented but was not separately tested in Task 9.

### Antigravity `v1.6.5` (CLI; IDE `v1.107.0` installed)

**Documented rules** ([Antigravity Rules](https://antigravity.google/docs/rules), [Customization discovery](https://antigravity.google/docs/customization-discovery), checked `2026-12-29`):
- Rules are **cumulative, not replacement-based**: Antigravity combines every rule it finds into the agent's context.
- Loads directory-scoped `AGENTS.md`, `GEMINI.md`, `.agents/AGENTS.md`, `.agents/GEMINI.md`, and `.agents/rules/*.md` from the workspace folder and parents up to the repository root; it does not load subfolder rule files below the workspace folder.
- Standalone `AGENTS.md` / `GEMINI.md` files are always active and do not require frontmatter.
- Rules do not replace each other; Antigravity loads every rule it finds.
- Skills with the same name resolve by priority: personal repository folder (if configured) → workspace `.agents/` → personal `~/.gemini/config/` → personal `~/.agents/skills/` → built-in; CLI-only `~/.gemini/antigravity-cli/skills/` and `~/.gemini/skills/` take priority over all of these ([Customization discovery](https://antigravity.google/docs/customization-discovery)).

**Experimentally verified in Task 9** (isolated scratch workspace outside the repository):
- `ag_both`: `AGENTS.md` said codename ALPHA; `GEMINI.md` said codename BETA. Fresh Antigravity conversation `08421325-28d1-47ff-9c59-070161d48d83` reported that both files were loaded into `<user_rules>` and listed **ALPHA** (from `AGENTS.md`) and **BETA** (from `GEMINI.md`). This confirms cumulative loading of the two instruction files. Test doc: [tests/second-agent-test.md](tests/second-agent-test.md) precedence section.

**Unclear / undocumented:** When two instruction files state contradictory rules, the documentation does not define a conflict winner (and the experiment showed both loaded). Conflict-resolution behavior between contradictory rules is therefore **unknown**; authors should avoid conflicting instructions rather than rely on an order. Skill-name conflict precedence is documented above but was not conflict-tested experimentally in Task 9.

### Agent Skills specification

The [Agent Skills specification](https://agentskills.io/specification) (checked `2026-12-29`) defines the `SKILL.md` format, frontmatter fields, progressive disclosure, and optional directories. It does **not** define repository instruction-file precedence; that remains agent-specific.

## 3. Sources and Dates

All official documentation links above were checked on `2026-12-29`. Only documented behavior is attributed to those sources; only the specific sessions listed under "Experimentally verified" are attributed to Task 9 experiments.
