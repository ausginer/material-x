# Role sessions run in tmux, and the coordinator clears them

**Status: decided 2026-12-15 as [`repo:RD-177`](../decisions/RD-177.md), not implemented.** **Implemented** by #763, as the [report](session-clear-report.md) says, the [second round](#second-round-proof-1) included. The owner has read it and agreed, and property 10 is his addition. `RD-177` has the required properties and the reasons, and this plan has the work, the witnesses and the switch. The evidence is in the [readings](checks/readings.md).

**Branch:** `repo/clear-automatization`, in the main checkout `/workspaces/material-x`, for this unit only. The owner's uncommitted edits of `.claude/agents/explore.md` and `.devcontainer/devcontainer.json` belong to the unit: commit them as they are.

## Work

1. **`.devcontainer/post-create/tmux.sh`,** called by `post-create.sh` before the Playwright step (property 1).
2. **`.devcontainer/tmux.conf`,** from the probe's [configuration](probes/tmux.conf.txt): no status bar, no prefix key, the mouse on, true colors, extended keys for Shift+Enter, focus events, the clipboard and passthrough for notifications.
3. **`.scripts/cl.sh`** (properties 2 and 3). `cl` is a link to this checkout's file, so an edit is live for the owner's next `cl` at once. Finish it in one step, with its tests green.
4. **`.scripts/clear-session.sh`** (properties 4 to 6). The [probe script](probes/clear-session.sh.txt) is one working form, run against live sessions, and not a specification. It needs `jq`, `awk` and `tmux`, and nothing of Node.js.
5. **The documents:**
   - **[`.claude/agents/coordinator.md`](../../.claude/agents/coordinator.md) §Sessions,** the paragraph that begins _"You can't clear a session"_: property 7, with the script's command and its exit codes. The sentence that the owner starts, names, resumes and ends every session stays. Property 10 replaces the paragraph's two last sentences, on the coordinator's own file and its own clear, and the definition says what the note holds, when an entry is written and what the coordinator does after a compaction.
   - **[coordinator-setup.md](../../.agents/docs/coordinator-setup.md):** §Direct send step 5 (property 7); §Context readings, its intro's record, its words _"and its own"_ (property 10) and the point _A clear shows at once_, which isn't true for a session without a conversation; §Start a role session (tmux, attaching, what closing a tab does, `/exit`, the profile `explainer`, the refusal without tmux); §Session names, the point on clearing at a unit's end.
   - **[coordinator.md](../../.agents/docs/coordinator.md) §Arm a pull request:** `.scripts/clear-session.sh` joins `.scripts/cl.sh` in the owner-reserved list and in the command's pattern.
   - **[agent-workflow.md](../../.agents/docs/agent-workflow.md)** §Recovering state, the paragraph _"Before a deliberate coordinator reset"_: a Claude coordinator's note is `.coordinator/resume.md`, always current, as its definition says. `.agents/codex/` stays for a Codex coordinator. The rest, `cl challenger` and `/clear` included, needs no change.
6. **The records:** `RD-177`'s status sentence, once the pull request has its number.

The implementer doesn't edit `.claude/settings.json` ([For the owner](#for-the-owner)).

## Witnesses

`cl.node.test.ts` puts a stub `tmux` on `PATH` that records its arguments and then runs the command after `--`. The present rows keep their assertions on `claude`'s arguments.

| # | Row | Fails when |
| --- | --- | --- |
| W-1 | a resume runs `tmux -L mx -f <checkout>/.devcontainer/tmux.conf new-session` with `-A`, the session name and the session root, in the main slot and in slot `b` | `-A`, `-L`, `-f` or the root is dropped |
| W-2 | `--init` has no `-A` | `-A` is always passed |
| W-3 | each refusal of `cl` leaves the stub uncalled | a check moves after tmux |
| W-4 | without tmux on `PATH`, `cl` exits 78, names the post-create script, and runs no `claude` | it falls back to `claude` |
| W-5 | `cl explainer` resumes `Mx Architect Explainer` as `architect` | the profile is missing |

`clear-session.node.test.ts` uses a stub `tmux` that prints a saved [screen](checks/screens/) and records each `send-keys`, and session files in a scratch `CLAUDE_CONFIG_DIR`. **Every refusal row asserts exit 1 and that nothing was sent.**

| # | Row | Fails when |
| --- | --- | --- |
| W-6 | `empty` and `placeholder`, then `typed-clear`, then a new `sessionId`: the keys are exactly `/clear` and Enter, and the exit is 0 | faint text counts as text, or another key is sent |
| W-7 | `typed-clear` from the start: the only key is Enter | `/clear` is typed twice |
| W-8 | `empty` with `status` `busy`, `waiting`, `shell`, an unknown word, and no `status`: refused | the script trusts the screen alone, or lists the bad states instead of requiring `idle` |
| W-9 | `draft`, `two-line-draft`, `shell-mode`, `permission-prompt`, and `empty` with `pane_in_mode` 1, each with `status` `idle`: refused | the script trusts the session file alone |
| W-10 | after `/clear` is typed, the screen becomes `permission-prompt`, or the `status` becomes `waiting`: exit 2, and no Enter | Enter follows without the second check |
| W-11 | after `/clear` is typed, one inconsistent screen and then `typed-clear`: exit 0 | one bad reading ends the run |
| W-12 | Enter is sent and `sessionId` stays: exit 2 | a sent key counts as a clear |
| W-13 | refused: `Mx Coordinator`, `Mx Architect Explainer`, `RM Dev`, a name that no pane has, a name that two panes have, and `CLAUDE_CODE_AGENT=architect` | a limit of property 5 is dropped |
| W-14 | a pane whose tmux name is `Mx Architect` and whose file says `Mx Architect B` is found as `Mx Architect B` only | the pane is found by its tmux name |

