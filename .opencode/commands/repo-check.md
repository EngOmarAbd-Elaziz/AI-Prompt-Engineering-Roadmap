---
description: Run a read-only repository and skill-sync health check
agent: plan
---
Perform a read-only health check on this repository ($ARGUMENTS):
1. Check `git status --short` (do not modify any files).
2. Verify that `.agents/skills/python-code-review/SKILL.md`, `.opencode/skills/python-code-review/SKILL.md`, and `Day-03/skills/python-code-review/SKILL.md` exist and compare their contents/hashes.
3. Report a concise, predictable summary with sections:
   - `## Git Status`
   - `## Skill Sync`
   - `## Notes`
Do not edit, create, or delete any files.
