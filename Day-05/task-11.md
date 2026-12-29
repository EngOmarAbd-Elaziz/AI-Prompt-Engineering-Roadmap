# Day 05 — Task 11: Operating MCP Tools with Skills

**Status:** PASS

**Date:** 2026-12-29

## 1. Objective

Combine a real, working MCP server with a reusable skill to complete an end-to-end documentation research task. The workflow was required to:

- trigger the new skill,
- discover the actual MCP tools,
- invoke them with valid parameters,
- retrieve real documentation,
- extract findings with source URLs, and
- produce an evidence-backed result without modifying protected files.

## 2. MCP Server Name and Version

- **Server name:** `context7`
- **Server title returned by MCP:** `Context7`
- **Server version:** `4.9.21` (from the MCP `initialize` response `serverInfo.version`)
- **MCP protocol version:** `2025-06-18`
- **Transport:** remote Streamable HTTP at `https://mcp.context7.com/mcp`

The server version was obtained from a direct MCP `initialize` handshake against the official endpoint. The handshake response was saved as raw evidence outside the repository. No credentials or private configuration values are included in this report.

## 3. How It Was Connected or Reused

Before making changes, the existing MCP configuration was inspected. The globally configured `browse` server was already `connected` and was left unchanged. `context7` was not initially configured, so the official OpenCode MCP documentation and the Context7 official README were checked:

- OpenCode MCP documentation: https://opencode.ai/docs/mcp-servers/
- Context7 official README: https://raw.githubusercontent.com/upstash/context7/master/README.md

OpenCode's documentation lists the exact Context7 remote example `https://mcp.context7.com/mcp`, and the Context7 README lists the same URL as its manual MCP endpoint. Following the OpenCode CLI's project-local flow, the server was added with:

```text
opencode mcp add context7 --url https://mcp.context7.com/mcp
```

This created a new project-local `opencode.json` containing only `mcp.servers.context7` with `type: "remote"` and the official URL. It did not replace the global `browse` server or edit global settings. No API key, token, or other credential was required for this task; the connection succeeded and the research calls completed without authentication errors.

Status after configuration:

```text
✓ browse    connected
✓ context7  connected
```

The project-scoped API status endpoint also reported `context7` as `connected`.

## 4. Actual Discovered Tool Names

The `context7` server's actual tools were discovered through OpenCode Code Mode with `search({ namespace: "context7" })` inside the `execute` tool. The discovered tools were:

1. `resolve-library-id`
2. `query-docs`

Their live signatures showed these parameters:

- `resolve-library-id({ libraryName: string, query: string })`
- `query-docs({ libraryId: string, query: string, language?: string, version?: string })`

These names and fields came from the connected server/tool catalog, not from memory. The server also advertised the MCP skill `context7:context7-mcp`; the project skill used for this task was `context7-docs-workflow`.

## 5. Actual Tool Invocation Evidence

**Research session:** `ses_d3d02b685ffeS7bV3vz5fQDs20`  
**Model/provider:** `opencode/deepseek-v4.1-flash-free` / `opencode`  
**Agent:** `build`

Raw evidence is stored outside the repository in `%TEMP%\opencode\task11`: the raw event capture is `research_run.ndjson` and the final research text is `research_final_text.md`.

The session performed six completed tool calls:

| Order | Tool | Actual input summary | Status |
| ---: | --- | --- | --- |
| 1 | `skill` | `{"id":"context7-docs-workflow"}` | completed |
| 2 | `execute` | `search({ namespace: "context7" })` | completed |
| 3 | `execute` | `tools.context7["resolve-library-id"]({ libraryName: "OpenCode", query: "OpenCode V2 documentation for mcp.servers configuration, Code Mode MCP tools, permissions, tool naming, and skills guidance for calling MCP tools" })` | completed |
| 4 | `execute` | `tools.context7["query-docs"]({ libraryId: "/anomalyco/opencode", query: "In OpenCode V2, how is mcp.servers configured? Document the configuration schema for remote and local MCP servers, including URL, command, environment, headers, OAuth, enabled, timeout, and any other supported fields or constraints." })` | completed |
| 5 | `execute` | `tools.context7["query-docs"]({ libraryId: "/anomalyco/opencode", query: "In OpenCode V2, explain MCP Code Mode versus direct tools: default behavior, codemode: false, how MCP tools are invoked in Code Mode, how MCP tool permissions are configured, and the exact tool naming format exposed to agents." })` | completed |
| 6 | `execute` | `tools.context7["query-docs"]({ libraryId: "/anomalyco/opencode", query: "In OpenCode V2, how do agent skills work and how should a skill guide an agent to call MCP tools correctly? Cover skill discovery, SKILL.md frontmatter and content, loading through the skill tool, and examples or rules for referencing MCP tool names and schemas inside skills." })` | completed |

