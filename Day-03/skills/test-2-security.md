# Test 2 — Security Review

## Test Metadata

| Field | Value |
|---|---|
| Test ID | `test-2-security` |
| Test type | Positive skill trigger; security, correctness, and edge-case review |
| Skill under test | `python-code-review` |
| Source session | `ses_d40a6f61dffdp2UnXL2sK90wA8` — “Calculate average function review” |
| Workspace directory | `D:/roadmap` |
| Prompt message | `msg_2bf5db5aa001W4VCSWyB4WXToa` (session sequence 71, `2026-12-29T03:15:19.422000+02:00`) |
| Response message | `msg_2bf5e0a8b0015udy8DnQ4oY4tr` (session sequence 82, `2026-12-29T03:15:41.072000+02:00`) |
| Response model | `opencode/deepseek-v4.1-flash-free` (variant `default`, agent `build`) |
| Finish reason | `stop` |

## Skill Activation Status

- **Status:** Already active from Test 1; no new `skill` tool call was made in this turn.
- **Recorded evidence:**
  - Test 1 (session sequence 19) loaded `python-code-review` into the same session, so its instructions remained in the conversation context.
  - In Test 2, the assistant made one `shell` call at session sequence 72 before the final response at sequence 82; no `skill` call occurred.
- **Outcome:** The security-review prompt was handled under the already loaded `python-code-review` contract. Test 2 does not represent a separate skill invocation.

## Original Prompt (Verbatim)

````text
Review the following Python code for security vulnerabilities,
correctness issues, and edge cases.

Do not modify the code.

import sqlite3

def get_user(username):
    conn = sqlite3.connect("users.db")
    query = f"SELECT * FROM users WHERE username = '{username}'"
    result = conn.execute(query).fetchone()
    conn.close()
    return result

def load_config(path):
    import pickle

    with open(path, "rb") as file:
        return pickle.load(file)
````

## Original Model Response (Verbatim)

````text
## Executive Summary
- Reviewed `get_user`, which queries SQLite using an f-string-built query, and `load_config`, which deserializes a file with `pickle`.
- **Findings:** 2 Critical, 2 Medium, 1 Low. The two security vulnerabilities make the code unsafe for untrusted input as written.

## Findings

### [Critical] SQL injection in `get_user` (`Confirmed Issue`)
- **Evidence:** Snippet lines 5-6 interpolate `username` directly into SQL:
  ```python
  query = f"SELECT * FROM users WHERE username = '{username}'"
  result = conn.execute(query).fetchone()
  ```
  A value such as `"' OR '1'='1' --"` changes the query into `SELECT * FROM users WHERE username = '' OR '1'='1' --'`, bypassing the username filter and returning a user row.
- **Why It Matters:** An attacker controlling `username` can bypass authentication, read arbitrary rows, and potentially exfiltrate other tables using `UNION SELECT`. This is a textbook SQL injection vulnerability.
- **Suggested Fix:** Use a parameterized query and pass values separately:
  ```python
  conn.execute(
      "SELECT * FROM users WHERE username = ?",
      (username,),
  )
  ```
  Never interpolate values into SQL text. Column and table names cannot be bound, so use a fixed allowlist if they ever become dynamic.

### [Critical] Arbitrary code execution through `pickle.load` (`Confirmed Issue`)
- **Evidence:** Snippet line 14:
  ```python
  return pickle.load(file)
  ```
  `pickle` can invoke arbitrary callables during deserialization via `__reduce__`. A crafted pickle file can run operating-system commands or other Python code as soon as `load_config` is called.
- **Why It Matters:** If an attacker can supply `path`, replace the config file, or write to any location the application reads, they can execute arbitrary code with the application's privileges. Validating the loaded result afterward does not help because code execution occurs during `pickle.load`.
- **Suggested Fix:** Use a non-executable data format such as JSON:
  ```python
  import json

  def load_config(path):
      with open(path, "r", encoding="utf-8") as file:
          config = json.load(file)
      # Validate expected keys and types here.
      return config
  ```
  If pickle is unavoidable, only load files from a fully trusted source protected by strong permissions or authenticated with a signature/HMAC, and use a restrictive custom `Unpickler` allowlist. JSON or another schema-based format is safer.

### [Medium] Database connection leaks when execution fails (`Confirmed Issue`)
- **Evidence:** Snippet lines 4-7 open the connection, execute the query, then call `conn.close()`. If `conn.execute(...)` or `.fetchone()` raises—for example due to a SQL error, a locked database, or a missing table—execution exits before `conn.close()`.
- **Why It Matters:** Connections remain open until garbage collection, which can exhaust database handles or leave locks held under repeated errors.
- **Suggested Fix:** Use `contextlib.closing` or `try`/`finally`:
  ```python
  from contextlib import closing

  with closing(sqlite3.connect(db_path)) as conn:
      return conn.execute(
          "SELECT * FROM users WHERE username = ?",
          (username,),
      ).fetchone()
  ```
  Note that `with sqlite3.connect(...) as conn:` alone is not sufficient: SQLite's connection context manager commits or rolls back but does not close the connection.

### [Medium] Hard-coded relative database path can open the wrong database (`Confirmed Issue`)
- **Evidence:** Snippet line 4 uses `sqlite3.connect("users.db")`. A relative SQLite path is resolved against the process's current working directory, and SQLite creates a new empty database file by default if the file does not exist.
- **Why It Matters:** Starting the application or tests from a different directory can silently create an empty `users.db`, causing later failures such as `no such table: users`, or accidentally query a different database with the same name.
- **Suggested Fix:** Resolve the path from a stable application location and either verify that it exists or open it read-only for lookup queries:
  ```python
  from pathlib import Path

  DB_PATH = Path(__file__).resolve().parent / "users.db"

  if not DB_PATH.is_file():
      raise FileNotFoundError(DB_PATH)

  conn = sqlite3.connect(DB_PATH)
  ```
  For read-only access, SQLite's URI mode `mode=ro` can also prevent accidental database creation.

### [Low] `SELECT *` and `fetchone()` leave row and schema behavior implicit (`Suggestion`)
- **Evidence:** Snippet lines 5-6 use `SELECT * FROM users WHERE username = ?` together with `fetchone()`.
- **Why It Matters:** `SELECT *` retrieves every column, including any sensitive fields the caller may not need, and ties the function to the current table layout. If usernames are not unique, `fetchone()` returns an arbitrary matching row with no ordering; if no row matches, it returns `None`. The schema is not shown, so whether duplicate usernames are possible cannot be confirmed.
- **Suggested Fix:** Select only the required columns, enforce a `UNIQUE` constraint on `username` if duplicates are invalid, or explicitly handle multiple matches. Document that a missing user returns `None`.

## Positive Observations
- `load_config` uses a `with` statement, so the file handle is closed even when unpickling raises an exception.
- `get_user` closes the database connection on the successful path.
- Function names are clear, and the code is short and easy to inspect.

## Overall Assessment
**Needs changes before use.** Replace the f-string SQL with parameter binding, remove `pickle` in favor of a safe serializer such as JSON, close the database connection through `closing` or `try`/`finally`, and anchor the database path to a known location. The security findings assume `username` and the config file can be influenced by untrusted parties; that is the appropriate assumption for a general-purpose database lookup and file-loading function, but caller context was not provided.
````
