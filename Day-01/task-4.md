# Task 4 — Zero-Shot, Few-Shot, and the Edge Case

## Chosen house-style task: writing concise software release notes

**Scenario:** A software team needs release notes for a small bug-fix release. The desired house style is factual, user-focused, concise, and free of marketing language.

## 1. Zero-shot prompt

You are a technical writer. Write release notes from the change summary below. Use a concise, factual, user-focused tone. Return exactly three sections: `Added`, `Fixed`, and `Notes`. Use bullets under each section. Do not invent features, dates, performance claims, or compatibility information. If a section has no supported content, write `None`.

Change summary:
- Fixed an issue where the settings page could show stale profile information after the user saved a change.
- Added a retry message when a network request fails.
- No database schema changes.

**What it adds:** Clear task instructions and a defined output format.

**Context cost:** Lowest of the three; no examples are included.

**When to choose it:** When the requested format and tone are already clear and the model follows them reliably.

## 2. Few-shot prompt — two typical examples

You are a technical writer. Write release notes from the change summary. Follow the style of the examples: concise, factual, user-focused, and no marketing language. Return exactly `Added`, `Fixed`, and `Notes`. Do not invent facts; use `None` for an empty section.

Example 1 — Input:
- Added CSV export to the reports page.
- Fixed a typo in the account menu.

Example 1 — Output:
### Added
- Added CSV export to the reports page.

### Fixed
- Corrected a typo in the account menu.

### Notes
- None.

Example 2 — Input:
- Fixed an issue that prevented password reset emails from being requested twice.
- No new user-facing features.

Example 2 — Output:
### Added
- None.

### Fixed
- Fixed an issue that prevented users from requesting another password reset email.

### Notes
- No new user-facing features.

Now write release notes for this change summary:
- Fixed an issue where the settings page could show stale profile information after the user saved a change.
- Added a retry message when a network request fails.
- No database schema changes.

**What it adds:** The examples demonstrate the exact heading structure, concise sentence style, and how to represent empty sections.

**Context cost:** Higher than zero-shot because the examples consume tokens and add more text to the prompt.

**When to choose it:** When the model repeatedly misses the team's house style or formats empty sections inconsistently.

## 3. Few-shot + edge case — two typical examples plus one boundary

Use the same two examples above, and add this third example:

Example 3 — Edge-case input:
- Internal refactor of the caching layer.
- No user-visible behavior changed.
- No new features or fixes.

Example 3 — Edge-case output:
### Added
- None.

### Fixed
- None.

### Notes
- Refactored the caching layer without changing user-visible behavior.

Now write release notes for this change summary:
- Fixed an issue where the settings page could show stale profile information after the user saved a change.
- Added a retry message when a network request fails.
- No database schema changes.

**What it adds:** It teaches the model not to turn an internal-only refactor into a user-facing feature or bug fix. It defines a meaningful boundary between internal implementation work and user-visible changes.

**Context cost:** Highest of the three because it includes the instructions and three examples.

**When to choose it:** When the input may contain internal-only work and the model tends to exaggerate it into user-facing claims. The edge case is more valuable than a third ordinary example because it teaches a decision boundary.

## Which version would I actually use?

I would start with **zero-shot** for routine release notes. If the output repeatedly violates the house style, I would move to the two-example few-shot prompt. I would include the edge case only if internal refactors are common and the model has shown that it misrepresents them.

## Run result — chosen version: zero-shot (unlogged draft example)

> **Evidence note:** This output matches the original 3-item change summary above, but has no recorded model name or timestamp. See the logged verification run immediately below for an attributed execution.

### Added
- Added a retry message when a network request fails.

### Fixed
- Fixed an issue where the settings page could show stale profile information after a user saved a change.

### Notes
- No database schema changes.

**Expectation check:** The output follows the three required sections, includes both user-facing changes, and preserves the schema note without inventing additional claims.

## Verification run against a new realistic change summary (`2026-12-28T18:19+02:00`)

Ran the **zero-shot prompt** above in the current assistant session (Gemini Hydrogen Medium) against a new realistic change summary:

**New Change Summary Input:**
- Added keyboard shortcut (`Ctrl+K`) to open the command palette from any dashboard view.
- Fixed an issue where pagination reset to page 1 after editing an item.
- Internal dependency upgrades only; no database migrations or configuration changes required.

**Actual Model Output:**

### Added
- Added a `Ctrl+K` keyboard shortcut to open the command palette from any dashboard view.

### Fixed
- Fixed an issue where pagination reset to page 1 after editing an item.

### Notes
- Internal dependency upgrades only; no database migrations or configuration changes are required.

**Constraint Verification:**
- **Exact three sections (`Added`, `Fixed`, `Notes`)**: Pass.
- **Bullets under each section**: Pass.
- **Concise, factual, user-focused tone; no marketing language**: Pass.
- **No invented features, dates, performance claims, or compatibility info**: Pass.
- **Empty-section (`None`) rule**: Not triggered by this input (all 3 sections had supported content); noted as a remaining edge-case check if testing a bug-fix-only summary.