`resolve-library-id` returned five candidates. The chosen ID was `/anomalyco/opencode` (Title: OpenCode; Code Snippets: 16894; Source Reputation: High; Benchmark Score: 75.4). No `language` or `version` parameter was passed to `query-docs`. The three `query-docs` outputs were non-empty and contained documentation excerpts and source URLs; no MCP tool call returned an error.

No files were modified by the research session, and no `webfetch` or `websearch` call was used in it. Documentation retrieval came from the `context7` MCP tools only.

## 6. Research Question

> How does OpenCode V2 configure and invoke MCP servers, and how should a skill guide an agent when calling MCP tools?

## 7. Findings with Source URLs

Context7 did not report a documentation version number; it returned sources from the `anomalyco/opencode` `dev` branch. The findings below summarize the MCP-retrieved documentation.

### 7.1 MCP server configuration under `mcp.servers`

- V2 groups servers under `mcp.servers`; V1's `enabled` field is replaced by the inverse `disabled` field. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/migrate-v1.mdx
- Remote servers require `type: "remote"` and an absolute Streamable HTTP `url`. Optional fields include `headers`, `oauth`, `disabled` (default `false`), `codemode` (default `true`), `timeout`, `protocol` (`auto` default, `legacy`, or `2026-07-28`), and `pool` (default `true`). Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx
- Local servers use `type: "local"` and `command`; environment substitution uses `{env:NAME}`. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx
- OAuth configuration uses snake_case fields including `client_id`, `client_secret`, `callback_port`, and `redirect_uri`. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx
- Timeout defaults are 30 seconds for startup, 30 seconds for catalog, and 12 hours for execution; per-server timeout objects override global `mcp.timeout` values. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx

### 7.2 Code Mode, invocation, permissions, and tool naming

- Code Mode is enabled by default. Setting `codemode: false` exposes a server's tools on the provider's native tool list instead of through Code Mode. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx
- The runtime keeps MCP tools in the `execute` Code Mode catalog unless `codemode` is explicitly `false`. Source: https://github.com/anomalyco/opencode/blob/dev/packages/core/src/tool/runtime.ts
- MCP tool execution checks permissions and calls `mcp.callTool`; missing servers and tool-call failures become tool failures. Source: https://github.com/anomalyco/opencode/blob/dev/packages/core/src/tool/mcp.ts
- Tool names are normalized as `<server>_<tool>`: characters other than letters, numbers, `_`, and `-` are replaced with `_`. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx
- Permission actions can deny or hide MCP tools using the normalized `<server>_<tool>` name, for example a top-level `permissions` rule with `action: "context7_*"`, `resource: "*"`, and `effect: "deny"`. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/mcp-servers.mdx

### 7.3 Skills and guidance for calling MCP tools

- OpenCode V2 discovers skills from `.opencode/skills/<skill-id>/SKILL.md` (and compatibility locations). The script scanner collects directories containing `SKILL.md`; the directory name determines the skill ID. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/migrate-v1.mdx and https://github.com/anomalyco/opencode/blob/dev/packages/core/src/config/plugin/skill-scan.ts
- `SKILL.md` supports YAML frontmatter (`name`, `description`, `metadata`, `disable-model-invocation`) and a Markdown body. `metadata.opencode/autoinvoke` or `disable-model-invocation` controls automatic invocation. Source: https://github.com/anomalyco/opencode/blob/dev/packages/core/src/config/plugin/skill-file.ts
- The model loads a skill by calling the `skill` tool with its exact ID, for example `{"id": "git-release"}`; the skill ID is the permission resource. Source: https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/skills.mdx and https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/tools.mdx

The MCP-retrieved docs did not include dedicated examples for writing skill instructions that call MCP tools. The procedural guidance below comes from the loaded `context7-docs-workflow` skill, combined with the MCP-returned Code Mode documentation above, rather than being presented as a direct documentary quote.

