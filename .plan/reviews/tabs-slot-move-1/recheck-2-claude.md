# PR #1326, the repair of the recheck's findings (#1281): second recheck

**Files were read at:** `d8a903945`, the head of `material-x/tabs-slot-move-1` and of #1326. The scope is that commit, the only one after `f59dbdfe9`. The [first recheck](recheck-claude.md) read the branch before it, at `666d82700`. Mutations ran in the slot, and each was reverted.

**Governing records:** [#1281](https://github.com/ausginer/material-x/issues/1281) revision 3, with `repo:RD-160` property 8 and its rulings, and `repo:RD-270` property 1. `recheck-1` and `recheck-2` of the first recheck say what this repair owes. The [report](../../tabs-slot-move-1/tabs-slot-move-report.md) was read as a claim.

**Verdict: both findings are repaired, and there is no new one.** The rows pass in Chromium, Firefox and WebKit.

**`verify` passes on this head,** with the tests in Chromium ([run 52857746283](https://github.com/ausginer/material-x/actions/runs/52857746283)). Its Firefox and WebKit jobs are skipped, so I ran those engines locally.

No baselines proposal exists, and the repair changes nothing that is drawn.

**The behavior's proof at `666d82700` holds for this head.** Between the two commits, the only change under `packages/material-x/src` is the JSDoc of `CHILD_CONNECTED`, and nothing changes under `packages/core/src`. So the first recheck's probes and its related files didn't run again.

## The two findings

| Finding | State |
| --- | --- |
| `recheck-1`, tier B: no row moves a tab out of a named slot | Repaired. Two rows for each element move a tab from the second bar's named slot to the first bar's slot without a name. One changes the `slot` before the selection, and the other after it |
| `recheck-2`, tier C: the JSDoc of `CHILD_CONNECTED` says that more children announce a new slot than do | Repaired. It says that only a tab does, and the code agrees: the event is dispatched at a connection and in `TabCore.ts`, and nowhere else. It still tells the author of another child when to dispatch the event |

The required property of `recheck-1` has two halves, and a row fails for each: when the tab doesn't join its new bar before the selection, and when its motion goes on. The bar's other slot has no row in this direction. The mutation of the condition fails without one.

## The rows

The tabs' three behavior files, unmutated ([readings](checks/recheck-2.txt)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |    221 |                              0 |      0 |
| Firefox  |    214 |                              7 |      0 |
| WebKit   |    205 |                             16 |      0 |

The report gives the same numbers.

## Mutations

Failing rows of the same files. **These were repeated in the three engines,** because the new rows bear on them. In brackets is how many of the four new rows are among them:

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The tab does nothing when it goes to the slot without a name, which is `recheck-1` | 4 (4) | 4 (4) | 2 (2) |
| The tab does nothing when it leaves the slot without a name | 8 (0) | 8 (0) | 4 (0) |
| The tab doesn't announce that its `slot` moved it | 6 (2) | 6 (2) | 6 (2) |
| The tab's motion goes on when its `slot` moves it | 6 (2) | 6 (2) | 0 |

**WebKit's lower numbers are no finding.** It ends the motion by itself at any change of the attribute, as #1281 says and as probe 2 of the feature proof shows. So the row that selects first can't fail there, and the reason that the implementer gives is right.

**Read from the implementer's Chromium record:** the sources of `eee5b7d84` and of `47747f650`, a `slot` that leaves the tab in its slot, a bar that reacts to a tab that its slot no longer has, and a bar that doesn't find the tabs of a forwarded slot. The first recheck repeated the last three in the three engines.

The script is the first recheck's [`recheck-run.mjs`](probes/recheck-run.mjs), with its loop limited to these four mutations.

## The JSDoc and the `comments` agent

**No condition is lost.** From the text at `f59dbdfe9` I listed these, and found each at the head: the event isn't public, it is dispatched at each connection, a child whose parent acts on its report dispatches it too, on its host, when its `slot` puts it in another slot, and what happens without it. The new text also says that this is for a report before the `slotchange`.

**The agent has no findings.** It read `useConnectionAnnouncement.ts`, `useChildContext.ts`, `useChildren.ts` and `TabsCore.ts` whole, and parts of `TabCore.ts`, `ChipCore.ts`, `option.ts` and `useGroupMember.ts`. It read the test file in the diff, which adds no comment. This branch has no recipe `jsdoc-growth`, so the agent ran the script from another worktree. Its growth report, from `f59dbdfe9` to `d8a903945`:

```text
packages/material-x/src/core/utils/useConnectionAnnouncement.ts | CHILD_CONNECTED | 82 -> 93 words (+11) | no growth on main before it
```

## Not read

What the first recheck names as not read: #1327 and #1328, the other components that act on a report of their child, Safari itself, painted pixels, and the built files' size.
