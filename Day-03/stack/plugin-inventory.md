# Plugin Inventory — `task8-repo-info`

## Installed / Active Plugins

- **Global / npm package plugins (`opencode plugin list`)**: `No plugins found` (when local plugin is disabled).
- **Local project plugin**: `.opencode/plugins/task8-info/index.js` (`id: "task8-repo-info"`).
- With the local plugin present, `opencode plugin list` reports:
  ```text
  ID               VERSION  SOURCE
  task8-repo-info  local    D:\AI-Prompt-Engineering-Roadmap\.opencode\plugins\task8-info
  ```

## Implementation & Capabilities

- **Entrypoint**: [.opencode/plugins/task8-info/index.js](../../.opencode/plugins/task8-info/index.js)
- **Format**: ES module default export (`{ id: "task8-repo-info", async setup(ctx) { ... } }`) with zero external dependencies.
- **Registration API**: OpenCode v2.6.7 exposes tool registration through the legacy setup context as `ctx.tool.transform((tools) => tools.add(...))`. The initial pass used `ctx.registerTool(...)`, which is not present on that v2.6.7 setup context; the final verification pass corrected the plugin to use `ctx.tool.transform(...)`.
- **Registered tool**:
  - **Name**: `task8_repo_info`
  - **Input schema**: `{ "type": "object", "properties": {} }` (empty object; no declared or required properties)
  - **Exposure**: `options: { codemode: false }` (registered as a direct tool)
  - **Return value**: static JSON metadata (`plugin`, `mode`, `purpose`)
- **Capabilities**:
  - Registers one read-only diagnostic tool (`task8_repo_info`).
  - Returns static JSON metadata (`plugin`, `mode`, `purpose`).
  - Does not read `.env` or credential files, does not run shell commands, and does not write to disk.

## Loading Verification

Command executed:
```powershell
& "C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe" --standalone --print-logs --log-level debug plugin list
```

Observed server startup logs:
```text
timestamp=2026-12-29T12:47:56.602Z level=INFO run=583062a8 msg="loading plugin" id="D:\\AI-Prompt-Engineering-Roadmap\\.opencode\\plugins\\task8-info" entrypoint=file:///D:/AI-Prompt-Engineering-Roadmap/.opencode/plugins/task8-info/index.js http.span=263 role=server
timestamp=2026-12-29T12:47:56.604Z level=INFO run=583062a8 message="watcher started" path="D:\\AI-Prompt-Engineering-Roadmap\\.opencode\\plugins\\task8-info\\index.js" type=file backend=node ignores=0 http.span=265 role=server
```

This confirms OpenCode v2.6.7 discovers, loads, and watches the local plugin at server startup. (At the time of that standalone check, `opencode plugin list` printed `No plugins found`; later runs against the background service did list the local plugin when present.)

During the final verification pass, reloading the background server also logged the local plugin load (`timestamp=2026-12-29T13:41:34.263Z level=INFO ... msg="loading plugin" id="D:\AI-Prompt-Engineering-Roadmap\.opencode\plugins\task8-info" ...`). Loading was independently checked via `opencode plugin list`:
- Plugin enabled: lists `task8-repo-info` as `local`.
- Plugin entrypoint temporarily renamed to `index.js.disabled` + `opencode reload`: `No plugins found`.
- Entrypoint restored + `opencode reload`: `task8-repo-info` listed again.

## Tool Registration & Execution Verification

- **Loading vs registration vs execution**: Loading is confirmed by server logs and `opencode plugin list`; registration is confirmed by the registered tool definition in the plugin code and by successful invocation of that tool; actual execution is confirmed by the live session events below.
- **Invocation command (background OpenCode server, plugin enabled)**:
  ```powershell
  "" | & "C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe" run -m google/gemini-3.5-flash-lite --format json --title "Task 8 plugin tool execution" "Call the tool named task8_repo_info with an empty JSON object {}. Do not call any other tool. After the tool returns, reply with the exact JSON output."
  ```
- **Session**: `ses_d3df9243fffeH7Kit10ZKEpu9T`
- **Invocation evidence (tool event from `--format json` output)**:
  - Tool name: `task8_repo_info`
  - Input: `{}`
  - State status: `completed`
  - Tool ID: `call_14114467809143730100`
- **Actual returned output**:
  ```json
  {"plugin":"task8-repo-info","mode":"read-only","purpose":"Task 8 local plugin verification"}
  ```
