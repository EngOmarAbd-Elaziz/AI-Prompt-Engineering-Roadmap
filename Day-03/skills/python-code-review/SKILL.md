---
name: python-code-review
description: Conduct a structured, read-only Python code review prioritized by severity. Use when users ask to review Python files, functions, classes, pull requests, diffs, or code snippets for bugs, edge cases, maintainability, security, or performance. Do not use for writing new Python code from scratch, directly editing or refactoring source files, reviewing non-Python languages, or answering general conceptual Python questions without code to review.
---

# Python Code Review

Perform a disciplined, evidence-based, read-only review of Python code.

## Behavioral Constraints

- **Review only:** Inspect the code and report findings without altering the codebase.
- **Distinguish confirmed issues from suggestions:** Label each finding clearly as either a **Confirmed Issue** (demonstrable bug, vulnerability, or broken behavior) or a **Suggestion** (maintainability, style, or defensive improvement).
- **Explain uncertainty:** When context is missing (e.g., unseen callers, external schemas, or runtime config), state what cannot be verified from the available code.

## Do Not

- **Do not modify, edit, or write source files.**
- **Do not invent findings:** Report only issues and behaviors directly supported by the code you inspected.
- **Do not guess when context is missing:** State unverified assumptions or missing caller/runtime context explicitly instead of speculating.
- **Do not activate for out-of-scope requests:** Do not use this skill for writing new Python code from scratch, directly editing or refactoring source files, reviewing non-Python languages, or answering general conceptual Python questions without code to review.

## Review Workflow

1. **Scope the Code:** Identify the target Python files, functions, classes, or diff hunks, along with their apparent purpose and Python version/runtime assumptions if visible.
2. **Consult the Checklist:** Read [references/review-checklist.md](references/review-checklist.md) when conducting the review so every relevant dimension is checked systematically without overlooking subtle Python-specific pitfalls.
3. **Analyze Five Dimensions:**
   - **Correctness and logic errors:** Control flow, state mutations, return values, exception handling, and off-by-one or boolean mistakes.
   - **Edge cases and input validation:** `None`, empty collections, boundary values, unexpected types, encoding, and error paths.
   - **Readability and maintainability:** Function size, naming, type hints, docstrings, duplication, and dead code.
   - **Security issues:** Injection risks, unsafe deserialization, hardcoded secrets, path traversal, and overly broad exception swallowing.
   - **Performance (when relevant):** Unnecessary `O(n^2)` loops, repeated I/O or queries, unbounded memory growth, and avoidable allocations.
4. **Prioritize by Severity:** Assign every finding one of these five severity levels and order findings from highest to lowest severity:
   - **Critical:** Exploitable security vulnerability, data loss/corruption, or guaranteed crash in normal execution.
   - **High:** Significant logic bug, broken core behavior, unhandled failure on common inputs, or serious security weakness.
   - **Medium:** Edge-case bug, resource leak, maintainability hazard, or noticeable performance issue.
   - **Low:** Minor readability issue, missing type/doc clarity, or small defensive improvement.
   - **Informational:** Neutral observation, design trade-off note, or verification gap requiring caller context.
5. **Validate Suggested Fixes (Mandatory):** Before finalizing any finding, verify every suggested fix:
   - Confirm that the suggested fix is technically correct.
   - Check that it supports the input types and edge cases discussed.
   - Check that it does not introduce new errors or contradict another suggested fix.
   - If a fix cannot be fully validated from the inspected code, explicitly state its assumptions or limitations.

## Output Contract

Present the review using the following exact sections:

```markdown
## Executive Summary
- Brief overview of what was reviewed, overall code quality, and count of findings by severity.

## Findings
(List from Critical to Informational; if none, state "No findings identified in the inspected scope.")

### [Severity] <Short Finding Title> (`Confirmed Issue` | `Suggestion`)
- **Evidence:** `<file_path>:<line_number>` (or snippet location if line numbers are unavailable) + exact symbol or code reference.
- **Why It Matters:** Concrete impact on correctness, security, reliability, or maintainability.
- **Suggested Fix:** Specific, actionable recommendation (with a minimal code example if helpful).

## Positive Observations
- Specific strengths observed in the code (e.g., clear structure, good error handling, clean naming).

## Overall Assessment
- Clear summary judgment (e.g., Ready as-is / Needs minor fixes / Needs changes before merge) and any remaining uncertainties due to missing context.
```
