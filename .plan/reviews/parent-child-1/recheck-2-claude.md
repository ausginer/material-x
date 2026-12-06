# #572, a parent tracks its children: second recheck, the hold

**Files read at `ce54e928b`**, the head of `material-x/parent-child-1` and of #572, from `origin`, checked out detached in slot g. Since the [first recheck](recheck-claude.md) at `d7c8a0a6b` there are two commits besides the records of that recheck:

- `3cdc4fce8`, the architect's ruling: `RD-126` properties 3 and 4 as amended, and the plan's [_The hold, ruled 2026-12-06_](../../parent-child-1/parent-child-plan.md#the-hold-ruled-2026-12-06) with row PC-T11;
- `ce54e928b`, the repair, recorded in the [report](../../parent-child-1/parent-child-report.md)'s §"The hold's repair" with [`checks/pc-hold.txt`](../../parent-child-1/checks/pc-hold.txt).

`origin/main` has gained `e6274724c` (#569), which the branch hasn't merged. Written by the reviewer on 2026-12-06. The browsers are Playwright's Chromium, Firefox and WebKit, one engine at a time.

**Governing records:** [`repo:RD-126`](../../decisions/RD-126.md) with properties 3 and 4 as amended on 2026-12-06, and property 9 as amended on the owner's answer to Q3, (a). Also the [plan](../../parent-child-1/parent-child-plan.md), and `CONTRIBUTING.md` Part I, _Parent and child components_.

**Verdict: accepted. `verify` passed on the head.** `recheck-1` and `recheck-2` are repaired. Each of a link's parents holds a child from its join to its release, and a join runs the holding parent's release first. No module maps a child to its parent. Every sequence of up to three operations holds in the three engines, and so does every sequence of four, which this recheck ran as a probe. Each of the plan's three mutations fails PC-T11 in the three engines. One mutation of this review's own survives, and it is equivalent. This recheck has no findings.

## `verify`

Run [47702394886](https://github.com/ausginer/material-x/actions/runs/47702394886) on `ce54e928b` is full, and it **passed**. `static`, `docs`, `measurements`, `chromium`, `firefox` and `webkit` all succeeded:

- `chromium`: 296 files, 10043 passed, 25 skipped;
- `firefox`: 211 files passed and 1 skipped, and 7939 passed, 1 expected fail, 347 skipped;
- `webkit`: 210 files passed and 2 skipped, and 7703 passed, 7 expected fail, 577 skipped.

In each engine, `tests/parent-child-sequences.browser.test.ts` (PC-T11, 4 tests) and `tests/parent-child.browser.test.ts` (23 tests) pass.

## Readings

The transcript is [`checks/recheck-2.txt`](checks/recheck-2.txt).

1. **`recheck-1`, the hold.** `useChildren` (`src/core/utils/useChildren.ts` at `ce54e928b`):
   - a read that joins a child first runs `part.release`, then keeps its own release in that field. The field is in the child's part, which the link's map from an element to its own part reaches;
   - the release removes the child from its parent's children, runs `leave` and then `update`, and clears the field;
   - a read that finds a held element gone clears the field and runs `leave`, and the read's own `update` follows.

   So an element is in a parent's children only while its field holds that parent's release, and only that parent writes to it. This is property 4's rule, and the plan's design. The four links keep only their `join`, `leave` and `update`. Their parts take the field's type, and the navigation item's part is an object that holds only the field.

2. **`recheck-2`, the map.** The module-level `parents` map is gone, and the delta adds no other module-level map. `GroupMember` declares the field itself, so `button/ButtonCore.d.ts` imports nothing from `useChildren`. PC-T10 passes in the `node` project below.
3. **PC-T11** follows the plan's row:
   - each link runs every sequence of one to three of the nine operations, with B put in the document once at most. That is 793 sequences, and 561 for the sortable list, which has no value;
   - each sequence has its own fixture in one document and one task, followed by a frame;
   - the row computes the expected parent from where the sequence put X and from X's `slot`. It compares X with a member of that parent that never moves, or with N's element;
   - it checks the connected groups' ends, then a change of each parent's value, and the select's label.

   B's member is `hidden`, so that X in B is both of B's ends, as the plan's sequence 3 needs. B still has its second member, as the plan asks. With `useChildren.ts` as at `d7c8a0a6b`, PC-T11 fails in all four links in Chromium. That is the witness that the plan asks for. Which sequences fail there is read from the implementer's record.

4. **Unmutated, in Chromium:** material-x's `browser`, `spec` and `node` projects, whole: 119 files, 6758 passed and 13 skipped. The implementer's last full run counted 6757 in 118 of 119 files, before the `GroupMember` fix. This run is the first full one at the head.
5. **Four operations, as a probe** ([`probes/four-operations.browser.test.ts.txt`](probes/four-operations.browser.test.ts.txt), PC-T11 with sequences up to four long). It passes for the four links in Chromium, Firefox and WebKit. In WebKit, the select's test takes 301 s, and was run alone.
6. **Property 9 as amended on Q3 (a)** isn't touched by the delta. The first recheck read its repair (`review-2`).

## Mutations

[Transcript](checks/recheck-2.txt). Each was applied to `useChildren.ts` alone, PC-T11 run, and the file restored.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| H-no-release: a join doesn't run the release that the part holds | 4 of 4 links | 4 of 4 | 4 of 4 |
| H-stale-list: the release leaves the element in its parent's children | 4 of 4 | 4 of 4 | 4 of 4 |
| H-no-update: the release doesn't run `update` | the button groups | the button groups | the button groups |
| H-leave-keeps-release (this review's): a read that finds a held element gone doesn't clear its field | survives | survives | survives |

- **H-no-update** fails in the button groups alone in each engine, as the report says. Every other link's `update` is run again by the former parent's own read, and only the connected group derives a state, its ends, from its children.
- **H-leave-keeps-release is equivalent** for the four links. The release that the field keeps belongs to a parent that already released the element. It runs only when the next parent joins the element, just before that join. It runs a second `leave` (`member.leave()`, `toggleState(…, false)`, `sort(null)`, `watch(null)`), and each of those is idempotent, and the join that follows overwrites it. It also runs that parent's `update` over children that no longer include the element. No consumer sees the difference, and no row can. The clearing keeps property 4's _"the registered release is the only record of the parent that holds a child"_ true of the field itself.

**Read from the implementer's record:** the witnesses by sequence at `d7c8a0a6b`, and the sizes, all under 1% ([`pc-hold.txt`](../../parent-child-1/checks/pc-hold.txt)). The feature proof's and the first recheck's mutations are unaffected, except R1-any-leave, whose `parents` map is gone.

## Scope

**Covered:**

- the delta `3cdc4fce8..ce54e928b`;
- properties 3 and 4 as amended;
- PC-T11 and its witness at `d7c8a0a6b`'s `useChildren`;
- the three planned mutations and one of this review's own, in the three engines;
- the four-operation probe in the three engines;
- the whole material-x suite in Chromium;
- `verify` on the head, which passed.

**Not covered:** the rest of the unit, which the feature proof and the first recheck read and the delta doesn't change, and the sizes, which are read from the record.