- **Errors**: none in the tool execution. CLI exit code `0`; stderr `0` bytes. The subsequent assistant text step in this session encountered transient provider `503` retries before producing the final acknowledgement; those retries occurred after the tool call had already completed successfully.
- **Second live invocation** (from the A/B measurement below): session `ses_d3df6488effe4PGm9gRvCyRK22` also called `task8_repo_info` with `{}`; tool state `completed`; output matched the same JSON exactly; stderr `0` bytes; CLI exit code `0`.
- **Control check (plugin disabled)**: session `ses_d3df60937ffe416vyFDnChJpou` (entrypoint renamed to `index.js.disabled`) tried `tools["rune"]["task8_repo_info"]({})` and received `Error: Unknown tool 'rune.task8_repo_info'.`; `search` also found no `task8_repo_info` tool. This confirms the tool is supplied by the local plugin rather than an existing built-in/MCP tool.

## Context Cost Evidence

### Final verification A/B measurement (measured)

**Measurement method**:
- Same repository (`D:\AI-Prompt-Engineering-Roadmap`), same CLI (`opencode v2.6.7`), same model (`google/gemini-3.5-flash-lite`), same agent mode, same `opencode run --format json` command shape, same prompt within each pair, and no title flag.
- Condition A (plugin disabled): `.opencode/plugins/task8-info/index.js` renamed to `index.js.disabled`, `opencode reload` run, and `opencode plugin list` confirmed `No plugins found`.
- Condition B (plugin enabled): `index.js` restored/left in place, `opencode reload` run, and `opencode plugin list` confirmed `task8-repo-info` listed.
- Usage read from the first `step_finish` event (`tokens.input`; `cache.read = 0` for all first steps), before any tool result or follow-up context was added.

**Results**:

| Pair | Condition | Session | Prompt | Step-1 `tokens.input` | Difference |
|---|---|---|---|---|---|
| 1 | Plugin enabled | `ses_d3df6488effe4PGm9gRvCyRK22` | Call `task8_repo_info` with `{}`... | `7,566` | baseline `7,526` → **`+40`** |
| 1 | Plugin disabled | `ses_d3df60937ffe416vyFDnChJpou` | Same prompt | `7,526` | — |
| 2 | Plugin enabled | `ses_d3df511e2ffeCSPqs4NMmgJxQq` | `Reply with exactly: OK` | `7,535` | baseline `7,495` → **`+40`** |
| 2 | Plugin disabled | `ses_d3df4f054ffe4pj7R2PC2PfRph` | Same prompt | `7,495` | — |

- **Measured difference**: **`+40` input tokens** per session with the plugin loaded in both A/B pairs (`7,566 - 7,526 = 40`; `7,535 - 7,495 = 40`). This is a measured delta from provider-reported token counts, not an estimate.

**Limitations and possible confounding factors**:
- Each condition was measured once per prompt pair; both pairs produced the same `+40` delta, but this is not a large-sample statistical measurement.
- Provider token counts cover the full request (system prompt, built-in tools, MCP tools, plugin tool definition, user prompt), so the `+40` net delta reflects the total context change of enabling this plugin (primarily the exposed `task8_repo_info` tool definition) rather than raw plugin source bytes.
- MCP servers (`rune`, `browse`) were connected to the server; tool availability/order could vary if MCP connection state changes, although both conditions in each pair were run sequentially against the same server state.
- Toggling required a server `reload`; cache-read tokens were `0` on the measured first step, avoiding prompt-cache effects.

### Previous evidence (preserved)

- **Measured (prior single-point, not A/B)**:
  - Original source file size on disk before the registration fix: `535` bytes (`.opencode/plugins/task8-info/index.js`); current source file size after the fix: `947` bytes.
  - Total step-1 input tokens in a prior live `opencode run` session (`ses_d3e21c450ffe9GOw1jnFNPhS4T`): `7,426` tokens (includes full system prompt, built-in tools, and session context). This was not a controlled A/B pair and predates the tool-registration fix.
- **Estimated (not a measurement)**:
  - If `task8_repo_info` is exposed in the tool schema (name, 1-sentence description, empty `parameters` object), its per-turn tool definition overhead is roughly ~35–50 tokens. This was an estimate recorded before measurement; the measured A/B delta above is `+40` tokens and supersedes it as the measurement.

## Disable & Remove

To disable or remove the plugin, delete `.opencode/plugins/task8-info/` (or rename `index.js`), then run `opencode reload` and confirm `opencode plugin list` reports `No plugins found` (see [security-note.md](security-note.md)).
