# Extension Layer Map

This document maps the OpenCode / agentic extension stack in `D:\AI-Prompt-Engineering-Roadmap` from lowest-overhead to highest-integration:

`Prompt -> Skill -> Command -> Plugin -> MCP -> Hook`

Rule of thumb: **choose the lowest layer that reliably solves the task**.

---

## 1. Prompt

- **What it does**: Direct natural-language instructions sent in a single turn or session (`User Prompt`, optionally shaped by `AGENTS.md`).
- **When it should be used**: One-off questions, ad-hoc edits, or exploratory tasks that do not need repeatable packaging or code-level enforcement.
- **Concrete example in this repository**: Day 1 exercises (`Day-01/task-1.md` through `Day-01/task-4.md`), where structured prompts (`RTF`, `RISEN`, few-shot, XML delimiters) solve one-off tasks directly.
- **Why a lower layer suffices**: There is no lower layer; when a task is one-off, adding a Skill, Command, or Plugin adds unnecessary maintenance.

---

## 2. Skill

- **What it does**: A reusable, on-demand instruction package (`.opencode/skills/<name>/SKILL.md` + optional `references/` and `scripts/`) whose name and description load at startup, while the full body loads only when triggered.
- **When it should be used**: Multi-step domain workflows or review standards that should apply consistently across sessions without bloating every turn's context.
- **Concrete example in this repository**: `.opencode/skills/python-code-review/SKILL.md` (synchronized with `.agents/skills/python-code-review/SKILL.md` and `Day-03/skills/python-code-review/SKILL.md`).
- **Why a Prompt is not sufficient**: A plain prompt must be re-typed or pasted every session, whereas a Skill versions the workflow, bundles `references/review-checklist.md`, and loads progressively only when needed.

---

## 3. Command

- **What it does**: A user-invoked slash shortcut (`.opencode/commands/<name>.md`) that expands into a standardized prompt template and can bind a specific agent (such as `plan`) or model.
- **When it should be used**: Frequent, predictable, user-triggered workflows where you want a one-word invocation (`/repo-check`) with consistent output format.
- **Concrete example in this repository**: `.opencode/commands/repo-check.md` (`/repo-check`), which runs a read-only Git status and skill-sync check under the `plan` agent.
- **Why a Skill or Prompt is not sufficient**: A Prompt requires typing the full checklist each time; a Skill relies on model matching or `@skill` loading without binding an agent mode (`agent: plan`) or providing a direct `/command` template.

---

## 4. Plugin

- **What it does**: Server-side JavaScript/TypeScript code (`.opencode/plugins/<name>/index.js`) loaded at OpenCode startup with access to the runtime lifecycle (`setup(ctx)`), storage, and custom tool registration.
- **When it should be used**: Deterministic programmatic behavior, custom native tools, or runtime integrations that cannot be expressed reliably in Markdown instructions alone.
- **Concrete example in this repository**: `.opencode/plugins/task8-info/index.js` (`task8-repo-info`), which loads into the OpenCode server, registers the read-only `task8_repo_info` tool via `ctx.tool.transform`/`tools.add`, and was invoked successfully in a live session (measured context delta `+40` tokens; see [plugin-inventory.md](plugin-inventory.md)).
- **Why a Command or Skill is not sufficient**: Commands and Skills only guide the LLM via text; they cannot execute deterministic startup code or register a structured runtime tool in the OpenCode server.

---

## 5. MCP (Model Context Protocol)

- **What it does**: An external client-server protocol connecting OpenCode to out-of-process tools, APIs, or browser runtimes (`opencode mcp list`).
- **When it should be used**: When the agent needs standardized access to an external system (browser automation, database, external SaaS API) maintained outside the repository's local plugin code.
- **Concrete example in this environment**: `browse` configured in `C:\Users\Omar Rabih\.config\opencode\opencode.json` (`"command": ["C:\\Users\\Omar Rabih\\.local\\bin\\browse.exe", "mcp"]`). `opencode mcp list` currently reports `browse connected` (an earlier check observed it in `pending` state). *(Status: configured globally and connected; its tools were not invoked or tested in Task 8.)*
- **Why a Plugin is not sufficient**: When an integration already exists as a standalone MCP server (like a headless browser runtime), connecting via MCP avoids re-implementing and maintaining that server inside a project plugin.

---

## 6. Hook

- **What it does**: Event-driven lifecycle callbacks (for example, pre-tool or post-tool checks) that automatically intercept, validate, or block actions around agent execution without manual invocation.
- **When it should be used**: Hard guardrails or automatic post-action checks (such as blocking dangerous edits or running a formatter/linter automatically on every file write).
- **Concrete example in this environment**: **None configured / unavailable in this repository.** No project-level or global hook configuration was found in `D:\AI-Prompt-Engineering-Roadmap\.opencode\` or `C:\Users\Omar Rabih\.config\opencode\opencode.json`. *(Status: not configured and not tested in Task 8.)*
- **Why lower layers are not sufficient**: Prompts, Skills, and Commands are advisory or user-invoked; only a Hook (or a Plugin subscribing to lifecycle hooks) enforces automatic checks on every matching event without relying on the model to remember.
