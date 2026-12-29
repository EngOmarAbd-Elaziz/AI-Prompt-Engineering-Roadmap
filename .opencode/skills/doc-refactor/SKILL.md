---
name: doc-refactor
description: Coordinate a read-only auditor and an edit-enabled editor for documentation review. Use when auditing or improving a documentation markdown file.
---

# Documentation Refactor Workflow

Use this skill to coordinate a two-agent documentation review. The workflow must not bypass the auditor, and the editor must not invent new improvements.

## Roles

1. **auditor** — read-only documentation reviewer. The auditor must not edit the target, write files, or use Shell. It returns a structured critique containing exactly three concrete improvements.
2. **editor** — edit-enabled documentation editor. The editor may read and edit the target but cannot use Shell. It receives the auditor's actual critique and applies only those exact approved improvements.

## Hard Constraints

- **Auditor is read-only.** It must not edit, create, or delete files and must not use Shell.
- **Editor is edit-enabled but cannot use Shell.** Do not ask the editor to run git, tests, or shell commands.
- **Auditor must not edit the target.** Only the editor may apply approved changes.
- **Editor must not invent new improvements.** It applies only the exact improvements in the supplied auditor critique.
- **The editor must preserve factual content and evidence**, including measurements, source URLs, status labels, limitations, and protected placeholders such as `## My reflection — to be completed by me` and its unanswered prompts.
- **The workflow must not bypass the auditor.** Never ask the editor to review or improve the document on its own.
- **Do not claim success without verifying the final file.** Check the final diff and target contents after the editor finishes.
- If the auditor does not return exactly three concrete improvements, do not invoke the editor; resolve the critique format or stop and report the issue.

## Subagent Delegation Mechanism

OpenCode V2 exposes subagents through the `subagent` tool. Each invocation runs the named agent in a separate child session with fresh context. Subagents run in the background; wait for the auditor's completion report before starting the editor, and wait for the editor's report before verifying the file.

- Start the auditor with the `subagent` tool using `agent: "auditor"`, a short `description`, and a `prompt` that supplies the exact target Markdown path and requires exactly three improvements in the required format.
- Start the editor with the `subagent` tool using `agent: "editor"`, a short `description`, and a `prompt` that supplies the target path plus the auditor's actual critique verbatim. Do not summarize, reorder, or paraphrase that critique.

## Workflow

**STEP 1 — Receive the target Markdown path.**
Confirm the exact target path supplied by the caller. Do not infer a different file.

**STEP 2 — Delegate the review to auditor.**
Use the `subagent` tool with `agent: "auditor"`. The prompt must give the target path and require:
- evaluation of clarity, completeness, consistency, and formatting;
- exactly 3 concrete improvements, each with location, problem, proposed exact change, and reason;
- identification of placeholders that must remain untouched, especially the reflection section and unanswered prompts;
- no modifications and no invented facts.

**STEP 3 — Wait for the auditor's structured critique containing exactly 3 concrete improvements.**
Capture the auditor's actual response. If the background child has not finished, wait for its completion report before continuing. If the critique does not contain exactly three improvements, stop or ask the auditor to correct the format; do not silently fabricate a replacement critique.

**STEP 4 — Pass the actual critique to editor without changing or paraphrasing its meaning.**
Use the `subagent` tool with `agent: "editor"`. Include the target path and the auditor's actual critique verbatim in the editor prompt. Do not rewrite the proposals or add new ones.

**STEP 5 — Tell editor to apply only those exact improvements.**
The editor prompt must explicitly instruct the editor to apply only the exact approved improvements from the attached critique, edit only the target file, preserve all facts/evidence/URLs/status labels/limitations and the untouched reflection placeholders, and report exactly what changed.

**STEP 6 — Verify the resulting diff and ensure no unrelated files changed.**
After the editor finishes, inspect the actual target file and compare it with the pre-edit state or repository diff. Confirm:
- only the target file changed;
- changes correspond to the approved improvements;
- no facts, URLs, evidence, status labels, limitations, or placeholder text were altered;
- no unrelated files were created or modified.
If verification fails, report the failure instead of claiming success.

**STEP 7 — Output a concise summary of the changes and any unresolved issues.**
Summarize the auditor's three improvements, what the editor applied, the verification result, and any unresolved limitations. The workflow must not claim success without the final file verification.
