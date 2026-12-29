# Test 1 — Correctness Review

## Test Metadata

| Field | Value |
|---|---|
| Test ID | `test-1-correctness` |
| Test type | Positive skill trigger; correctness, logic, and edge-case review |
| Skill under test | `python-code-review` |
| Source session | `ses_d40a6f61dffdp2UnXL2sK90wA8` — “Calculate average function review” |
| Workspace directory | `D:/roadmap` |
| Prompt message | `msg_2bf5b8b7d0018SUmnChbZ8Ha4q` (session sequence 18, `2026-12-29T03:12:57.595000+02:00`) |
| Response message | `msg_2bf5bdb94001qNhxcArPpglEt7` (session sequence 59, `2026-12-29T03:13:17.977000+02:00`) |
| Response model | `opencode/deepseek-v4.1-flash-free` (variant `default`, agent `build`) |
| Finish reason | `stop` |

## Skill Activation Status

- **Status:** Activated.
- **Recorded evidence:**
  - Session sequence 19: assistant called the `skill` tool with `{"id": "python-code-review"}`.
  - Session sequence 29: assistant called the `read` tool for `references/review-checklist.md`.
  - Session sequences 39 and 49: assistant executed `shell` checks before delivering the final response.
- **Outcome:** The correctness-review prompt triggered `python-code-review` as intended.

## Original Prompt (Verbatim)

````text
Review the following Python function for correctness, logic errors, and edge cases.

Do not modify the code.

```python
def calculate_average(numbers):
    total = 0

    for number in numbers:
        total += number

    return total / len(numbers)
```

Identify any confirmed issues and provide evidence, impact, and a suggested fix.
````

## Original Model Response (Verbatim)

````text
## Executive Summary
- Reviewed `calculate_average`, an 8-line function that accumulates a numeric total and divides by `len(numbers)`.
- The happy path works for non-empty sequences of finite numbers, but there are confirmed issues with empty input, floating-point accuracy, iterables, and large integers.
- **Findings:** 1 High, 3 Medium, 0 Critical, 0 Low.

## Findings

### [High] Empty input raises `ZeroDivisionError` (`Confirmed Issue`)
- **Evidence:** Snippet line 7: `return total / len(numbers)`. For `numbers = []`, the loop leaves `total = 0` and `len(numbers) == 0`, producing `ZeroDivisionError: division by zero`.
- **Why It Matters:** Empty collections are a common boundary case. The function crashes instead of documenting or handling the empty-average case.
- **Suggested Fix:** Define the empty-input contract. Either raise an explicit error or return a documented identity value:
  ```python
  if len(numbers) == 0:
      raise ValueError("numbers must not be empty")
  ```
  If arbitrary iterables should be supported, materialize the input first as shown below.

### [Medium] Naive floating-point summation loses precision (`Confirmed Issue`)
- **Evidence:** Snippet lines 1-4 use `total = 0` followed by `total += number`. Calling `calculate_average([1e16, 1.0, -1e16])` returns `0.0`, while the exact average is `1/3 ≈ 0.3333333333333333`. Adding `1.0` to `1e16` rounds back to `1e16`.
- **Why It Matters:** Results become inaccurate for mixed-magnitude floats and can compound over many values, even though the arithmetic is otherwise valid.
- **Suggested Fix:** For real-valued inputs, use compensated summation:
  ```python
  import math
  return math.fsum(numbers) / len(numbers)
  ```
  If `Decimal` or `Fraction` inputs must preserve exact semantics, use `statistics.mean(numbers)` or a type-aware summation strategy instead.

### [Medium] One-shot iterables fail at `len(numbers)` (`Confirmed Issue`)
- **Evidence:** The loop at snippet line 2 accepts any iterable, but snippet line 7 calls `len(numbers)`. Calling `calculate_average(x for x in [1, 2, 3])` raises `TypeError: object of type 'generator' has no len()`.
- **Why It Matters:** Generators, `map`, `zip`, and streaming iterators cannot be averaged. The accumulation phase accepts them, so the failure occurs only after all values have been consumed. The function has no type annotation or docstring clarifying that a sequence is required.
- **Suggested Fix:** If any iterable is intended, materialize it once:
  ```python
  values = list(numbers)
  if not values:
      raise ValueError("numbers must not be empty")
  return math.fsum(values) / len(values)
  ```
  If only sequences are supported, annotate and document that contract, for example `numbers: Sequence[float]`.

### [Medium] Large integer averages overflow during float division (`Confirmed Issue`)
- **Evidence:** Snippet line 7 uses true division `/`. Calling `calculate_average([10**1000, 10**1000])` raises `OverflowError: integer division result too large for a float`, even though the correct average is the valid Python integer `10**1000`.
- **Why It Matters:** Python integers have arbitrary precision and are accepted by the accumulation loop, but the final division implicitly requires a result representable as a `float`. Values outside the float range fail; other integer averages may also be rounded.
- **Suggested Fix:** If large integer inputs are within scope, use a type-preserving mean that avoids forced float conversion, such as `statistics.mean(numbers)`, or return an exact `Fraction` when a rational result is required. If a `float` result is mandatory, document the supported numeric range and expected `OverflowError` for out-of-range results.

## Positive Observations
- The naming is clear, and the implementation is simple and readable.
- There are no off-by-one errors, mutable default arguments, or unintended mutations of the input.
- The happy path for non-empty, finite numeric sequences is straightforward and correct apart from the precision concerns above.

## Overall Assessment
**Needs changes before use as a general-purpose average helper.** The function should explicitly handle empty input, should use numerically stable summation for floats, and should define whether it accepts arbitrary iterables and arbitrary-precision numbers. The exact intended contract is uncertain because the snippet has no type annotations or docstring; the failures above are confirmed for the inputs shown.
````
