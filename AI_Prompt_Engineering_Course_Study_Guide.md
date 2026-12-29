# Comprehensive Technical Study Guide: AI Prompt Engineering & Agent Workflows

> **Purpose of this Document**: This study guide is a complete, self-contained technical reference reconstructed from **all four recorded training sessions** (`Session 1` through `Session 4`, totaling ~5 hours 42 minutes). It is designed so that another AI assistant can teach you the entire course step-by-step without needing to watch the videos.
>
> **Conventions Used**:
> - Timestamps `[MM:SS]` or `[HH:MM:SS]` refer to the exact position in each recorded session.
> - Technical terminology is preserved in English.
> - `[Technical Clarification]` marks brief explanatory notes added for beginner clarity, distinct from what the instructor explicitly demonstrated or stated.

---

## 1. Course Overview

- **Total Duration**: 4 Sessions (~05:42:23 total)
  - **Session 1** (`01:27:28`): LLM Internals, Tokenization, Context Windows, Prompt Anatomy, Frameworks (`RTF`, `RISEN`), Techniques (`Zero-Shot`, `Few-Shot`, `CoT`, `Meta-Prompting`), and Model Parameters (`Temperature`, `Top-P`, `Thinking Level`).
  - **Session 2** (`01:21:16`): Chatbots vs. Agentic AI, What a **Harness** Is, Installing & Using **OpenCode CLI**, `AGENTS.md` (`/init`), **Build vs. Plan Mode** (`Shift+Tab`), **Skills**, and **Plannotator**.
  - **Session 3** (`01:02:47`): Skill Loading Mechanics, Harnesses vs. Models vs. SDKs, Global vs. Local Skills, `grill-me`, the **Agent Feedback Loop**, **Subagents & Orchestration Patterns** (`Sequential`, `Concurrent`, `Hierarchical`, `Group Chat`), Context Isolation, and Cost/Model Trade-offs.
  - **Session 4** (`01:30:52`): **MCP (Model Context Protocol)**, **Playwright MCP** Browser Automation, Scoping Community Skills (`architecture-designer`), End-to-End Build of **Habit Arcade** with Autonomous Visual Verification, **Rules & Hooks**, and **Context Engineering**.
- **Core Philosophy**: Prompt Engineering is not memorizing magic tricks—it is understanding how LLMs and Agent Harnesses work so you can engineer the **entire context** (System Prompts, `AGENTS.md`, Plans, Skills, Subagents, MCPs, and Hooks) for reliable, repeatable results.

---

## 2. Complete Session-by-Session Explanations

### Session 1: LLM Fundamentals & Core Prompt Engineering (`01:27:28`)

#### 1.1 How LLMs Work (`03:30 – 15:00`)
- **Next-Token Prediction**: An LLM is an advanced statistical autocomplete engine trained on massive text corpora to predict the next **token** given all preceding tokens.
- **Tokenization**: Models do not process characters or whole words directly; text is split into sub-word chunks (**tokens**), spaces, and punctuation, each mapped to a numeric **Token ID**.
  - *Instructor Example (`~15:00`)*: `"Hello my name is Yassin"` tested in OpenAI Tokenizer.
  - *Language Cost*: English averages ~4 characters (~3/4 word) per token; Arabic typically consumes more tokens per word.
- **Training vs. Inference**: *Training* builds the statistical weights over huge datasets; *Inference* is live runtime generation predicting one token at a time.
- **Attention Mechanism (`12:00 – 15:00`)**: Each token attends to earlier tokens to resolve meaning in context (e.g., `"river bank"` vs. `"bank account"`).

#### 1.2 Context Window, Memorylessness & Context Rot (`15:00 – 25:00`)
- **Context Window**: Maximum token budget (input + output combined) per request (e.g., 128K–1M+ tokens).
- **Statelessness**: LLMs have **no memory** between calls. Chat UIs simulate memory by resending the entire conversation history on every turn.
- **Context Rot / Lost in the Middle**: Models pay strongest attention to the **beginning** and **end** of the prompt and lose focus on details buried in the middle of huge contexts. Always prune noise and start fresh chats for new tasks.

