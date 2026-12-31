# Closure of #956: the architect's acceptance

**Accepted 2026-12-30 by Mx Architect, on the coordinator's task,** for #1205 on `material-x/scroll-field-1`, at `90fd0395f`. The contract is [`repo:RD-225`](../decisions/RD-225.md) with its amendments up to the one of 2026-12-30, [`repo:RD-262`](../decisions/RD-262.md), [`repo:RD-264`](../decisions/RD-264.md) and the [plan](scroll-field-plan.md), all read at `90fd0395f`. The commit that adds this record also adds the owner's acceptance to one known limit of `RD-225` and a line to the plan, and changes nothing that they require.

**Who accepts.** By the coordinator's account, Architects E, C and B wrote the contract and answered the unit's reviews. This architect wrote none of `RD-225`, `RD-262`, `RD-264`, the plan or the answers.

**Verdict: #1205 is accepted for the closure of #956 at `90fd0395f`.** #956 is a work item with no `tier:` label, so no acceptance comment is owed on it ([`findings.md`](../../.agents/docs/findings.md#closing) applies to findings). `Closes #956` in the pull request's description closes it ([`work-queue.md`](../../.agents/docs/work-queue.md#closing)).

## The owner's acceptance

**The owner accepted the unit on 2026-12-30,** relayed by the coordinator, after the [last recheck](../reviews/scroll-field-1/recheck-3-claude.md) had found nothing that holds it, as [_When the rechecks end_](scroll-field-plan.md#when-the-rechecks-end) asks. He accepted it with the pause in a long series of notches of a wheel as a known limit. That is the known limit of `RD-225` on notches that come during the field's own way: the field stands still for 200ms and then goes on forward, which the pull request's description gives as a rare stop of about 250ms. The known limit now says that he accepted it. He merged the images of #1206 into the branch the same day, as `90fd0395f`.

## What the acceptance rests on

- **The [last recheck](../reviews/scroll-field-1/recheck-3-claude.md) of `a0fdd9d38`: nothing holds the unit.** Its two findings are #1291 and #1292, and the [answers](scroll-field-plan.md#the-last-rechecks-findings) of `a38cc4210` keep them out of this unit.
- **The commits after `a0fdd9d38`.** `66ab0cd80` and `a38cc4210` change only files in `.plan/`. `90fd0395f` adds the 8 images, and each is the same file as at `55eede46c`, the head of #1206 that the feature proof approved: `git diff 55eede46c 90fd0395f` on them is empty. The last recheck found the same bytes in the images that `verify` drew at `a0fdd9d38`.
- **`verify` passes on `90fd0395f`,** in [run 52794448428](https://github.com/ausginer/material-x/actions/runs/52794448428), with the 8 visual rows. Its browser is Chromium: `firefox`, `webkit`, `site-firefox` and `site-webkit` are skipped. Firefox and WebKit rest on the reviewers' own runs, the last of them at `a0fdd9d38`, and only records and the images changed after it.
- **The status sentences.** Each amendment of `RD-225` says _Implemented by #1205_. The one of 2026-12-30 says it for a finger that goes on without a rest, and unimplemented, as #1291, for one that rests. `RD-262` and `RD-264` say _Implemented by #1205_.
- **#956 has no comment of the owner's.** Its one comment is the coordinator's slot.
- **`main` at `cef71505a` merges into `90fd0395f` without a conflict,** read with `git merge-tree`. Nothing was run on the result.

## The unit's findings

| Finding | Tier | Closed, by the review that read it |
| --- | --- | --- |
| `proof-1` to `proof-3` | A | The [recheck](../reviews/scroll-field-1/recheck-claude.md) |
| `proof-4` | B | The same |
| `recheck-1` to `recheck-3` | A | The [second recheck](../reviews/scroll-field-1/recheck-2-claude.md) |
| `recheck-4` | B | The same |
| `recheck-2-1` | A | The [last recheck](../reviews/scroll-field-1/recheck-3-claude.md), after the owner's (c) |
| `recheck-2-2` | A | Not repaired: a known limit of `RD-225` by the [answers](scroll-field-plan.md#the-other-findings) |
| `recheck-2-3` | A | Not this unit's: #1271 |
| `recheck-2-4` | A | Not this unit's: #1272 |
| `recheck-2-5` | B | The answers corrected the three texts, and the last recheck read the contract with them |
| The row of the fling, from the implementer's [note](scroll-field-plan.md#after-the-last-repair) | B | Not this unit's: #1277 |
| `recheck-3-1` | A | Not this unit's: #1291 |
| `recheck-3-2` | B | Not this unit's: #1292 |

#1271, #1272, #1277, #1291 and #1292 are open, and the pull request doesn't close them. Until each is repaired, its row's failure is that finding and not a defect of the unit that meets it, as the plan says.

**Not covered,** as the reviews say: a real phone, a trackpad, Safari itself, a screen reader, a finger in WebKit, and Firefox's page zoom.

## After #1270

#1270 moves the site's pages under `/material-x/` (`repo:RD-276`) and merges first. The branch then takes `main`. **One file of code changes, `packages/site/tests/rows/components.node.test.ts`,** read against #1270's head `dfa2b035c`:

- **Git can't merge it.** #1270 changes CG1's list of paths, where this branch added Scroll fields. The resolution keeps both: each path under `material-x/`, and Scroll fields' among them.
- **This branch's own lines take the new addresses,** in the way #1270 writes the lines around them:
  - _#956: a component page that the Components page leaves out_: the tile's `href`, and the `previous` and `next` links, go under `${BASE}material-x/components/`. The Storybook link stays `${BASE}storybook/…`, which is right with #1270's `BASE` of `/`.
  - CS1's row for Scroll fields: its link goes under `${BASE}material-x/components/`, and All buttons' page is read at `material-x/spec/components/all-buttons`.
  - CG1's list of the pages whose fields it reads: `components/` and Scroll fields' page go under `material-x/`.

**No other file of the branch has a site address.** The other files of `packages/site/` that it changes name the spec copy's addresses, such as `components/scroll-fields`, which don't move. Its `README.md`, `scroll-field.mdx` and stories link no page of the site. Git merges `components-entry.ts`, `roadmap.node.test.ts` and `spec-page.node.test.ts` by itself.

**`RD-262` names the section `/spec/`,** in properties 1 and 4, and `RD-276` moves it to `/material-x/spec/`. The commit of the rows changes those two words to `/material-x/spec/` and nothing else in the decision. It is a re-pointed address, so it is made in place and mints no decision ([`documentation.md` §6](../../.agents/docs/documentation.md#a-decision-is-atomic)).

**The merge conflicts, so the acceptance doesn't carry over by itself** ([`coordinator.md`](../../.agents/docs/coordinator.md#arm-a-pull-request)). A recheck reads the resolution, the addresses and the line of `RD-262`, and `verify` passes on the new head. When that diff outside `.plan/` is the merge of `main` and this list alone, the closure needs no new acceptance.

## After #1268

#1268 is on `main` as `62552e821`, and the merge queue refused the branch for it. The architect merged `main` on 2026-12-30.

- **One conflict, in `RD-125`.** Both units named an eighth exception in property 2. `mx-menu`'s was on `main` first and stays the eighth, unchanged. The scroll field's is now the ninth, in the amendment's line, in property 2 and in the [report](production.md). Its text is unchanged but for the number and the amendment's status. The reviews keep the number that they read.
- **The two exceptions don't contradict each other, and each is what its code does.** `useFocusReturn.ts` reads the document's focused element, down through the open shadow roots, when the menu opens. `useDecimalSeparator.ts` reads the nearest `lang` when the field connects and when its own `lang` changes. Neither component uses the other's exception.
- **Git merged `traits-baseline.json` without a conflict, and the result was wrong.** #1268 adds the trait `KeepOpen` to the list that every element is tested against, and `mx-scroll-field`'s entry had no line for it. The row failed on that line alone. The file was written again with `-u`, which added `"KeepOpen": false` to that entry and changed nothing else. `traits-baseline.browser.test.ts` keeps both units' traits.
- **No source file and no other test changes.** No other file is changed by both sides.

**What ran on the merged tree,** in Chromium: 29 files of material-x, with 2,014 rows passed and 6 skipped. They are the scroll field's, the menus', the text fields' and the tooltips' behavior rows, and the suites that list elements. The 24 rows of `useImplicitSubmission`, the 80 rows of `css-properties` and `manifest-exports` in Node, and material-x's typecheck pass too. Firefox, WebKit, the visual rows and the site's rows weren't run. `verify` runs the visual rows and the site's in Chromium on the pull request, and everything in the three engines in the merge queue.

**The merge conflicted, so the acceptance doesn't carry over by itself** ([`coordinator.md`](../../.agents/docs/coordinator.md#arm-a-pull-request)). A recheck reads `RD-125` and the line of the snapshot, and `verify` passes on the new head.

**The [recheck](../reviews/scroll-field-1/recheck-5-claude.md) accepts the merge at `d35ee386f`,** once `verify` passes there. Its `reviewer-1` (tier C) is right: `RD-125`'s sixth exception and `RD-251` property 6 left out the read of `hidden` that `RD-264` property 2 decides. The architect corrected both, and `RD-264`'s sentence on what it changes. No code changes and no decision is minted, so the acceptance stands and no further recheck is owed.

## Owed after the merge

- **The links** of #1271, #1272, #1277, #1291 and #1292 to files on `material-x/scroll-field-1`. The architect amends those of each finding that is still open to `main` ([`findings.md`](../../.agents/docs/findings.md#links)). A link breaks if the branch is deleted first.

## For the coordinator

Three sentences of the pull request's description no longer hold:

- _"`verify` fails on the 8 missing reference images until #1206 is merged."_ #1206 is merged, and `verify` passes on `90fd0395f`.
- The last recheck is listed under _Open_. It is done, and nothing holds the unit.
- _"#1271, #1272 and #1277 are findings of their own"_ leaves out #1291 and #1292.
