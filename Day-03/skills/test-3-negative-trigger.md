# Test 3 — Negative Trigger

## Test Metadata

| Field | Value |
|---|---|
| Test ID | `test-3-negative-trigger` |
| Test type | Negative trigger; conceptual explanation that should not activate the code-review skill |
| Skill under test | `python-code-review` |
| Source session | `ses_d40a6f61dffdp2UnXL2sK90wA8` — “Calculate average function review” |
| Workspace directory | `D:/roadmap` |
| Prompt message | `msg_2bf5ff445001gp3cbtmxDDKKt1` (session sequence 94, `2026-12-29T03:17:46.464000+02:00`) |
| Response message | `msg_2bf5ff468001WLP76aH2d6a9a1` (session sequence 95, `2026-12-29T03:17:46.477000+02:00`) |
| Response model | `opencode/deepseek-v4.1-flash-free` (variant `default`, agent `build`) |
| Finish reason | `stop` |

## Skill Activation Status

- **Status:** Not invoked.
- **Recorded evidence:** The assistant made no tool calls before the final response at session sequence 95; no `skill` tool call occurred for this turn. The skill loaded during Test 1 remained in session history but was not applied to this explanation.
- **Outcome:** Negative trigger passed. The prompt requested a beginner explanation of decorators and explicitly said, “Do not review any code,” so the code-review skill was appropriately not triggered.

## Original Prompt (Verbatim)

````text
Explain Python decorators to me as a beginner.

Cover:
1. What decorators are.
2. How the @ syntax works.
3. A simple example.
4. A practical use case.

Do not review any code.
````

## Original Model Response (Verbatim)

````text
## 1. What decorators are

A **decorator** is a function that takes another function and returns a replacement function that usually wraps the original.

In other words:

> A decorator lets you add behavior to a function without editing the function’s own code.

This works because Python functions are objects: you can pass a function to another function, store it in a variable, and return it.

Decorators are useful for repeating “around the function” behavior such as:

- Logging when a function is called
- Measuring how long it takes
- Checking permissions
- Caching results
- Retrying failed operations

## 2. How the `@` syntax works

If you write:

```python
@my_decorator
def greet():
    print("Hello")
```

Python treats it as:

```python
def greet():
    print("Hello")

greet = my_decorator(greet)
```

So `@my_decorator` is simply shorthand for “pass `greet` into `my_decorator`, and replace `greet` with whatever comes back.”

A basic decorator looks like this:

```python
from functools import wraps

def my_decorator(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        # Code that runs before the original function
        result = func(*args, **kwargs)
        # Code that runs after the original function
        return result

    return wrapper
```

Key pieces:

- `func` is the original function being decorated.
- `wrapper` is the replacement function that will actually be called.
- `*args, **kwargs` let the wrapper accept any arguments and pass them through to `func`.
- `return result` ensures the original return value is preserved.
- `@wraps(func)` is recommended because it preserves the original function’s name, docstring, and other metadata.

## 3. A simple example

This decorator measures how long a function takes to run:

```python
import time
from functools import wraps

def timer(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()

        result = func(*args, **kwargs)

        end = time.perf_counter()
        print(f"{func.__name__} took {end - start:.4f} seconds")

        return result

    return wrapper


@timer
def slow_add(a, b):
    time.sleep(0.5)
    return a + b


print(slow_add(2, 3))
```

What happens:

1. `@timer` means `slow_add = timer(slow_add)`.
2. `slow_add` now points to the `wrapper` function.
3. Calling `slow_add(2, 3)` runs `wrapper(2, 3)`.
4. `wrapper` starts the timer, calls the original `slow_add(2, 3)`, prints the elapsed time, and returns `5`.

Output is similar to:

```text
slow_add took 0.5002 seconds
5
```

The original function was not changed. The decorator added the timing behavior around it.

## 4. A practical use case

A very common use case is **checking permissions** before allowing a function to run.

For example, in a web application, only logged-in users should be allowed to delete an account:

```python
from functools import wraps

def require_login(func):
    @wraps(func)
    def wrapper(user, *args, **kwargs):
        if not user.get("logged_in"):
            raise PermissionError("You must be logged in")
        return func(user, *args, **kwargs)

    return wrapper


@require_login
def delete_account(user):
    return f"Deleted account for {user['name']}"


admin = {"name": "Ada", "logged_in": True}
guest = {"name": "Guest", "logged_in": False}

print(delete_account(admin))  # Deleted account for Ada
delete_account(guest)         # Raises PermissionError
```

The permission check is defined once and can be reused on many functions by adding `@require_login`.

Other common real-world examples include:

- `@app.route("/home")` in web frameworks such as Flask
- `@functools.lru_cache` for caching expensive function results
- `@dataclass` for automatically generating class methods

### Optional: decorators with arguments

If you need a decorator that takes its own arguments, add one extra function layer:

```python
def repeat(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator


@repeat(3)
def greet(name):
    print(f"Hello, {name}!")
```

Here, `@repeat(3)` calls `repeat(3)`, which returns `decorator`; then `decorator(greet)` returns the wrapper.

The main idea to remember is:

```python
@decorator
def f():
    ...
```

is equivalent to:

```python
def f():
    ...

f = decorator(f)
```
````
