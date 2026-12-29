# Python Code Review Checklist

Use this reference checklist during a Python code review to probe each dimension systematically. Only report issues that are actually observed in the inspected code.

## 1. Correctness and Logic Errors

- Are conditional branches (`if`/`elif`/`else`), boolean expressions (`and`/`or`/`not`), and loop termination conditions accurate?
- Are there off-by-one errors in slicing, `range()` bounds, or indexing?
- Could mutable default arguments (e.g., `def fn(items=[]):`) leak state across calls?
- Are variables or attributes initialized on every execution path before being read?
- Do `return` statements cover all branches, or can a function implicitly return `None` unexpectedly?
- Are equality checks using `is` vs `==` correctly (e.g., `is None` vs `==` for values)?
- Are exceptions caught too broadly (`except Exception:` or bare `except:`), masking real bugs or returning misleading defaults?
- When catching and re-raising exceptions, is `raise` or `raise ... from err` used so tracebacks are preserved?

## 2. Edge Cases and Input Validation

- What happens if inputs are `None`, empty (`""`, `[]`, `{}`), zero, negative, or unexpectedly large?
- Are external/untrusted inputs (user input, API payloads, CLI args, file contents) validated before use?
- Are dictionary lookups (`d[key]` vs `d.get(key)`) and index accesses guarded against `KeyError` / `IndexError`?
- Are file operations, network calls, or locks managed with `with` context managers so resources close on error?
- Are encoding (`encoding="utf-8"`) and newline handling explicit when reading or writing text files?
- Could division by zero, `NaN`, or floating-point precision issues affect calculations?

## 3. Readability and Maintainability

- Are function, class, and variable names clear, accurate, and consistent with Python conventions (PEP 8)?
- Are functions focused and reasonably sized, or are multiple responsibilities tangled together with deep nesting?
- Is non-trivial logic duplicated across blocks where a small helper would clarify intent?
- Are type annotations accurate and helpful on public functions/methods?
- Do comments and docstrings explain the *why* and non-obvious contracts without contradicting the code?
- Is there dead code, unused imports, or leftover debug output (`print`, `breakpoint()`)?

## 4. Security Issues

- Is untrusted input interpolated into SQL queries, shell commands (`subprocess` with `shell=True`), `eval()`/`exec()`, or template strings?
- Is `pickle`, `yaml.load` (without `SafeLoader`), or `marshal` used on untrusted data?
- Are file paths constructed from user input normalized and checked against path traversal?
- Are secrets, API keys, tokens, or passwords hardcoded in source files or logged in plain text?
- Are cryptographic or random operations using `secrets` rather than `random` for security-sensitive tokens?
- Are error messages or stack traces exposing sensitive internal details to end users?

## 5. Performance (When Relevant)

- Are there hidden `O(n^2)` patterns (e.g., `x in list` inside a loop instead of using a `set` or `dict`)?
- Are expensive computations, database queries, or HTTP requests repeated unnecessarily inside loops?
- Are large files or datasets loaded entirely into memory (`read()`, `readlines()`) when streaming/generators would be appropriate?
- Is string concatenation in a loop used where `"".join(...)` is cleaner and faster?
- Note: Only flag performance concerns when the data scale, hot path, or clear algorithmic inefficiency makes them meaningful.
