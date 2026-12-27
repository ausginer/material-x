# Unit 8 of the owner's review, the observers of the light DOM: recheck

**Files read at `a2cde205f`,** the local head of `core/roving-children-1` (#1110), in slot d. Its source is that of `fff6648d7`, the pushed head. The diff that I rechecked is `582f5c547..a2cde205f`. Written by the reviewer on 2026-12-25, on the coordinator's task. It follows the [feature proof](feature-proof-unit-8-claude.md).

**Verdict: accepted at `fff6648d7`, on the condition that `verify` passes there.** All five findings are repaired, and there is no new one. `verify` was still running when I wrote this, so the unmutated pass in Firefox and WebKit waits for it.

## The five findings

| Finding | State | Reading |
| --- | --- | --- |
| `reviewer-1`: focus in an own item's slotted content | **Repaired** | The item gets the tab stop when focus enters its content, from outside, from another item and from the item itself. Shift+Tab from the item leaves the host. The same in the three engines |
| `reviewer-2`: the open shadow root | **Repaired** | The documentation of `host` says that the root must be open and exist at the call, and why |
| `reviewer-3`: two parts without a row | **Repaired** | `x7` now fails two rows and `x11` one, in each engine |
| `reviewer-4`: two comments | **Repaired** | Both name every report |
| `reviewer-5`: the plan's list | **Repaired** | The nine places are the nine in the source, and the reason for the tooltip's agrees with `RD-207` property 5. The plan's two differences from `main` are those that I found, and their reasons are right |

**The repair also covers a case that I hadn't named:** an outer component whose shadow tree holds the host and its items, and whose items show the page's elements through a slot. There the items are the host's children, so a component of material-x can be such a host.

## Between `focusout` and `focusin`

**Yes, code can see that state, and I found nothing that it breaks.** The [readings](checks/unit-8-recheck-readings.txt), section 3, have each step.

**When it occurs.** Only when focus goes into content that an item's slot shows. The tab stop then goes to the item that has it while focus is outside, and the `focusin` corrects it. Between two plain items, nothing changed.

**What sees it:**

- a `focusout` listener on the host or above it, and a `focus` listener on the element that gets focus;
- `applyTabStop`, which runs for both choices. Its documentation says that it runs at each choice;
- a `MutationObserver` of the items' `tabindex`. After a script's `focus()` it runs once, with the end state. After a click it also runs in between.

**Why it isn't a finding:**

- **A `focus` listener sees the same when focus comes from outside the host,** also for plain items: the tab stop is always chosen at `focusin`, which comes after `focus`.
- **It ends within the same change of focus.** No frame and no key comes in between, and the browser has already chosen the element that gets focus.
- **It leaves nothing behind.** The first choice doesn't change which item the controller remembers. When the content's `focus` listener moves focus on, or drops it, the end state is right (section 4).
- **It isn't new.** At `582f5c547` the same choice was made, and nothing corrected it.

**One limit.** When a page's listener stops the content's `focusin` before it reaches the host, the first choice stays. For a plain item the tab stop is wrong in that case too: it stays on the former item.

## What ran

- **Chromium, unmutated:** core's controller and utilities, 325 rows, and seven groups of material-x's tests, 1647 rows. All passed.
- **Mutations repeated in the three engines:** the implementer's four, `c1`, `c3`, `x7` and `x11`, and mine, `c2` and `c4`. Each fails the same rows in each engine. No mutation is read from his record alone.
- **My [probe](probes/unit-8-focus-between.browser.test.ts.txt),** in the three engines.
- **Sizes:** the nine rows that his record changes agree with a new build. I didn't measure `main`.
- **`verify` on `fff6648d7`,** run [51823249407](https://github.com/ausginer/material-x/actions/runs/51823249407): running. `static`, `windows` and `docs` have passed. I read neither browser job nor the visual rows.
- **Baselines:** the branch has no proposal, and the repair changes no style, so there was nothing to inspect.
- **Not run:** the comparison with `main` by random sequences, and the mutations of the parts that the repair doesn't change.
