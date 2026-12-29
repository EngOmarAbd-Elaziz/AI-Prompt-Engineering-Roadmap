# Plugin Security Note — `task8-repo-info`

Plugin file: `.opencode/plugins/task8-info/index.js`

## 1. What permissions or capabilities were granted?

- **Automatic server-side loading**: OpenCode v2.6.7 automatically discovers and loads JavaScript/TypeScript plugins placed under `.opencode/plugins/` at server startup, and attaches a file watcher to the plugin entrypoint. Loading is confirmed by server logs and `opencode plugin list` (see [plugin-inventory.md](plugin-inventory.md)).
- **Runtime capability**: The plugin's `setup(ctx)` function runs inside the OpenCode server process and registers a single read-only tool through the supported v2.6.7 API `ctx.tool.transform((tools) => tools.add(...))`. The registered tool name is `task8_repo_info` with input schema `{ "type": "object", "properties": {} }` and direct exposure (`options: { codemode: false }`). It returns static JSON metadata (`{ plugin: "task8-repo-info", mode: "read-only", purpose: "Task 8 local plugin verification" }`).
- **Verified execution**: The `task8_repo_info` tool was invoked in live session `ses_d3df9243fffeH7Kit10ZKEpu9T` and returned the static JSON above with status `completed` (see [plugin-inventory.md](plugin-inventory.md)).
- **What it does NOT do**: It makes no network requests, reads no `.env` or credential files, spawns no shell processes, and performs no filesystem writes. It holds no tool registration capability beyond the single additive `tools.add(...)` call above.

## 2. To whom or to which component were they granted?

- Granted to the local project plugin `task8-repo-info` loaded from `D:\AI-Prompt-Engineering-Roadmap\.opencode\plugins\task8-info\index.js` by the OpenCode server (`role=server`) when operating in this repository.

## 3. How can they be revoked?

1. **Disable/remove the local plugin**: Delete or move `.opencode/plugins/task8-info/` outside `.opencode/plugins/` (for example, rename `.opencode/plugins/task8-info` or remove/rename `index.js`).
2. **Reload OpenCode**: Run `opencode reload` (or restart the OpenCode server/session) so the server unloads the plugin and its registered tool.
3. **Verify removal**: Run `opencode plugin list` and confirm `No plugins found` (or no `task8-repo-info` entry), and optionally check `opencode --standalone --print-logs --log-level debug plugin list` for absence of the `loading plugin` log line for `.opencode/plugins/task8-info`.
