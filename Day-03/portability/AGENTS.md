# Repository Instructions

## Setup
```bash
# No dependency install is needed for Markdown or the static portfolio lab.
python --version              # Python 3.9+
python -m pip install pytest  # only if pytest is unavailable
```
`Day-02/portfolio-lab/` is vanilla HTML/CSS/JS with no build step; open its `index.html` directly in a browser.

## Tests
```bash
python -m pytest
python -m pytest Day-01/test_word_frequency.py -q
```
Run the relevant tests after editing Python; check the portfolio page manually after editing its HTML/CSS/JS.

## Conventions
- Keep exercises, evidence, and logs concise, Markdown-based, and factual.
- Preserve existing evidence and prompt logs; append new notes instead of rewriting history.
- Keep `python-code-review/SKILL.md` byte-identical in `.opencode/skills/`, `.agents/skills/`, and `Day-03/skills/`.
- For Python code-review requests, use the existing `python-code-review` skill instead of copying its checklist into prompts.

## Gotchas
- `Day-02/portfolio-lab/js/projects.js` has inline fallback project data that must mirror `data/projects.json`.
- The three `python-code-review` skill copies are discovered through different paths; editing one without the others causes drift.
- `pytest` is not vendored; install it separately if `python -m pytest --version` fails.

## Do Not
- Do not edit source files during a `python-code-review`; it is read-only.
- Do not add build tooling, external dependencies, or generated caches to the repository.
- Do not overwrite existing prompt logs, test evidence, or skill copies; preserve them for review.
