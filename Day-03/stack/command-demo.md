# Reusable Command Demo — `/repo-check`

## Purpose

Provide a single, predictable, read-only health check for this repository (`git status --short` and `SKILL.md` synchronization across `.agents/`, `.opencode/`, and `Day-03/skills/`) without modifying any files.

## Source File

- [.opencode/commands/repo-check.md](../../.opencode/commands/repo-check.md)
- Frontmatter:
  - `description: Run a read-only repository and skill-sync health check`
  - `agent: plan` (restricts execution to the read-only `plan` agent)

## Discovery & Execution Evidence

1. **Command expansion via OpenCode `session.command` (`ses_d3e23fa5bffeaUNMrNcpTTc38f`):**
   ```powershell
   & "C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe" --standalone api session.command --param sessionID=ses_d3e23fa5bffeaUNMrNcpTTc38f -d '{\"name\":\"repo-check\",\"arguments\":\"\",\"text\":\"/repo-check\"}'
   ```
   Exporting the session (`opencode session export ses_d3e23fa5bffeaUNMrNcpTTc38f`) confirmed:
   - OpenCode switched the session agent to `plan` (`"type": "agent-switched", "agent": "plan"`).
   - OpenCode expanded the exact body of `.opencode/commands/repo-check.md` into the user message (`"Perform a read-only health check on this repository (/repo-check):..."`).
   - *Note*: `opencode api command.list` returned `"data": []` in `v2.6.7`, even though `session.command` resolved and expanded `repo-check` from `.opencode/commands/repo-check.md`.

2. **CLI execution via `opencode run` (`ses_d3e21c450ffe9GOw1jnFNPhS4T`):**
   ```powershell
   "" | & "C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe" run -m google/gemini-3.5-flash-lite --format json "/repo-check"
   ```
   - Executed read-only tools (`shell` with `git status`, `glob`, `shell` with `git log -n 5 --oneline`).
   - Returned the repository status summary (`main` at `1060fbd`, untracked `.opencode/` and `Day-03/stack/`).
   - No files were modified.
