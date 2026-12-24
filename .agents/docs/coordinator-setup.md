# Local coordination and role sessions

The owner works with one local coordinator: a Codex session, or a Claude session started as the `coordinator` role. Start from [coordinator.md](coordinator.md) and [agent-workflow.md](agent-workflow.md), then recover the authorized goal and current state from the repository and git.

## Manual relay

1. The coordinator prepares one compact English prompt naming the input revision, governing records and completion boundary, and names its recipient outside the prompt.
2. The owner transfers it to the appropriate standalone Claude role session.
3. The role records the substantive result in the repository, follows [handoff.md](handoff.md), and returns a short status, commit, record path and next action or blocker.
4. The owner relays the closing message to the coordinator. The coordinator checks the records and git state before preparing the next handoff.

Reuse a related architect or implementer session while its context is useful. Use fresh sessions for independent reviews and a fresh consolidator for a new sweep. A targeted follow-up is a recheck, not a fresh independent opinion. The consolidator manages only its own sweep's passes; it does not run the next development phase. No automated Claude router is required.

## Direct send

A Claude `coordinator` session sends prompts to live role sessions with `SendMessage`, and the roles send their closing messages back the same way. The owner still starts, names and ends every session and assigns its role; the coordinator starts none and spawns no role as a subagent. Its [role definition](../../.claude/agents/coordinator.md) owns the sending rules.

