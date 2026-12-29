# Worktree Demo — `task8-stack`

## Environment Note (`opencode v2.6.7`)

In the installed OpenCode CLI (`opencode v2.6.7` at `C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe`), `opencode worktree create <name>` is **not** a top-level CLI subcommand (`opencode worktree list` returned `ERROR: Unexpected positional argument: "list"`). The CLI `opencode worktree create` command was therefore **not** used successfully and no success is claimed for it. Instead, OpenCode v2.6.7 exposes worktree creation through:
- `opencode run --worktree <name>` (`-w`)
- The OpenCode server API operation `worktree.create` (`opencode api worktree.create`) — this is the API workaround that was actually executed below.

## Command Executed

First, the project ID for `D:\AI-Prompt-Engineering-Roadmap` was retrieved with `opencode api project.list` (`72d26f17c0d38e1e7411ae84e1e2e90e576f4715`). Then the worktree was created:

```powershell
& "C:\Users\Omar Rabih\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe" api worktree.create -d '{\"projectID\":\"72d26f17c0d38e1e7411ae84e1e2e90e576f4715\",\"name\":\"task8-stack\"}'
```

## Actual Output

```json
{"directory":"C:\\Users\\Omar Rabih\\.local\\share\\opencode\\worktree\\72d26f\\task8-stack"}
```

## Verification

1. **OpenCode `worktree.list`:**
   ```json
   [
     {"directory":"C:\\Users\\Omar Rabih\\.local\\share\\opencode\\worktree\\72d26f\\task8-stack","strategy":"git"},
     {"directory":"D:\\AI-Prompt-Engineering-Roadmap"}
   ]
   ```
2. **`git worktree list`:**
   ```text
   D:/AI-Prompt-Engineering-Roadmap                                      1060fbd [main]
   C:/Users/Omar Rabih/.local/share/opencode/worktree/72d26f/task8-stack 1060fbd (detached HEAD)
   ```
3. **Recorded details:**
   - **Worktree path**: `C:\Users\Omar Rabih\.local\share\opencode\worktree\72d26f\task8-stack`
   - **Branch / HEAD state**: `1060fbd (detached HEAD)`
   - **Original working directory**: `D:\AI-Prompt-Engineering-Roadmap` remains intact on `[main]`.
   - **No existing worktree overwritten**: Only `[main]` existed prior to creation.
   - **Preservation**: The worktree was left in place after testing.

## When a Worktree Is Preferable to a Normal Branch

A Git worktree is preferable to switching branches in a single working tree when:
- **Parallel agent or human sessions** need to edit, build, or test two tasks simultaneously without stashing or overwriting uncommitted files in `D:\AI-Prompt-Engineering-Roadmap`.
- **Sandboxing risky/experimental changes** so a long-running or autonomous agent cannot dirty the primary workspace.
- **Comparing or reviewing** two states side by side (for example, running tests in an isolated worktree while keeping docs/edits open in the main directory).
