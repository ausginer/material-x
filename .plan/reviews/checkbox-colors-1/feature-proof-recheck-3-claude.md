# PR #338, `RF-157`'s pressed outline row on a host that matches `:active` alone: third recheck

**Files were read at:** `33b8bca1b`, the head of `material-x/checkbox-colors-1` and of PR #338. I read it in slot e without changing anything there. I ran everything in a temporary detached worktree of that commit, which I removed afterwards. **Diff reviewed:** `089b28928..33b8bca1b`: `fd3d2acc3` (the ruling) and `33b8bca1b` (the implementation). The diff changes `.plan/00-index.md`, `.plan/checkbox-colors-1/checks/active-witness.txt` and `tests/checkbox/checkbox.spec.browser.test.ts`, and nothing else.

**Governing record:** `RF-157` in [`00-index.md`](../../00-index.md): the architect's note dated 2026-11-29, which rules on the second recheck's [`reviewer-5`](feature-proof-recheck-2-claude.md#reviewer-5--the-pressed-outlines-own-append-is-no-longer-equivalent), and the implementer's note after it.

**Lens:** a recheck of what the remediation changed, which is one row. Every claim comes from my own reading or from a run I made, unless it says it is read from the implementer's record.

- **Runs:** in [`checks/recheck-3/`](checks/recheck-3/), one file per engine.
- **Scripts:** in [`probes/recheck-3/`](probes/recheck-3/). `run.sh` runs the spec file in one engine, and `witness.sh` applies each mutation, runs it and restores the tree.

**Verdict:** the remediation carries out the ruling in Chromium, Firefox and WebKit. `reviewer-5` is resolved. One Tier C finding stays with the implementer: the PR description still gives the old witness (`reviewer-6`). CI's `firefox` and `webkit` jobs pass the affected files at this head. `verify` fails only on the three checkbox images in `chromium`, which #351 records.

## Scope

- **Read:**
  - the ruling, and the implementer's note;
  - the new row, the `press` helper and the `afterEach` that releases the pointer;
  - the implementer's reading, [`active-witness.txt`](../../checkbox-colors-1/checks/active-witness.txt);
  - PR #338's title and description.
- **Ran, one engine at a time:** the spec file unmutated, two mutations and two probes of the row, in each of the three engines.
- **Not reread,** because the remediation doesn't change them: the sheet, the table, the graph, the bridge, the other rows and the images. The diff touches no source file.

## The ruling, property by property

**Each property holds, by reading and by run.**

| The ruling requires | At `33b8bca1b` |
| --- | --- |
| The row presses an unselected checkbox that prevents `mousedown`'s default | `createCheckbox()` with a `mousedown` listener that calls `preventDefault()` |
| It presses with a real pointer and moves the held pointer outside | `press(element)` is `commands.pointerPress` at the centre. `commands.pointerMove` then moves the held pointer to 200 px past the bottom-right corner, in 5 steps |
| Before it reads, it asserts `:active` and neither `:hover` nor `:focus-within` | `expect([':active', ':hover', ':focus-within'].filter(…)).toEqual([':active'])`, before the colour assertion |
| A press that reaches another state fails the row and doesn't pass it | Shown by the two probes below, in each engine |
| It compares with `md.comp.checkbox.unselected.pressed.outline.color` through the bridge | `namedColor(…)`, which is `resolveMaterialTokens`, as for the hovered and focused rows |
| It replaces the current pressed case | The `pressed` entry is removed from `INTERACTIONS`, which keeps `hovered` and `focused` |

The spec file keeps 31 rows: one removed from the table and one added.

## Witness

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 31 pass | 31 pass | 31 pass |
| `no-upressed-outline`: `unselected.pressed`'s outline append removed | **killed:** the pressed row only, `rgb(66, 73, 55)` for `rgb(25, 29, 19)` | **killed:** the same | **killed:** the same |
| `29f5597d6`'s `src/checkbox/styles`, the whole file | **killed:** 8 rows: the three Space rows, the two pointer rows, and the hovered, focused and pressed outline rows | **killed:** the same 8 | **killed:** the same 8 |
| probe: the row without its `mousedown` listener | **fails on the guard:** `[':active', ':focus-within']` | **the same** | **the same** |
| probe: the row without the pointer move | **fails on the guard:** `[':active', ':hover']` | **the same** | **the same** |

- **Both mutations fail the pressed row on the colour that the ruling names,** `on-surface-variant` for `on-surface`, in each engine. Under `29f5597d6`'s styles the colour assertion is reached, because the guard passes there too.
- **The guard discriminates in each engine.** Without the listener, the press focuses the input. Without the move, the host stays hovered. In both cases the row fails before it reads the outline, so a press that reaches the hovered or focused state can't pass it.
- **Repeated in the three engines:** `no-upressed-outline`, which removes the mechanism of the property that the ruling adds; `29f5597d6`'s styles, which the ruling's witness names; and the two probes, because the row depends on pointer, focus and hover, which engines implement differently.
- **Read from the implementer's record** ([`active-witness.txt`](../../checkbox-colors-1/checks/active-witness.txt)), not repeated, because the remediation changes none of their mechanisms: `no-uhover-outline`, `no-ufocus-outline`, `no-outline-appends`, `no-udisabled-outline`, `no-sdisabled-icon`, `sel-hover-no-uhover`, and `aca446b94`'s styles with 12 rows failing. The record runs them in the three engines. Each result agrees with the second recheck's, except `no-upressed-outline`, which the ruling meant to change.
- **No mutation is caught in one engine and missed in another.**

## CI

**`verify` run 46266667926** (`pull_request`, head `33b8bca1b00abcd7fa523916ad64079ba4c415fa`) concludes `failure` ([reading](checks/recheck-3/ci.txt)).

- **`firefox` and `webkit`:** each job passes. `checkbox.spec.browser.test.ts` (31 rows), `checkbox.browser.test.ts` (15), `focus-layer.spec.browser.test.ts` (74) and `ripple.browser.test.ts` (30) pass in each.
- **`chromium`:** 3 rows fail, all in `checkbox.visual.browser.test.ts`: _"should match the disabled state matrix"_, _"should match the hovered checkbox"_ and _"should match the keyboard-focused checkbox"_. These are the three images that the unit names and that #351 records. Every affected file passes, and `visual-contracts.node.test.ts` passes its 7 rows.
- **`verify`** fails because of `chromium`'s result alone. Once #351 merges, `verify` on the head is the gate.

- **Locally, unmutated:** the spec file passes 31 of 31 in Chromium, and also in Firefox and WebKit.
- **The pull request:** GitHub reports it `MERGEABLE` and `BEHIND` `main`.

## Findings

| Id | Tier | Blocks | Owner | Claim |
| --- | --- | --- | --- | --- |
| reviewer-6 | C | no | implementer | The PR description's witness sentence still says _"without all three, the pressed one does too"_, which the ruling replaced. At this head the pressed row fails without its own append alone. |

### reviewer-6 — the PR description gives the replaced witness

- **Observed:** PR #338's description says _"Without its outline append, the hovered or focused outline row fails; without all three, the pressed one does too."_ It also says the unit implements _"the architect's two rulings of 2026-11-27"_.
- **The current record:** the ruling of 2026-11-29 replaces exactly that witness clause with _"the pressed row fails without `unselected.pressed`'s outline append alone"_. The runs above show it in each engine.
- **Why it is a problem:** the description understates what the row proves, and doesn't name the third ruling. Code and record are correct.
- **Tier:** C. No consumer-observable effect, and no instrument depends on it.
- **Required property:** the description's witness and rulings agree with `RF-157`'s record at the head.

`reviewer-5` is resolved: a row now fails in each engine when `unselected.pressed`'s outline append is removed.

## Queue

- **`verify`** passes in Firefox and WebKit at `33b8bca1b`, and fails only on the three images in Chromium. Nothing is accepted before `verify` passes on the head, after #351.
- **#351's baselines** are the owner's.
- **`reviewer-6`** is the implementer's and doesn't block.
