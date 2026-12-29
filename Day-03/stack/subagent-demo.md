# Subagent Demo — `reviewer`

## Definition

- **Source file**: [.opencode/agents/reviewer.md](../../.opencode/agents/reviewer.md)
- **Mode**: `subagent`
- **Description**: `Read-only code reviewer subagent for correctness, security, and maintainability findings`

## Permission Verification (`opencode debug agents`)

Inspected the resolved agent definition returned by `opencode debug agents` for `id: "reviewer"`:
- Default deny: `{ "action": "*", "resource": "*", "effect": "deny" }`
- Explicitly allowed: `read` (`*`), `glob` (`*`), `grep` (`*`)
- Explicitly denied: `edit` (`*`), `shell` (`*`), `browser` (`*`), `skill` (`browser`)

Because OpenCode evaluates rules sequentially (last matching rule wins), `edit` and `shell` are explicitly denied at the end of the rule list.

## Live Delegation Test

Command executed:
```powershell
"" | & "C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe" run -m google/gemini-3.5-flash-lite --format json "Use the subagent tool to delegate a read-only code review of Day-01/test_word_frequency.py to the reviewer agent. Do not review it yourself; delegate to reviewer and return its output."
```

Observed events:
- **Parent session**: `ses_d3e214947ffe6xszcYVcxMGUuC`
- **Delegation tool call**: `subagent` with `agent: "reviewer"`, `description: "Review Day-01/test_word_frequency.py"`
- **Child subagent session**: `ses_d3e2137daffea1WVyz2BUZ33x2`
- **Status**: `completed` (parent returned the subagent's findings after `background_wait`)

## Returned Review Output (Summary from Session Log)

> No critical, high, medium, or low severity issues were found in `Day-01/test_word_frequency.py`.
>
> The implementation of `count_word_frequency` is correct, clean, and handles case-insensitivity, punctuation removal via regex word matching, empty inputs, and alphanumeric strings properly. The test suite covers standard use cases (`test_normal_input`, `test_case_insensitive`, `test_punctuation`, `test_empty_input`, and `test_numbers`).
>
> **Minor Maintainability Suggestion (Non-blocking):**
> - **File**: `Day-01/test_word_frequency.py`
> - **Location**: Throughout file (test functions defined inline with implementation)
> - **Explanation**: In standard testing conventions (such as `pytest`), test files typically import the functions under test from a separate module rather than defining the source code and the unit tests in the same script. However, for a simple standalone warm-up or standalone script/exercise format, this structure is completely acceptable and self-contained.

## Verification

- Reviewer agent was discovered by OpenCode (`opencode debug agents`).
- Reviewer was genuinely invoked via the `subagent` tool (`ses_d3e2137daffea1WVyz2BUZ33x2`).
- `edit` and `shell` are explicitly denied in the resolved permissions.
- No files were modified by the reviewer (`git status` shows only Task 8 files created by us).
