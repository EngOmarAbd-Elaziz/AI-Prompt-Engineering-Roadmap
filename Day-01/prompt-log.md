# Day 1 — Prompt Log

## Task status summary

- **Warm-up (`warm-up.md`) — Completed:** Converted one request into both RTF and RISEN and explained the difference.
- **Task 1 (`task-1.md`) — Completed:** Labeled Instruction, Context, Input data, and Output indicator; identified the underspecified output contract; clarified that the `Priority: High` example is illustrative (not a logged live run).
- **Task 2 (`task-2.md`) — Completed:** Matched Temperature, Top-P, and Max Tokens, answered all conceptual checks, and executed the 5-run `temperature = 0.0` vs `0.7` experiment (`2026-12-28T21:03+02:00`) via local Ollama (`v0.40.26`, `qwen2.5:1.5b`), recording all 10 actual outputs.
- **Task 3 (`task-3.md`) — Completed:** Created a labeled headline-topic prompt with the comma-separated two-topic rule and `Unclear` fallback; rewrote three vague prompts with measurable constraints; verified Python code and 5 `pytest` tests (`5 passed in 0.14s` on `Python 3.14.0`). Fixed a broken Reuters URL (HTTP 404 → HTTP 200) and documented live-headline and ASCII-only regex limitations.
- **Task 4 (`task-4.md`) — Completed:** Compared zero-shot, few-shot, and few-shot with an edge case using software release notes, explained context cost, and ran **only** the chosen zero-shot version (no fabricated results for the other two).

## Key takeaways

1. A prompt should be debugged by identifying which element failed, not by calling the whole prompt "bad".
2. An output label such as `Priority:` is weaker than a defined set of allowed values and a precise schema.
3. Few-shot examples are useful when they teach a style or boundary that instructions alone do not reliably communicate.
4. A claimed experiment must include actual observations. If a parameter cannot be controlled or verified, record that limitation instead of inventing measurements.
5. Structured output is a contract: specify the exact shape and validation rules.

## Verification updates (`2026-12-28`)

- **Task 2 (Temperature 0.0 vs 0.7 — completed `2026-12-28T21:03+02:00`)**: Installed Ollama (`v0.40.26`), pulled `qwen2.5:1.5b`, and executed 5 trials at `temperature = 0.0` and 5 trials at `temperature = 0.7` via `http://localhost:11434/api/generate`. All 10 runs returned `The capital of France is Paris.` Recorded in `task-2.md`.
- **Task 3 (`pytest` + Headline Prompt — completed `2026-12-28T18:19+02:00`)**: Installed `pytest 9.2.0`, saved implementation and 5 tests to `Day-01/test_word_frequency.py`, and executed `python -m pytest -v` (`5 passed in 0.14s`). Verified all 3 Reuters headlines, the comma-separated two-topic rule, and the `Unclear` fallback.
- **Task 4 (Zero-shot Release Notes — completed `2026-12-28T18:19+02:00`)**: Executed the zero-shot prompt against a new 3-item change summary and verified all format and factuality constraints.

## Final review verification (`2026-12-28`)

- **Link audit (`task-3.md`)**: Verified all three Reuters URLs in a real browser. Fixed Headline 2's broken 404 URL to the live 200 URL (`.../south-korea-mounts-all-out-efforts-fix-errors-homegrown-ai-service-2026-12-28/`). Noted Headline 1 returns HTTP 401 anti-bot page (headline/URL confirmed) and Headline 3 returns HTTP 200 with updated live `<h1>`: “US attack on Cuba pressures world stocks, lifts dollar”.
- **Rule & consistency audit (`task-3.md`)**: Aligned Headline 3's Part A output to use a comma per the ambiguity rule and documented code limitations (`r"[A-Za-z0-9]+"` is ASCII-only, splits contractions/hyphens, Python `3.14.0` runtime vs `3.12` prompt target, two code blocks vs one requested).
- **Test re-run (`test_word_frequency.py`)**: Re-ran `python -m pytest -v Day-01/test_word_frequency.py` — confirmed `5 passed in 0.14s` on `Python 3.14.0` / `pytest 9.2.0`.
- **Evidence honesty (`task-1.md`, `task-4.md`)**: Explicitly marked unlogged/illustrative outputs (`Priority: High` in `task-1.md` and the unattributed zero-shot draft in `task-4.md`) so they are not misattributed to recorded live runs.

## Evidence still needed

- None for Day 1 core practical verification (Tasks 1–4 all have executed/measured evidence).