1. Start the coordinator from the main checkout root, as [Start a role session](#start-a-role-session) describes.
2. Start each role session on this machine. Nothing reports a failed delivery to a Remote Control session. Start the coordinator and every role session in the same permission mode: a session in a different mode holds incoming cross-session messages for its user's approval. A role's `permissionMode` frontmatter does not set the mode of a main-thread session.
3. Send a role session nothing before its first task. Claude Code hands a session each cross-session message as a teammate's request, which the session may act on within its own permission settings, and a peer can't grant escalation or approve a pending prompt. Each role definition that returns to a coordinator session narrows that, in its paragraph _Tasks from a coordinator session_: a message from the session named `Mx Coordinator` is your task prompt, within the role's authority, and a message from any other session is information. A definition is the session's system prompt, so the rule holds after `/clear`.

   The paragraph names a session name, not one session. Started in the main slot, as step 1 says, `cl coordinator` gives every coordinator session that name, after `--init` as after a resume, and a cross-session message carries its sender's name. So a restarted coordinator changes nothing for the role sessions.

4. Tell the coordinator which session holds which role.
5. The coordinator clears a session right before it sends the session a task, with `.scripts/coordinator.sh prepare` (`repo:RD-229`), which runs [`.scripts/clear-session.sh`](../../.scripts/clear-session.sh) and waits until the session is idle. The script types `/clear` and Enter into an idle session with an empty input, and nothing else. A task that continues the session's last one, in a session of at most 300,000 tokens, is sent without a clear. Tell the coordinator to keep a session when you want its context: your word holds for that session's next task. When a session can't be cleared, such as one with your unsent text or an open prompt, or one outside tmux, the coordinator tells you which and why, and holds the task until you clear the session or tell it to send. You can clear a session yourself at any time. The script never clears `Mx Coordinator` or `Mx Architect Explainer`. The coordinator's own session is compacted and never cleared, and its definition says how it resumes. A cleared session keeps its role definition, which says whose prompts it takes and how it returns a closing message.

## Context readings

The coordinator reads a role session's context size from a file that the owner's status line writes, and doesn't read its own. No hook carries the size, and a transcript's format is internal. The rules are `repo:RD-177`, which keeps the file, its writer and its limits from `repo:RD-67`. The readings are in `RD-67`'s [plan](../../.plan/session-context-1/session-context-plan.md).

- **The file is `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/ctx/<session name>.json`,** with a `/` in the name written as `_`. Each status line run of a named session replaces it. It holds the payload's `session_name`, `session_id`, `transcript_path` and `cwd`, `written_at` in seconds since the epoch, and `context_window`'s `total_input_tokens`, `context_window_size` and `used_percentage`.
- **The owner's status line script writes it,** with these lines after its `input=$(cat)`. A run that Claude Code cancels leaves the previous file whole, because the lines write a temporary file and rename it:

  ```bash
  # Session context for the coordinator: one file per session name.
  ctx_name=$(echo "$input" | jq -r '.session_name // empty' | tr '/' '_')
  if [ -n "$ctx_name" ]; then
    ctx_dir=${CLAUDE_CONFIG_DIR:-$HOME/.claude}/ctx
    mkdir -p "$ctx_dir"
    ctx_tmp=$(mktemp "$ctx_dir/.tmp.XXXXXX")
    echo "$input" | jq '{session_name, session_id, transcript_path, cwd,
        written_at: (now | floor), context_window: (.context_window
        | {total_input_tokens, context_window_size, used_percentage})}' \
      > "$ctx_tmp" && mv -f "$ctx_tmp" "$ctx_dir/$ctx_name.json"
  fi
  ```

  They are in his script, and not in this repository's `.claude/settings.json`, because a project's `statusLine` replaces the user's in every session of the project, and every clone of this library would write into its user's Claude directory. When he changes the lines, he changes this section.

- **The coordinator reads the files with `.scripts/coordinator.sh status sessions`** (`repo:RD-229`). It lists each session that runs in the tmux server `mx`, except the coordinator's own, with its state, its session id and its tokens. The tokens are `null` unless the file has the session's present id.
- **A reading may be one reply behind the closing message.** Without a file of its present id, a session has no reading: it has no name, hasn't run its status line since the lines were added, or runs on another machine.
- **A clear of a session that had a conversation shows at once.** The status line runs when `/clear` is done, and the file then has a new `session_id` and a `total_input_tokens` of 0. After a clear of a session without a conversation, the file can keep the old `session_id`, so `clear-session.sh` takes its proof from Claude Code's own session file. `/clear` keeps the session's name, so the file keeps its name.
- **Limits.** A Claude Code upgrade that renames a payload field writes `null`, and nothing checks the format. A cancelled run can leave a `.tmp.*` file in `ctx/`, which nothing reads. **The file is keyed by the session's name alone,** across every project that the owner's Claude Code runs: any named session writes one, and a session of another project with the same name replaces an `Mx …` file. Its `cwd` and `session_id` show the replacement.

## Start a role session

Start every role session with [`cl`](../../.scripts/cl.sh), the owner's link to `.scripts/cl.sh`:

```sh
cl --init architect      # creates `Mx Architect` in the main checkout
cl architect             # resumes it
cl --init implementer b  # creates `Mx Implementer B` in slot b
cl implementer b         # resumes it, or attaches to it when it runs
```

`cl [--init] <profile> [<slot>]` maps the profile to an agent and a session name, and starts `claude --agent <agent> --effort <level>` in tmux, with `--name <name>` under `--init` and `--resume <name>` otherwise. It reads the level from the `effort:` field of the session root's `.claude/agents/<agent>.md`, because `--agent` alone applies the definition's model and not its effort. It refuses to start when that field is missing or empty, and when `CLAUDE_CODE_EFFORT_LEVEL` is set, which would override every subagent's declared level. Its profiles are reviewer, architect, challenger, explainer, implementer, consolidator, integrity, cleanup and coordinator. `challenger` and `explainer` are second main-slot sessions of the architect, `Mx Architect Challenger` and `Mx Architect Explainer`.

### tmux

Every session runs in the tmux server `mx`, which lets the coordinator clear it (`repo:RD-177`). [`.devcontainer/tmux.conf`](../../.devcontainer/tmux.conf) is the server's configuration: it has no status bar and no prefix key, so every key but Ctrl+Z reaches Claude Code.

- **A closed terminal tab doesn't end the session.** It runs on in tmux, and the same `cl <profile> [<slot>]` attaches to it again. A second terminal can attach to it too.
- **`/exit` ends a session.**
- **A role session can't move to the background.** The server sets `CLAUDE_CODE_DISABLE_AGENT_VIEW=1`, because a session that leaves its pane for a background process can't be cleared safely. The left arrow on an empty input does nothing, `/background` is an unknown command, `/fork` starts a subagent, and the footer counts no background sessions. Background subagents and commands work. `claude agents` and `claude --bg` work in a terminal outside `mx`.
- **Ctrl+Z does nothing.** It would suspend Claude Code in a pane that has no shell to resume it.
- **When the left arrow on an empty input of a role session opens a list of sessions,** the switch no longer holds, such as after a Claude Code upgrade. Tell the coordinator to stop clearing sessions, which means no `prepare` with `clear: true`, until `clear-session.sh` is repaired, and clear sessions by hand.
- **The server reads its configuration only when it starts.** After a change of `tmux.conf`, end every `mx` session with `/exit` before you start the first one again.
- **`cl --init` refuses the name of a running session,** because tmux does.
- **Without tmux, `cl` refuses to start** and prints the command that runs [`.devcontainer/post-create/tmux.sh`](../../.devcontainer/post-create/tmux.sh), which installs it. A rebuild of the container runs that script.
- **A session started without `cl`,** or before `cl` used tmux, can't be cleared by the coordinator. Type `/exit` in it, and resume it with `cl`.

### Slots

A slot is a lowercase letter from `b` to `z`. No letter is the main slot, which is the main checkout. Any other argument is a usage error (exit 64).

- **Slot _s_ is the worktree `/workspaces/worktrees/<s>`,** on the devcontainer's `<workspace>_worktrees` volume. When the slot is missing, `cl` creates it locked and detached at `origin/main`. When it exists, `cl` reuses it as it is. `cl` never removes, cleans, switches or unlocks a slot.
- **`cl` refuses a slot when `/workspaces/worktrees` isn't a mount point,** and names the mount. Rebuild the container. The main slot doesn't need the volume.
- **The session in a slot checks out its unit's branch and runs `aube install` there.** Each slot has its own `node_modules`. The coordinator runs in the main slot.
- **Reuse the existing slots, `b` to `g`, and create no other.** Disk space is short. A unit takes a slot whose branch is merged or pushed and whose tree is clean, and switches it to the unit's branch. A new slot, or a scratch worktree beside the slots, needs the owner's word.

### Session names

- **A session is named by its slot, never by its task:** `Mx <Role>` in the main slot and `Mx <Role> <S>` in slot _s_. A second main-slot session of a role has a profile of its own, as `challenger` and `explainer` are. Each live session's name is unique, so `SendMessage` reaches it.
- **When a unit ends, the slot takes the next unit in the same session.** The coordinator clears the session before that unit's first task, or you do with `/clear`. No session is renamed.
- **Run `--init` once per slot and profile.** `--resume <name>` resumes the one session whose title is exactly that name, case-insensitively, among the sessions of every worktree of the repository. When more than one session has the title, it opens the resume picker with the name as its search text. The picker lists the matches newest first, and the newest is the session `cl` means. A second `--init` with the same name makes that choice necessary, and `/clear` gives the new session the cleared one's title. `cl` can't tell in advance, because the CLI offers no query for session titles. The reading is [`session-names.txt`](../../.plan/harness-1/checks/session-names.txt).

### Slot limits

- **The lock protects a slot's entry.** A slot's git links are absolute container paths, so the host's git can't use a slot, and the lock keeps `git worktree prune`, and `git gc`'s prune, from removing the entry where the volume isn't mounted. To remove a slot, run `git worktree unlock /workspaces/worktrees/<s>`, then `git worktree remove /workspaces/worktrees/<s>`.
- **The volume isn't visible on the host.** Uncommitted work in a slot exists only on the volume, and it is lost if the volume is deleted. A slot's commits are in the main checkout's `.git`.
- **Slots share aube's store by hardlinks.** The devcontainer sets `AUBE_STORE_DIR` and `AUBE_CACHE_DIR` on the volume, so each slot's `node_modules` links the same files. The main checkout's `node_modules` is on another volume, so its install copies.
- **Never write into an existing file under `node_modules`.** It may be a hardlink of the store's, so a write in place changes the store and every slot that links it. A script that changes a dependency's file writes a new file and renames it over the old one, as `.scripts/dev/link-tsserver.ts` does. Nobody edits a dependency's file by hand.
- **`.claude/worktrees/` stays Claude Code's own,** for `isolation: "worktree"` and `EnterWorktree`. `cl` doesn't use it. A worktree there resolves packages upward into the main checkout's `node_modules`.

An independent architecture challenge uses a fresh `architect` session with an explicit challenge prompt. `cl --init challenger` creates it as `Mx Architect Challenger`, and for a later challenge `cl challenger` resumes it and `/clear` gives it a fresh context. Limit the task to evidence probes and a review report; the authoring architect keeps decision authority. See [Architecture challenges](agent-workflow.md#architecture-challenges).

Review lenses use the consolidator's unnamed subagent path, without model overrides, as its role definition requires. Nothing checks that rule at dispatch.

This procedure describes local coordination. It does not install a Codex role.