#### 1.3 Anatomy of a Good Prompt (`25:00 – 33:00`, Whiteboard `41:40`)
1. **Role (Persona)**: Who the model should act as (`"You are a technical..."`).
2. **Task**: The exact action to perform.
3. **Context**: Background, target audience, situation.
4. **Input Data**: Raw text, code, or data to process.
5. **Constraints**: Rules, boundaries, length limits, what to avoid.
6. **Output Format**: Exact structure (`Markdown`, `JSON`, table, bullets).
- **Delimiters**: Separate instructions from data using XML tags (`<role>`, `<task>`, `<context>`, `<input>`) or Markdown (`##`, ```` ``` ````).

#### 1.4 Prompting Techniques & Frameworks (`33:00 – 45:00`)
- **Zero-Shot**: Direct request with no examples.
- **One-Shot / Few-Shot**: 1 or more input-output examples to lock in format/style.
- **Chain-of-Thought (CoT)**: Instructing step-by-step reasoning before the final answer (modern reasoning models also use built-in thinking tokens).
- **Meta-Prompting (`40:20`)**: Asking AI to critique and enhance your prompt.
- **RTF Framework**: **R**ole → **T**ask → **F**ormat (quick tasks).
- **RISEN Framework**: **R**ole → **I**nstructions → **S**teps → **E**nd Goal → **N**arrowing/Constraints (complex tasks).
- **System Prompt vs. User Prompt (`43:40`)**: System Prompt sets persistent rules/persona; User Prompt supplies the per-turn request.

#### 1.5 Model Parameters (`65:00 – 87:28`)
- **Temperature (`72:00 – 82:00`)**: Controls randomness (`0` = deterministic/focused for code, JSON, extraction; `0.7–1.0` = creative brainstorming; `>1.0–2.0` risks gibberish).
- **Top-P (Nucleus Sampling)**: Samples from the smallest set of tokens whose cumulative probability ≥ `P` (e.g., `0.9`). Adjust **either** Temperature **or** Top-P, not both aggressively.
- **Max Tokens**: Caps response length.
- **Thinking Level**: Controls internal reasoning depth (`Minimal`, `Low`, `Medium`, `High` in Google AI Studio for `Gemini 3.1 Pro`).

---

### Session 2: Agentic AI, Harnesses, OpenCode, Plan Mode & Skills (`01:21:16`)

#### 2.1 Chatbot vs. Agentic AI & Harnesses (`11:28 – 24:00`)
- **Chatbot**: Text in → text out. No tools.
- **Agentic AI**: Model + **Tools** (`read`, `write`, `execute`) running inside a **Harness**.
- **Car Analogy**: The **LLM** is the *engine*; the **Harness** (Claude Code, OpenCode, Antigravity, Cursor) is the *car*—it provides:
  1. **System Prompt** (~10,000+ tokens injected before your first `"Hi"`).
  2. **Built-in Tools** (`read`, `write`, `execute`).
  3. **MCP Servers** (external integrations).
  4. **Skills** (modular workflows).
- **Custom Harnesses**: **DeepSeek Harness** and **T3 Code** (multi-agent control panel for Claude Code, Codex CLI, OpenCode, Grok, Goose, Antigravity via API keys).

#### 2.2 OpenCode CLI Setup & Core Commands (`24:00 – 49:00`)
- Installed standalone `x64` Windows binary from `opencode.ai/docs` and ran `opencode` inside VS Code's integrated terminal.
- **`/init` & `AGENTS.md`**: Scans the repository and generates `AGENTS.md` (equivalent to `CLAUDE.md`), which is automatically injected into every turn even after `/clear`.
- **Model & Effort Switching**: `/models` (e.g., `Big Pickle`, `DeepSeek v4.1`) and `/variants` (`low`, `high`, `max`). *Tip*: `Opus` performs best at `High`; `max`/`xhigh` burns tokens with minimal gain.

#### 2.3 Build Mode vs. Plan Mode (`49:00 – 56:00`)
- Press **`Shift + Tab`** to toggle:
  - **Plan Mode**: Read-only analysis; asks clarifying questions and outputs a step-by-step plan without modifying files.
  - **Build Mode**: Full file-write and command-execution permissions.

#### 2.4 Skills & Plannotator (`56:00 – 75:00`)
- **Skills**: Reusable instructions + `references/` + `scripts/` in `.opencode/skills/<name>/SKILL.md` (project) or global config.
- List with `/skills`; invoke in OpenCode with `@<skill-name>` (Claude Code uses `/<skill-name>`).
- **Community Sources**: **MCP Market (`mcpmarket.com` → Agent Skills)** and **Claude Office Skills** (`.pdf`, `.docx`, `.pptx`, `.xlsx`).
- **Plannotator**: `"open in plannotator"` launches a local web UI (`http://localhost:52383`) with `Diff`, `Plan`, `Raw`, `Edit`, `Share`, `Send Feedback`, and `Approve` so you can highlight plan sections and leave inline annotations.

---

### Session 3: Multi-Agent Orchestration, Subagents & Context Isolation (`01:02:47`)

#### 3.1 How Skills Load & SDKs (`00:00 – 17:30`)
- **Progressive Skill Loading**: Only each skill's `name` and `description` load at startup; the full `SKILL.md` loads only when triggered (manually or automatically).
- **SDK**: A provider library (e.g., Anthropic TypeScript/JS SDK) for building your own custom Harness around raw models.
- **`grill-me` Skill**: Forces the agent to interview you with clarifying questions instead of guessing—ideal before/during Plan Mode.

#### 3.2 Agent Feedback Loop (`17:30 – 23:00`)
- `End Goal` → `Plan` → `Execute` → `Validate / Test` → `Fix` → repeat until `End Goal` is met.

#### 3.3 Subagents & Orchestration Patterns (`23:00 – 56:00`)
- **Orchestrator**: Main agent that decomposes work and delegates to **Subagents** (`.opencode/agents/<name>.md`).
- **4 Orchestration Patterns**:
  1. **Sequential**: `Agent 1 → Agent 2 → Agent 3` (e.g., Refine → Plan → Execute → Review).
  2. **Concurrent**: `Orchestrator → 3 parallel Subagents → Judge/Aggregator` (demonstrated live with 3 `prompt-enhancer` subagents + 1 `judge` subagent picking Winner `B`).
  3. **Hierarchical / Nested**: Subagents spawning subagents (harness-dependent).
  4. **Group Chat**: Multiple agents conversing via an accumulator.
- **Golden Rules of Subagents**:
  - **Context Isolation**: Each subagent gets a fresh ~200K context window; Orchestrator only receives summaries.
  - **Rule of 3**: Keep parallel subagents `<= 3` per level.
  - **No Shared File Writes**: Never have two parallel agents edit the same file.
  - **Cost Matching**: Use fast/cheap models (e.g., Cursor's `Composer`/`Grok 4.5` or `DeepSeek`) for parallel subagents; reserve `Opus` (`High`) for orchestration.

---

### Session 4: MCPs, Playwright Visual Verification & Context Engineering (`01:30:52`)

#### 4.1 Model Context Protocol (MCP) (`07:30 – 19:00`)
- **MCP**: Open standard ("USB-C for AI") connecting an **MCP Client** (harness) to **MCP Servers** (tools/data).
- **Local (`stdio`)** vs. **Remote (`HTTP`/`SSE`)** MCPs.
- **Security**: Vet MCP servers (stars, license, source) before installing.

#### 4.2 Playwright MCP & End-to-End "Habit Arcade" Build (`19:00 – 65:00`)
- Installed **Playwright MCP** (`@playwright/mcp@latest`) so OpenCode can open a real browser, inspect `https://www.karat.com/` for color palette & "juice", and autonomously test its own `localhost` React app.
- Installed **`architecture-designer`** (`davila7/claude-code-templates`, ~23.4K stars, MIT) and scoped it locally to `.opencode/skills/architecture-designer/`.
- Planned in **Plan Mode** with `@architecture-designer` → answered 4 clarifying questions (`localStorage`, no auth, React/Vite) → built **Habit Arcade** (CRUD habits, daily checkboxes, GitHub-style green streak heatmap, playful animations) → verified UI & console errors via Playwright MCP.

#### 4.3 Context Engineering, Rules & Hooks (`65:00 – 90:52`)
- **Rules / `AGENTS.md`**: Always-on constraints.
- **Skills**: On-demand workflows.
- **Subagents**: Isolated heavy/parallel execution.
- **MCPs**: External tools & browser/app control.
- **Hooks**: Deterministic scripts/commands triggered automatically on lifecycle events (e.g., pre-commit, post-edit lint/test) without relying on LLM memory.
- **Context Engineering**: Designing all of these layers together so the model succeeds consistently.

---

## 3. Comprehensive Software & Tools Installation Guide

| Tool | Purpose | Free / Paid | Installation & Setup |
| :--- | :--- | :--- | :--- |
| **OpenAI Tokenizer** | Inspect token splits & IDs | Free (Web) | Visit `platform.openai.com/tokenizer` |
| **Google AI Studio** | Test Gemini models, Temperature, Thinking Level | Free tier + Paid API | Visit `aistudio.google.com`, sign in with Google |
| **OpenAI Playground** | Test OpenAI prompts & parameters | Paid API credits | Visit `platform.openai.com/chat/edit` |
| **VS Code** | Code editor + integrated terminal | Free | Download from `code.visualstudio.com` |
| **OpenCode CLI** | Open-source terminal agentic harness | Free (supports free & paid models) | `opencode.ai` → Docs → Download Windows `x64` standalone binary (or ask OpenCode Desktop to install CLI); restart VS Code if `PATH` not updated |
| **Cursor** | AI IDE with strong subagent support | Paid (~$20–$30/mo) + Free tier | Download from `cursor.com` |
| **Claude Code / Desktop** | Anthropic's official agentic CLI/app | Paid (Claude Pro/Max or API) | Anthropic docs |
| **MCP Market** | Directory for MCP servers & Agent Skills | Free directory | Visit `mcpmarket.com` → **Agent Skills** / **MCP** |
| **Playwright MCP** | Browser automation for AI agents | Free (Open Source) | Ask OpenCode: `"Install Playwright MCP"` (uses `@playwright/mcp@latest` via `npx`) |
| **Plannotator** | Interactive browser UI for plan review | Free (Open Source) | Installed as a skill; invoke with `"open in plannotator"` |

---

## 4. Practical Usage Tutorials (Step-by-Step)

### Tutorial A: Running a Parameter Experiment in Google AI Studio (Session 1)
1. Open `aistudio.google.com` and select **Gemini 3.1 Pro**.
2. In the center editor, paste:
   ```xml
   <role>You are a B2B SaaS Product Strategist.</role>
   <task>Propose 1 tagline (max 8 words) and 1 core risk (1 sentence) for launching an AI-powered automated code review tool.</task>
   ```
3. In the right **Run settings** panel, set `Temperature = 0` and `Thinking level = High`, then click **Run**.
4. Repeat with `Temperature = 1.8` and compare determinism vs. variance.

### Tutorial B: Safe Plan → Annotate → Build Workflow in OpenCode (Session 2)
1. Open your project folder in VS Code → open Terminal (`Ctrl + ~`) → run `opencode`.
2. Run `/init` to generate `AGENTS.md`.
3. Press `Shift + Tab` to enter **Plan Mode**.
4. Describe your feature (optionally invoke `@architecture-designer` or `@grill-me`).
5. Answer the agent's clarifying questions.
6. Type `"open in plannotator"` to review the plan in the browser (`localhost:52383`), add inline comments via **Annotations**, and click **Send Feedback** or **Approve**.
7. Press `Shift + Tab` to switch to **Build Mode** and type `execute`.

### Tutorial C: Creating & Running Parallel Subagents + Judge (Session 3)
1. In OpenCode, create a reusable agent:
   `"create an agent that enhances prompts given to it by iterating over it multiple times until reaching a good base prompt"`
2. Verify `.opencode/agents/prompt-enhancer.md` was created.
3. Run the concurrent + judge pattern:
   `"[your rough prompt] — create 3 subagents to refine/enhance this prompt, make a new subagent a judge for the best result out of 3"`

---

## 5. All Commands, Prompt Templates & Configurations

### CLI & OpenCode TUI Commands
- `opencode` — Launch OpenCode in current directory.
- `opencode <directory_path>` — Launch OpenCode in a target directory.
- `/init` — Scan codebase and generate `AGENTS.md`.
- `/models` — Switch LLM model.
- `/variants` — Switch Thinking Effort (`low`, `high`, `max`).
- `/skills` — List available local and global skills.
- `/clear` — Clear conversation history (retains `AGENTS.md`).
- `Shift + Tab` — Toggle **Build Mode** ↔ **Plan Mode**.
- `Esc` (repeated) — Interrupt running agent.
- `@<skill-name>` — Invoke a skill in OpenCode (`/<skill-name>` in Claude Code).

### Prompt Templates Captured in Videos
1. **6-Component Prompt**: `Role` + `Task` + `Context` + `Input Data` + `Constraints` + `Output Format`.
2. **RTF**: `Role` → `Task` → `Format`.
3. **RISEN**: `Role` → `Instructions` → `Steps` → `End Goal` → `Narrowing`.
4. **Habit Tracker + Reference URL (Session 4, `42:55`)**:
   ```text
   @architecture-designer What is habit tracker

   usage:
   add or delete habits.
   checkbox to enter each habit done.
   a method to have a daily streak for each habit done.

   examples: make the streak look like GitHub activity window the green block that identify when you were active and committed.

   constraints, make some juice (fun) to the site.

   take this site as a reference for color palette and juice.
   https://www.karat.com/
   ```

---

## 6. Glossary of Technical Terms

- **LLM (Large Language Model)**: Neural network trained to predict the next token in a sequence.
- **Token / Tokenization**: Sub-word text unit mapped to a numeric ID.
- **Context Window**: Maximum token capacity (input + output) per single model call.
- **Context Rot**: Degradation of model accuracy when irrelevant or overly long context accumulates.
- **Temperature**: Sampling parameter controlling randomness (`0` = deterministic, `1+` = creative/risky).
- **Top-P**: Nucleus sampling threshold limiting token choices to cumulative probability `P`.
- **Harness**: The software wrapper around an LLM providing System Prompts, Tools, MCPs, Skills, and Loops.
- **System Prompt**: High-priority hidden instructions defining agent behavior and environment.
- **`AGENTS.md` / `CLAUDE.md`**: Project-level Markdown context file injected automatically every turn.
- **Skill**: Modular `SKILL.md` (+ optional `scripts/` and `references/`) loaded on demand.
- **Subagent**: Isolated agent instance with its own context window delegated a specific subtask.
- **Orchestrator**: Primary agent that plans, spawns subagents, and synthesizes results.
- **MCP (Model Context Protocol)**: Standard protocol connecting AI harnesses to external tools/data/browsers.
- **Hook**: Deterministic script executed automatically on specific agent lifecycle events.
- **Context Engineering**: Holistic design of prompts, rules, `AGENTS.md`, skills, subagents, MCPs, and hooks.

---

## 7. Common Problems & Solutions

1. **`'opencode' is not recognized` after install**: Restart VS Code / terminal so Windows reloads `PATH`; verify you downloaded `x64` (not `ARM`) for standard Windows PCs.
2. **Agent overwrites code before you agree**: You were in **Build Mode**—always start complex tasks in **Plan Mode** (`Shift + Tab`). Press `Esc` repeatedly to abort.
3. **Agent hallucinates or forgets rules in long chats**: Context Rot—run `/clear` between tasks and keep persistent rules in `AGENTS.md`.
4. **Parallel subagents overwrite each other's changes**: Never assign multiple parallel agents to edit the same file; parallelize only independent files/tasks and keep count `<= 3`.
5. **Quota / token budget drains too fast**: Avoid `max`/`xhigh` thinking effort on `Opus` (use `High`); use cheaper/faster models (`DeepSeek`, `Composer`, `Grok 4.5`) for parallel subagents.

---

## 8. Exercises & Mini-Projects

1. **Beginner — Token & Parameter Lab**: Compare English vs. Arabic token counts in `platform.openai.com/tokenizer`; test `T=0` vs `T=1.0` in Google AI Studio.
2. **Beginner — Plan Mode + Plannotator**: Initialize a folder with `/init`, plan a small CLI tool in Plan Mode, annotate it in Plannotator, then execute in Build Mode.
3. **Intermediate — Custom Skill + Subagent Pipeline**: Create 1 project skill in `.opencode/skills/` and 1 reviewer subagent in `.opencode/agents/`, then run a 3-subagent + 1-judge prompt-refinement workflow.
4. **Intermediate Capstone — Reference-Driven Web App with Playwright MCP**: Install Playwright MCP + a local skill (`architecture-designer`), pick a design reference URL, plan & build a small React app (e.g., Pomodoro or Expense Tracker), and have the agent verify UI & console errors in the browser.

---

## 9. Knowledge Gaps & Topics Requiring External Documentation

- **Exact `opencode.json` / `.mcp.json` / Hook JSON schemas**: The instructor configured Playwright MCP via natural language in OpenCode rather than hand-writing JSON schemas on screen; consult official OpenCode / Claude Code docs for exact Hook and MCP JSON syntax.
- **RAG (Retrieval-Augmented Generation)**: Mentioned briefly in Session 3 (`~42:00`) as an advanced topic outside the course scope.
- **Production Security & Sandboxing**: Only high-level MCP vetting and directory-scoping warnings were covered; consult harness security docs for CI/CD and enterprise deployments.

---

## 10. Recommended Learning Sequence

1. **Stage 1 (Foundations — Session 1)**: Tokenization → Context Windows → 6-Component Prompting (`RTF`/`RISEN`, XML delimiters) → `Temperature` & `Thinking Level`.
2. **Stage 2 (Agentic Basics — Session 2)**: Harnesses vs. Models → Install OpenCode CLI → `/init` (`AGENTS.md`) → `Plan Mode` vs. `Build Mode` → Plannotator → Creating your first Skill.
3. **Stage 3 (Scaling & Orchestration — Session 3)**: Agent Feedback Loop → `grill-me` → Subagents & Context Isolation → Sequential vs. Concurrent (`<=3` + Judge) patterns.
4. **Stage 4 (External Tools & Integration — Session 4)**: MCP Concepts → Playwright MCP → Scoping Community Skills locally → End-to-End App Build & Autonomous Browser Testing → Rules, Hooks & Context Engineering.

---

## Coverage Checklist

| Video File | Status | Notes |
| :--- | :--- | :--- |
| [AIPromptEngineeringCourse_Session_1.mp4](file:///d:/roadmap/RecordedSessions/AIPromptEngineeringCourse_Session_1.mp4) | **Fully Analyzed** | All 6 split parts (`00:00 – 87:28`) audio-transcribed + key visual frames inspected (OpenAI Tokenizer, Google AI Studio, whiteboard diagrams). |
| [AIPromptEngineeringCourse_Session_2.mp4](file:///d:/roadmap/RecordedSessions/AIPromptEngineeringCourse_Session_2.mp4) | **Fully Analyzed** | All 6 split parts (`00:00 – 81:16`) audio-transcribed + key visual frames inspected (OpenCode CLI, `/init`, Plan Mode, Skills, Plannotator). |
| [AIPromptEngineeringCourse_Session_3.mp4](file:///d:/roadmap/RecordedSessions/AIPromptEngineeringCourse_Session_3.mp4) | **Fully Analyzed** | All 5 split parts (`00:00 – 62:47`) audio-transcribed (Harness/SDK, `grill-me`, Subagents, 3-agent + Judge demo, Orchestration patterns). |
| [AIPromptEngineeringCourse_Session_4.mp4](file:///d:/roadmap/RecordedSessions/AIPromptEngineeringCourse_Session_4.mp4) | **Fully Analyzed** | All 7 split parts (`00:00 – 90:52`) audio-transcribed + key visual frames inspected (Playwright MCP, `architecture-designer`, Habit Arcade build). |
