# Task 8 — Plugins, Worktrees, Commands, and Subagents

This directory documents the implementation and verification of OpenCode extension layers in `D:\AI-Prompt-Engineering-Roadmap` using the installed OpenCode CLI (`opencode v2.6.7`).

## Deliverables

- [plugin-inventory.md](plugin-inventory.md) — Local OpenCode plugin implementation, loading/registration/execution verification, capabilities, and measured A/B context-cost evidence.
- [security-note.md](security-note.md) — Plugin permissions, component scope, and revocation instructions.
- [worktree-demo.md](worktree-demo.md) — Worktree creation, path/branch verification, and comparison with standard branches.
- [command-demo.md](command-demo.md) — Reusable `.opencode/commands/` slash command definition and execution evidence.
- [subagent-demo.md](subagent-demo.md) — Read-only `reviewer` subagent definition, permission restrictions, and live delegation evidence.
- [layer-map.md](layer-map.md) — `Prompt -> Skill -> Command -> Plugin -> MCP -> Hook` layer map grounded in this repository.

## Final Verification Status

| Requirement | Status | Evidence |
|---|---|---|
| Plugin loads and works | PASS | Loading confirmed by server logs and `opencode plugin list`; tool registration uses `ctx.tool.transform`/`tools.add` (`task8_repo_info`, input `{ "type": "object", "properties": {} }`); live session `ses_d3df9243fffeH7Kit10ZKEpu9T` invoked `task8_repo_info` with `{}` and returned `{"plugin":"task8-repo-info","mode":"read-only","purpose":"Task 8 local plugin verification"}` with status `completed`. See [plugin-inventory.md](plugin-inventory.md). |
| Context cost evidence | PASS | Controlled A/B measurement (same model/prompt/repo): plugin enabled `7,566` vs disabled `7,526` step-1 input tokens (`+40`); confirmatory pair `7,535` vs `7,495` (`+40`). Method and limitations documented. See [plugin-inventory.md](plugin-inventory.md). |
| Security note (3 answers) | PASS | Answers granted permissions, recipient component, and revocation steps in [security-note.md](security-note.md). |
| Worktree created & documented | PASS | Created via `opencode api worktree.create` (`v2.6.7` lacks top-level `opencode worktree create`); verified via `worktree.list` and `git worktree list`. See [worktree-demo.md](worktree-demo.md). |
| Reusable command discovered & works | PASS | `/repo-check` expanded to `plan` agent via `session.command` (`ses_d3e23fa5bffeaUNMrNcpTTc38f`) and executed via `opencode run` (`ses_d3e21c450ffe9GOw1jnFNPhS4T`). See [command-demo.md](command-demo.md). |
| Reviewer subagent loads, runs, read-only | PASS | Verified via `opencode debug agents` (`edit`/`shell` denied) and invoked via `subagent` delegation (`ses_d3e2137daffea1WVyz2BUZ33x2`, `outcome: succeeded`). See [subagent-demo.md](subagent-demo.md). |
| Layer map reflects actual environment | PASS | Documents `Prompt -> Skill -> Command -> Plugin -> MCP -> Hook` using actual repo files, global `browse` MCP (configured; currently `connected` via `opencode mcp list`), and noting no hooks configured. See [layer-map.md](layer-map.md). |

Earlier `PARTIAL` plugin loading/execution and token-cost findings from the initial pass are preserved in [plugin-inventory.md](plugin-inventory.md) under "Previous evidence (preserved)".