W-10 is the row that protects the owner's permission prompts. Its mutation, Enter without the second check, must be run and reported.

**By hand, in the implementation report and again in the feature proof:** start a throwaway session under the server `mx` with a name of its own that begins with `Mx `, open a real permission prompt in it, run the script, and read that it refused and that the prompt is still open. Then close the prompt, run it again, and read that it cleared. Type into no other session, and end the throwaway with `/exit`. This is the only check of the real Claude Code, and it is the one to repeat when an upgrade makes the script refuse.

`post-create/tmux.sh` is checked by running it where tmux is installed, which does nothing. Its install path runs at the owner's next rebuild.

**Property 10 has no test:** it is text in the coordinator's documents. The feature proof reads that the definition, coordinator-setup.md and agent-workflow.md say the same, and that none of them still has the coordinator read or report its own size. The coordinator moves its present dated note to `.coordinator/resume.md` itself, when it restarts. The implementer doesn't touch `.coordinator/`.

## Second round: proof-1

Added 2026-12-15, after the [feature proof](../reviews/session-clear-1/feature-proof-claude.md) at `65612666e`. `RD-177`'s amendment for `proof-1` has the properties. `proof-2` and `proof-3` need nothing from this plan: their required properties are in the review.

1. **`.devcontainer/tmux.conf`:** `set-environment -g CLAUDE_CODE_DISABLE_AGENT_VIEW 1` and `bind-key -n C-z run-shell true`, each with its reason. The comment that every key reaches Claude Code changes with them.
2. **`.scripts/clear-session.sh`:** the two new conditions of property 5, read at each check, before the typing and before Enter. A file that can't be read is not a file without `parkedJobId`.
3. **[coordinator-setup.md](../../.agents/docs/coordinator-setup.md) §tmux:** what is turned off in a role session and where it still works, Ctrl+Z, and the sign that the switch no longer holds. The server reads its configuration only when it starts, so a change of it needs every `mx` session ended first.

| # | Row | Fails when |
| --- | --- | --- |
| W-15 | `empty` with `status` `idle` and a `parkedJobId`: refused, nothing sent | the field isn't read |
| W-16 | `other-session` and `subagent-view`, each with `status` `idle` and no `parkedJobId`: refused, nothing sent | the name in the rule isn't compared |
| W-17 | after `/clear` is typed, the file gains a `parkedJobId`, or the screen has `/clear` under another session's name: exit 2, and no Enter | either condition is checked only before the typing |
| W-18 | the asked name is `Mx Reviewer`, and the rule ends with `Mx Reviewer B`; and the reverse: refused | the name is compared in part |

The saved screens have the names of the probe's sessions in their rules. The rows that expect a ready session put the asked name there.

**By hand, against the real Claude Code,** added to the check above, with the shipped configuration and throwaway sessions only:

1. In a terminal attached to the throwaway, press the left arrow on an empty input, and then Ctrl+Z. Nothing happens, the session answers a prompt, and the script clears it.
2. Open a finished subagent from `/tasks`. The script refuses and types nothing.
3. Start a throwaway in a server whose configuration lacks the switch, in a `TMUX_TMPDIR` of its own. Press the left arrow, and Esc. The script refuses and types nothing. End that session with `claude stop` and `claude rm`, because `/exit` leaves it running.

The first one is worth repeating after a Claude Code upgrade, because nothing else shows that the switch still holds.

## For the owner

**The permission rule,** which he adds himself. Without it, a coordinator in `auto` mode may ask or be refused, because typing into another session is what that mode looks at closely. Add to `permissions.allow` in `.claude/settings.json`, and it ships with the unit:

```json
"Bash(.scripts/clear-session.sh *)"
```

**Moving the running sessions,** once the implementation is in this checkout. No rebuild is needed, because tmux is installed in the running container since the probe.

1. When a session is idle, type `/exit` in its tab.
2. Run the same `cl` as always in that tab, such as `cl implementer b`. The conversation resumes, now in tmux. Where the resume picker opens, the newest entry is the session, as today.
3. `Mx Architect Explainer` comes back with `cl explainer`.
4. The coordinator moves the same way, and it must restart in any case to read its changed role definition.

The order doesn't matter. A session that hasn't moved is refused with _no pane runs a session with the name_, and is cleared by hand as today.

**After the first start, look at four things in Zed's terminal,** which the probe couldn't read: Shift+Enter makes a new line, the mouse wheel scrolls, notifications arrive, and copying works. Each is one line of `.devcontainer/tmux.conf`.

**Optional:** `tmux` in the image `ghcr.io/ausginer/devimages/node` makes the post-create step a no-op.

## Review

One feature proof by Mx Reviewer C, against `RD-177`'s properties and the witnesses, the by-hand check included. The pull request is the owner's to merge, because it changes `.claude/`, `.devcontainer/`, `.agents/docs/` and `cl.sh`.