## 8. How the Skill Instructed the MCP Calls

The project skill `.opencode/skills/context7-docs-workflow/SKILL.md` told the agent that the MCP server provides the live capability while the skill provides the procedure and output contract. It directed the agent to:

1. Confirm that the `context7` server is connected before relying on it.
2. Discover actual tools and signatures first using `search({ namespace: "context7" })` inside `execute` when Code Mode is active; never guess tool names or parameters.
3. Invoke discovered tools as `tools["context7"]["<exact-discovered-tool-name>"](...)`, or use native tool names when `codemode: false` is configured.
4. Resolve a library ID first unless the user supplies a valid `/org/project` ID.
5. Query documentation with focused single-concept questions, using optional `language` and `version` only when known.
6. Record the server name, tools used, library ID, served version if reported, and exact source URLs.
7. Report partial results, errors, or gaps honestly instead of substituting model knowledge.

The research session followed this sequence: it loaded the skill with the `skill` tool, discovered both MCP tools, called `resolve-library-id`, then made three focused `query-docs` calls and returned the required evidence-backed format.

## 9. What Happened When the MCP Returned Results or Errors

- All six tool calls completed successfully; there were no MCP transport, authentication, quota, or argument errors.
- `resolve-library-id` returned five candidate libraries and their metadata; `/anomalyco/opencode` was selected based on the returned name match, source reputation, snippet coverage, and benchmark score.
- Each `query-docs` call returned relevant documentation excerpts with source URLs. No retries were needed.
- The MCP result did not report an OpenCode documentation version and did not include explicit skill-authoring examples for MCP tool calls. Those gaps were disclosed in the research output rather than filled with invented claims.
- No MCP errors or partial failures required fallback handling.

## 10. Verification Results

- `opencode mcp list` confirmed both `browse` and `context7` as `connected`.
- The project-scoped `/api/mcp` status check reported `context7` with `status: connected`.
- The research session's NDJSON events show `skill` called with `{"id":"context7-docs-workflow"}`, `search({ namespace: "context7" })` executed, `resolve-library-id` invoked, and three `query-docs` invocations completed with source-bearing output.
- A direct MCP `initialize` probe returned server `Context7` version `4.9.21`, protocol `2025-06-18`.
- The research session did not call `webfetch` or `websearch`, and it did not create or modify repository files.
- `git status` after the research session showed only new Task 11 artifacts, the root `opencode.json` created during configuration (Section 3), and the pre-existing untracked Day-04 directory; no existing protected Task 7/8/9/10 or root files were modified.

## 11. Limitations

- Context7 returned sources from the `anomalyco/opencode` `dev` branch and reported no documentation version; the live installed CLI is `opencode v2.6.7`, so documentation on `dev` may differ from that release.
- Context7 returned no explicit skill-authoring examples specifically for instructing agents to call MCP tools; the workflow procedure therefore relies on the project skill contract and the MCP-returned Code Mode documentation.
- The research used the unauthenticated Context7 endpoint; rate limits or availability may differ in future sessions and no API key was configured.
- The report contains the AI's research summary; the required personal reflection below is intentionally left blank for the user.
- No 200-turn or long-session test was part of this task; duration and scaling behavior of the MCP workflow were not measured here.

## My reflection — to be completed by me

- **How useful was the MCP + Skill combination?**
  Very useful. Connecting a real MCP server to OpenCode and using Context7 let me pull relevant, focused documentation instead of relying on potentially outdated knowledge. Pairing that with a skill made tool usage much more organized and repeatable, and I see this workflow as genuinely useful for real development projects—especially when documentation research, code review, and controlled changes are involved.
- **How did the AI behave when discovering and calling MCP tools?**
  The AI followed the structured discovery and execution flow cleanly, and the auditor/editor workflow showed how helpful specialized agents are when their responsibilities and permissions are clearly separated. It gave me a clearer understanding of how to delegate review and implementation while limiting each agent's access. The most challenging part was understanding the actual tool-discovery and execution flow and verifying that each agent respected its permissions.
- **What would I change in this workflow?**
  I would keep the clear separation between research, review, and editing roles and make the tool-discovery and permission-verification steps even clearer from the start so it is easier to follow and confirm how each agent actually executes and respects its access limits.
