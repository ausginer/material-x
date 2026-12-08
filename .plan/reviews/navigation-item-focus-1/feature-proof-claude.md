# `mx-navigation-item` forwards `focus()` to its anchor (#626, #622 r0): feature proof

**Files were read at:** `b0a60a240`, the head of `material-x/navigation-item-focus-1`, detached in slot `e`, clean, after core and the other packages were built. **Diff reviewed:** `614c22266..b0a60a240`, one commit.

- `src/navigation/navigation-item.ts` composes `FocusForwarding` and calls `useFocusForwarding(this, anchor)`.
- The item's focus row in `tests/navigation/navigation-item.browser.test.ts`.
- `mx-navigation-item` among the hosts in `tests/core/traits/focus-forwarding.browser.test.ts`.
- `tests/__snapshots__/traits-baseline.json`.
- The implementer's [report](../../navigation-item-focus-1/report.md).

**Governing records:** #622 at r0, `tier:A`, read with `node .scripts/finding.ts 622 r0`, with decisions at `d93d4b8b1`. `repo:RF-33` defines the trait and its cause.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). It asks whether each required property holds, and whether its witness fails when the mechanism breaks. Nothing is repaired. The evidence is in [`checks/`](checks/) and [`probes/run.sh`](probes/run.sh).

**Verdict: accepted at `b0a60a240`.**

- **Property 1 holds in the three engines.** Each witness fails when the mechanism breaks, and the one engine-specific result is the cause that #622 names.
- **Property 2 has nothing to remove on this branch.** The row it names isn't on `main`.
- **`verify` run 47895023626 passes on the head,** and the branch merges `main` with no conflict.
- **No findings.**

## Scope

**Covered.**

- #622's two required properties against the diff.
- **The three test files in Chromium, Firefox and WebKit,** one engine at a time, at the head and under three source mutations ([transcript](checks/runs.txt)).
- **The merge with `main` at `ac309bf46`.** `git merge-tree` reports no conflict. On the merged tree in Chromium, `tests/navigation`, the trait's file and the traits baseline pass, `Tests 84 passed (84)`.
- **#622's claim that the item was the only host without the trait.** It holds at the head. Of the roots that set `delegatesFocus: true`, the text field, the list's interactive item and the slider don't forward focus. None of their hosts is `display: contents`.
- `verify` on the head ([CI](checks/ci.txt)).

**Not covered.** Safari. The item's `autofocus` in Firefox, which `RF-33` names as a gap that no forward covers, and which the report names too.

## The required properties

### 1. `focus()` on the host focuses its anchor in the three engines

- **The mechanism.** The trait's `focus()` calls `focus(options)` on the control that `useFocusForwarding` registered, and the item registers `anchor`. The shadow root still sets `delegatesFocus: true`, so `Tab` and a click are as before.
- **The witness.** _"should focus its anchor on the host’s focus(), in a rail and in a bar"_ first checks that `document.activeElement` is `body`. It then calls `focus()` on the second item of a rail and of a bar, and reads `document.activeElement === item` and `shadowRoot.activeElement === anchorOf(item)` for each. This is what the property states.
- **Unmutated, at the head:** 41 of 41 pass in each engine locally, and the same files pass in each of CI's three engine jobs.

**Mutations repeated in the three engines.** Each run covers `navigation-item.browser`, `focus-forwarding.browser` and `traits-baseline.browser`, 41 rows.

| Mutation of `navigation-item.ts` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: no control registered (the `useFocusForwarding` call removed) | 2 fail: the item's focus row and the trait's _".host … on focus()"_, `TypeError` | the same 2 | the same 2 |
| m2: `FocusForwarding` not composed (the call stays) | 2 fail: the trait's _"resolve focus … to the trait method"_ and the traits baseline | **4 fail:** those 2, the item's focus row (`rail: { active: false, … }`) and the trait's _".host … on focus()"_ | the same 2 as Chromium |
| m3: the `.indicator` registered, not the anchor | 2 fail: the item's focus row (`active: false`) and the trait's _".host … on focus()"_ | the same 2 | the same 2 |

- **m2 is the state before the repair, with the call left in.** The behaviour rows fail only in Firefox because Chromium and WebKit delegate focus from a `display: contents` host natively. That difference is `RF-33`'s cause, and #622's _What happens_ records it, so it isn't a finding. Under m2, the shape rows fail in all three engines.
- **The implementer's record** says that the focus row failed in Firefox before the repair and passed in Chromium and WebKit. m2's results agree with it.

### 2. The site's snapshot row expects no Firefox failure once property 1 holds

- **`packages/site/tests/rows/snapshot.node.test.ts` exists neither on this branch nor on `main` at `ac309bf46`.** It comes with #612 (`material-x/prerender-links-1`, open), which carries the row with a Firefox failure expectation that names #622.
- **The report states the order.** Whichever of #612 and #626 lands second removes that expectation: #612 before it merges, or this branch on a merge of `main`. There is nothing on this branch to remove now.
- **Whoever merges second carries this.** If #612 lands second, its proof or recheck has to confirm that the expectation is gone.

## Findings

None.
