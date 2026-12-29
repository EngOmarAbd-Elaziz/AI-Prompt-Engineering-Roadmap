---
name: context7-docs-workflow
description: Research current library, framework, API, or CLI documentation through the configured Context7 MCP server. Use when a task asks for live documentation via Context7, including resolving a library ID, querying version-specific docs, or verifying current configuration and usage rules from MCP-retrieved sources. Do not use for general concepts, local code edits, or tasks that prohibit MCP lookup.
---

# Context7 Documentation Workflow

Use the configured `context7` MCP server for live documentation retrieval. The MCP server provides the live capability (server discovery, library resolution, and documentation retrieval); this skill provides the procedure, source-recording rules, and output contract.

## MCP Server

- **Server name:** `context7`
- **Project configuration:** `opencode.json` under `mcp.servers.context7`
- **Transport:** remote MCP over Streamable HTTP
- Do not print or request credentials, tokens, headers, environment variables, or private configuration values.
- Do not assume the server is usable merely because it appears in configuration. Confirm its status and discover its actual tools first.

## Tool Discovery and Invocation

Do not invent tool names, parameter names, required fields, or schemas from memory. Discover the connected server's actual catalog before calling it:

1. In OpenCode V2 default Code Mode, call `search({ namespace: "context7" })` inside the `execute` tool to list the server's actual tools and signatures.
2. Invoke a discovered tool as `tools["context7"]["<exact-discovered-tool-name>"]({ ... })` inside `execute`.
3. If the server is configured with `codemode: false`, inspect the native tool list and use the exact tool names OpenCode exposes there instead.
4. Read the returned signature before constructing arguments. If a field is absent from the discovered schema, do not send it. If the schema differs from the examples below, follow the live schema.

### Known tools and required parameters (verify before each use)

At the time this skill was written, the discovered tools were:

- `resolve-library-id`
  - Required: `libraryName` (official library name) and `query` (focused description of the research need).
  - Use when the user did not supply a Context7-compatible ID in `/org/project` or `/org/project/version` form.
- `query-docs`
  - Required: `libraryId` (exact ID returned by `resolve-library-id`, or user-supplied `/org/project/version` ID) and `query` (one focused documentation question).
  - Optional: `language` only when a programming language is relevant and known; `version` only when the user or project specifies a version (e.g., `15.4.3`, `^15.4.3`, `14`).

Rules for arguments:

- Never guess a tool name, argument name, enum, version, or library ID.
- Use only values observed in the tool schema, supplied by the user, or returned by a previous tool call.
- Keep each `query` focused on one concept; split unrelated questions into separate calls.
- Do not include credentials, secrets, private code, or personal data in `query`.
- The tool description limits each tool to no more than 3 calls per question; avoid duplicate or speculative calls.

## Documentation Research Workflow

1. **Confirm availability.** Check provider status (for example `opencode mcp list`) and/or discover the `context7` tools. If the server is pending, needs auth, or is disconnected, go to Failure Handling.
2. **Discover tools and schemas.** List the actual `context7` tools and read their signatures before invoking them.
3. **Resolve the library.** If no `/org/project` ID was supplied, call `resolve-library-id` with the official library name and a focused query. Select the most relevant match using name match, description, source reputation, snippet coverage, and benchmark score shown in the result. Record the chosen ID and why it was chosen.
4. **Query documentation.** Call `query-docs` with the resolved `libraryId` and one focused question. Pass `language` or `version` only when known and applicable. Call at most 3 times for the question.
5. **Extract evidence.** Capture only findings supported by the returned documentation. Keep exact configuration keys, defaults, constraints, and source URLs. Distinguish what the MCP result states from any inference you add.
6. **Record provenance.** Record the MCP server name, discovered tool names used, library ID, served version if the response reports one (or state "version not reported"), and every source URL returned with the relevant finding.
7. **Handle partial results.** If results are incomplete, state what was retrieved, what remains missing, and what additional query or user input would be needed. Do not fill gaps from memory or claim verification you did not perform.

## Output Format

Return a concise evidence-backed report:

```markdown
## Research Question
<the question researched>

## MCP Execution
- Server: context7
- Tools used: `<exact tool names>`
- Library ID: `<resolved ID>`
- Library/version served: `<reported version or "not reported">`

## Findings
- **Finding:** <specific documented behavior>
  - **Source:** <exact URL returned by MCP>
  - **Version/context:** <reported version or "not reported">

## Gaps or Errors
- <missing data, failed calls, or "None">
```

## Failure Handling

- **Server unavailable or disconnected:** Report the status and do not pretend MCP was used. Stop if the task requires MCP; otherwise continue only with clearly labeled non-MCP sources if the user allows them.
- **Authentication or quota error:** Report the error without printing credentials. Do not retry the same question in a loop; do not attempt unsafe authentication flows through the shell.
- **Tool error or invalid arguments:** Re-read the discovered schema, correct only grounded arguments, and retry once if appropriate. If the error persists, report it verbatim (after redacting secrets) and mark the result incomplete.
- **No matching library or empty docs:** Report the search/query attempted and request a more specific name, ID, or question. Do not fabricate a library ID, URL, or answer.
- **Incomplete results:** State the gap and whether a follow-up MCP call is needed. Never present model memory as MCP-retrieved documentation.

## Do Not

- Do not guess MCP tool names, schemas, parameters, or library IDs.
- Do not invent source URLs, versions, defaults, or quotes.
- Do not substitute ordinary web search, `webfetch`, or model knowledge for MCP results when the task requires MCP execution; if fallback is allowed, label it separately.
- Do not call `query-docs` without a valid `libraryId` (resolve one first unless the user supplied a valid ID).
- Do not expose credentials, tokens, environment variables, or private configuration values.
- Do not modify files unless the task explicitly asks for a file change.
- Do not claim success when the MCP server did not return relevant documentation.
