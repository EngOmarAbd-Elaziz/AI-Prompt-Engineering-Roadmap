# Day 1 — Warm-up: RTF and RISEN

## Request
Create a 3-day meal-prep plan for a busy student on a $30 budget.

## 1) RTF prompt

**Role:** You are a practical meal-prep planner for students.

**Task:** Create a 3-day meal-prep plan for one busy student.

**Format:** Return a table with one row per day and these columns: breakfast, lunch, dinner, estimated daily cost. Add a short grocery list with quantities and estimated prices. Keep the total at or below $30.

## 2) RISEN prompt

**Role:** You are a budget-conscious nutrition and meal-prep assistant for university students.

**Instructions:** Design a realistic 3-day meal-prep plan for one student with limited cooking time and a total grocery budget of no more than $30.

**Steps:**
1. Choose ingredients that can be reused across multiple meals.
2. Prefer inexpensive, widely available ingredients.
3. Give practical quantities for one person.
4. Estimate the cost of each ingredient and calculate the total.
5. Check that the plan covers breakfast, lunch, and dinner for all three days.

**End goal:** A complete, low-cost plan that a student can shop for and prepare in advance.

**Narrowing:** Do not exceed $30. Do not include expensive specialty ingredients, supplements, or restaurant meals. Keep active cooking time under 30 minutes per day. State assumptions if local prices vary.

## Comparison

- RTF is shorter and sufficient when the main requirements are a role, a clear task, and a fixed output format.
- RISEN is better here because the task has several constraints and a checkable definition of done: three full days, one person, and a $30 maximum.
- The framework is a checklist, not magic. If a field does not change the result, remove it.
