# Unit 4 of the owner's review, `ChildContext`: recheck of `reviewer-1` and `reviewer-2`

**Files read at `b34a2d2de`,** the head of `material-x/child-context-1`, in slot k. The delta is `54203f358..b34a2d2de`: rows, `spec-consistency.md` and the implementer's record. It changes no source. Written by the reviewer on 2026-12-22, on the coordinator's task. The first pass is the [feature proof](feature-proof-unit-4-claude.md) at `b8c4c936d`.

**Verdict: accepted at `b34a2d2de` on what ran locally.** Both findings are resolved, and there is no new one. The branch still has no pull request and no CI run, so nothing may merge before `verify` passes on the pull request's head. What CI has to show is as the [first pass](feature-proof-unit-4-claude.md#what-ci-still-has-to-show) lists it, less `button-group.browser.test.ts`, whose new rows I ran in the three engines.

## `reviewer-1`, the squeeze's rows: resolved

- **Each side has its row.** The squeeze from the member before, kept after the membership (`x5`, his `m16`), fails _the one after it leaves the group_. The squeeze from the member after (`m17`) fails _the one before it leaves the group_. Each fails that row alone, in the three engines.
- **The join has its row.** On the source of `0031746d6`, where the group doesn't ask its members, _should be narrowed when it joins the group while it is pressed_ is the one row that fails, in the three engines.
- **`m18` isn't my `x6`,** though the implementer's readings call it that. `m18` changes the group, and I read it from his record. My `x6` changes the button, so that it doesn't record a press that starts while no parent holds it. **`x6` still passes all 45 rows, in the three engines,** because the new row's press starts in the group. I don't ask for more: a button that recorded its press by whether it is held would break `RD-204` property 5, and the required property, that a press from before the join is told, has its row.

## `reviewer-2`, the consistency document: resolved

Line 29 names the link, `groupContext`, which is the token in `useGroupMember.ts`.

## The second case of a pressed button that joins

**I agree with it, and my first pass was incomplete.** It named the group defined during the press as the one way that I found. A held button whose `slot` attribute takes it out of the group and back is a second one. It never disconnects, so its press goes on. Its neighbours come to rest while it is out. After its return they stay at rest at `0031746d6`, and they narrow at `b34a2d2de`, in the three engines. That is what `RD-204` property 8 asks. The note for the architect, on the plan's list of what a user sees, now covers both cases.

## What ran

- **`button-group.browser.test.ts`,** the one test file that changed: 45 rows pass in Chromium, Firefox and WebKit, one engine at a time.
- **Mutations in the three engines:** `x5`, `m17` and `x6`, and the source of `0031746d6` under the new rows. **From the implementer's record:** `m18`.
- `just lint` and `just fmt-check` on the changed files and material-x's `just typecheck` pass.
- **Nothing else ran again,** because the source is that of the first pass.
