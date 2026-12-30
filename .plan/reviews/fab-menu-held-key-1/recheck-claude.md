# PR #1238, the held key's simpler rule and two more Storybook references: recheck

By the reviewer, on the coordinator's task, 2026-12-29.

**Verdict: accepted. proof-1 and proof-2 are closed, and #1224 r1 and #1237 r1 hold in the three engines.** One new finding of tier C is on the text of `repo:RD-196` (proof-4). It doesn't block the merge, and the architect decides on it.

- **Read at** `98909d171`, the head of `material-x/fab-menu-held-key-1` and of #1238, with `main` merged at `57a768c18`.
- **Contract:** [#1224](https://github.com/ausginer/material-x/issues/1224) r1, [#1237](https://github.com/ausginer/material-x/issues/1237) r1, and properties 4 and 7.2 of [`repo:RD-196`](../../decisions/RD-196.md) with the fifth amendment, at that commit.
- **Scope:** [_What the recheck covers_](../../fab-menu-held-key-1/feature-proof-ruling.md#what-the-recheck-covers). The findings are in the [feature proof](feature-proof-claude.md).
- **Not covered:** Safari itself, a real screen reader, a real keyboard's repeat, and the size in the report, which I didn't measure again. proof-3 is [#1242](https://github.com/ausginer/material-x/issues/1242) and not this unit's.

| Finding | Result |
| --- | --- |
| proof-1, a new press does nothing when the page stops its `keydown` | Closed. Case H now gives one `click` for each new press |
| proof-2, a held key acts after the focus left the FAB and came back | Closed. Case C2 now gives no `click` |
| proof-4, new, tier C | `RD-196` names one limit of the rule, and there is a second |

## Finding

### The rule has a second limit, which the decision doesn't name (proof-4, tier C, on `RD-196`)

- **Finding:** a held <kbd>Enter</kbd> still presses the FAB at each repeat when a listener of the page stops both its `keydown` and its `keypress` before the FAB.
- **Current behavior:** the FAB menu sees no event of the repeat, and the browser's button still acts. Three repeats give three `click`s, on an item that closes the FAB menu, on a removed item and on the FAB itself.
- **Contract:** property 4 says that a repeat does nothing at the FAB, _"wherever the key was first pressed"_. Property 7.2 names _"One limit"_, which is about <kbd>Space</kbd> alone.
- **Why it is a problem:** a reader of the decision takes its list of limits for complete.
- **Evidence:** case X1 in the [probe](probes/recheck.browser.test.ts.txt) and its [output](checks/recheck.txt), the same in the three engines. With `main`'s two hooks the clicks are the same, so the unit makes nothing worse.
- **Why tier C:** the behavior is `main`'s, and I know no page that stops both events. What is wrong is the text. If the architect wants the case covered instead, it is a finding of tier A and outlives this branch.
- **Required property:** the decision names each case that its rule doesn't cover, or the rule covers this one.

## What holds

**#1224 r1, each witness.** Its seven witnesses are rows with real repeats. They pass in the three engines, and each fails where the issue says so:

| Witness | Fails |
| --- | --- |
| An item whose `click` closes the FAB menu | At `c4c202899` |
| A closed FAB | At `c4c202899` |
| An item that is removed, hidden, made `inert`, or removed in a task | With `main`'s hooks, which are the files of `f22b69630` |
| The focus leaves the FAB and comes back | At `c4c202899` |
| The page stops each `keydown` | At `c4c202899`, and without the listener for `keypress` |
| <kbd>Space</kbd> held after a listener's `click()` | When the rule is for <kbd>Enter</kbd> alone, and without the listener for `keydown` |
| A held <kbd>Tab</kbd> | When the rule is for every key |

**The reviewer's cases A to V and the architect's N1 to N9.** All 130 readings are those that part 2 of the [readings](../../fab-menu-held-key-1/checks/repeat-rule.txt) expects. The case that property 7.2 gives up is among them (N4, with the item removed or closing, 3 repeats, and `keydown` stopped): the release presses the FAB once.

**The rest of property 7.2.** The code of `useItemClickFocus.ts` is `main`'s, and only its JSDoc differs. The two changed rows now do what they say:

- _"a repeat of the key"_ sends a real repeat. The rule for the time of the `click` and the rule for a repeat each cancel it, so the row fails only without both. The rows on a second <kbd>Enter</kbd> are the witnesses of the first rule alone.
- _"the release of a held Space"_ sends a real repeat, and fails without the listener for `keyup`.

**More cases of mine,** the same in the three engines except where the table says so:

| Tried | Result |
| --- | --- |
| An item opens a modal dialog, a repeat of the same <kbd>Enter</kbd> closes it, and the focus returns to the FAB | The next five repeats do nothing, and a new press opens. With `main`'s hooks they give five `click`s |
| <kbd>Shift+Enter</kbd> and the numeric pad's <kbd>Enter</kbd>, held on an open FAB | One `click` each |
| <kbd>Ctrl+Enter</kbd>, held on an open FAB | One `click` in Firefox, and none in Chromium and WebKit, where it doesn't press a button on `main` either |
| <kbd>Space</kbd>, held and released on an open FAB | One `click`, at the release |
| <kbd>Space</kbd>, held and released on an item that closes the FAB menu | No `click` at the FAB, which has the focus |
| Repeats of a letter, <kbd>ArrowDown</kbd>, <kbd>PageDown</kbd> and <kbd>Escape</kbd> at the FAB | Not canceled |

**#1237 r1, properties 2 and 3.**

- `extended-fab.mdx` links the overview and the guidelines of `components/extended-fab`, at the addresses that `m3-spec/` gives as official, and nowhere `components/floating-action-button`. I compared its three deltas with that page and with `mx-fab`, and each is a difference: the element is `mx-fab` with `extended`, the page has the transformation on scroll, and the page's smallest size is small.
- The section of `icon-button.mdx` doesn't contain `width`, and has no list of deltas.
- The four files of property 1 haven't changed since `0c0753922`, and no `.mdx` file under `packages/material-x/src/` has the retired address.

## Runs

**Unmutated,** local, one engine at a time, the files of `tests/fab-menu` without the visual one:

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium |  283 |       0 |    0 |
| Firefox  |  279 |       4 |    0 |
| WebKit   |  279 |       4 |    0 |

The four skipped rows are the rows on the accessibility tree, as before.

**`verify`,** [run 52411153091](https://github.com/ausginer/material-x/actions/runs/52411153091), on `98909d171`: its jobs `chromium`, `firefox`, `webkit` and `docs` pass. The other suites that name a FAB are read from it, and so are the visual rows and the Storybook build.

**Mutations repeated in the three engines** ([output](checks/recheck.txt), part 4), with the same failing rows in each. The ten of the implementer's [record](../../fab-menu-held-key-1/checks/repeat-witnesses.txt) give his numbers and his rows. Three are mine, and each is caught: the rule for <kbd>Space</kbd> alone (9 rows), new presses canceled too (6), and no rule for the time of the `click` (6). **None is read from the implementer's record alone.**

**Images:** the pull request has no baselines proposal and expects none.
