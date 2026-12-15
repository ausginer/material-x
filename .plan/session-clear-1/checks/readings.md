# Readings: a Claude Code session under tmux

Read by the architect on 2026-12-15 with Claude Code 2.1.347 and tmux 3.5a, in the devcontainer, on throwaway sessions in tmux servers of the probe's own. No other session was typed into. The session file is `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/sessions/<pid>.json`, which Claude Code writes for itself and doesn't document.

## What each state looks like

The last column is the result of the [probe script](../probes/clear-session.sh.txt) against the live session in that state.

| State | `status` in the session file | Screen | Probe script |
| --- | --- | --- | --- |
| idle, empty input | `idle` | a rule, a line with `❯`, a rule; the cursor is in column 2 | cleared |
| idle, grey placeholder text in the input | `idle` | as above; the placeholder has the faint attribute (`ESC[2m`) | cleared |
| `/clear` already in the input | `idle` | as above, with `/clear` | cleared |
| a turn is running | `busy` |  | refused |
| permission prompt | `waiting`, `waitingFor` is `permission prompt` | no input box, the cursor is hidden | refused, and the prompt stayed open |
| a question of the `AskUserQuestion` tool | `waiting`, `input needed` | no input box | refused (first version of the script) |
| `/config`, `/model` | `waiting`, `dialog open` | no input box | refused (first version) |
| a background command is running | `shell` | an empty input box | refused |
| **unsent text** | **`idle`** | text in the input | refused |
| **unsent text, the cursor at its start** | **`idle`** | text in the input | refused |
| **unsent text of two lines** | **`idle`** | no rule under the first line | refused |
| **`!` shell mode, empty** | **`idle`** | `!` in place of `❯` | refused |
| **prompt history search (Ctrl+R)** | **`idle`** | a list and a filter line | refused |
| **transcript view (Ctrl+O)** | **`idle`** | no input box, the cursor is hidden | refused |
| **tmux copy mode** | **`idle`** | `pane_in_mode` is 1 | refused |
| the resume picker, or the question whether to trust the folder | no file for the process |  | refused: no pane runs a session with the name |

So neither source is enough alone. The session file misses the states in bold, and an idle session with a background command has an ordinary empty input box.

## What a wrong key does

**`/clear` and then Enter on an open permission prompt approves the prompt.** The prompt ignores the characters of `/clear`, its first option is _Yes_, and Enter chooses it: the command ran. Enter is the dangerous key, and the characters did nothing there.

## What a clear shows

- After a conversation of 43,178 tokens, the session file had a new `sessionId` 253 ms after Enter, and the status line's file had it, with 0 tokens, after 498 ms.
- After a clear of a session that had no conversation, the status line's file still had the old `session_id` more than 30 s later. The session file had the new one.
- The process, its `name` and its messaging socket stay the same. The old conversation stays in `/resume`.
- The script cleared 20 times in a row without a failure. An earlier version read the screen once after typing and stopped once, without Enter, because the cursor and the text were read between two drawings. The present version reads both in one tmux command, and reads again for up to 3 s.

## Starting and attaching

- With `tmux new-session … -- claude …`, the pane's `pane_pid` is the pid of `claude`, so it names the session file.
- `new-session -A -s <name>` from a second terminal attached to the running session and started no second process. Without `-A`, tmux refused: `duplicate session`.
- With both terminals closed, the session ran on, and the script's first version cleared it. It also cleared it with two terminals of different sizes attached.
- The resume picker works in the pane. Enter in its filter goes to the list, and the next Enter resumes.
- With the probe's [configuration](../probes/tmux.conf.txt), Ctrl+B reached Claude Code. Claude Code draws 256 colors in tmux, and true colors with `CLAUDE_CODE_TMUX_TRUECOLOR=1`.

## The permission rule

In code mode (`CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1`), a session in the default mode with the rule `Bash(./allowed.sh *)` ran `./allowed.sh "Mx Implementer B"` without a prompt, and `./other.sh` with the same argument asked. The commands saw `CLAUDE_CODE_AGENT=coordinator`, the value of the session's `--agent`.

## Not read

- A clear of a conversation larger than 43,690 tokens.
- Shift+Enter, the mouse wheel, notifications and the clipboard in the owner's terminal, which is Zed's.
- A coordinator in `auto` mode, the owner's default, without the permission rule.

## Screens

[`screens/`](screens/) has the output of this command in seven of the states. The first line is the four numbers, and the rest is the screen:

```sh
tmux display-message -p -t <pane> '#{pane_in_mode} #{cursor_flag} #{cursor_x} #{cursor_y}' \; \
  capture-pane -p -e -t <pane>
```
