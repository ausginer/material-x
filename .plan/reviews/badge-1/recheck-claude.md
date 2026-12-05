# PR #492 — recheck of `mx-badge`'s feature proof

**Files read at:** `b6602c134`, the head of PR #492 (`material-x/badge-1`), from `origin`, checked out detached in worktree h. The branch is unchanged. The [feature proof](feature-proof-claude.md) read `b967d8bcf`.

**Subject:**

- the feature proof's reviewer-1 to reviewer-4, and the owner's owner-1;
- `0938d0d7a`, the remediation, and its section _Review remediation_ in [the report](../../badge-1/badge-report.md), with `checks/review-witnesses.txt`, `checks/text-centre.txt` and `probes/ink-rows.py`;
- `3ee63c6d9`, PR #493's baselines, recorded on GitHub's runner at `0938d0d7a`;
- `b6602c134`, the architect's note on B5's witness and the ruling on owner-1 in [the plan](../../badge-1/badge-plan.md).

**Verdict: accepted, with one new finding, Tier C, routed to the architect.** The five findings are resolved in the three engines. `verify` passes on the head. The new finding: the ruling on owner-1 says that no layout row can hold the trim, but the slot's box shows it in each engine. Nothing in it blocks the merge.

## `verify`

Run [47329074691](https://github.com/ausginer/material-x/actions/runs/47329074691) on `b6602c134`, a full run, passed: `scope`, `static`, `system-deps` (3), `chromium`, `firefox`, `webkit`, `docs`, `measurements` and `verify`. `records` and `deploy` were skipped. In `chromium`, `badge.visual.browser.test.ts` passed its 2 rows against the new baselines, and the job passed 252 files.

## Readings

1. **The affected files, unmutated, in Chromium:** the nine files of the feature proof's reading 1, 234 of 234 passed. The badge's two files passed 44 of 44 in Firefox, and 42 with B6's 2 skipped in WebKit.
2. **Mutations, repeated in the three engines** ([transcript](checks/recheck-mutations.txt), [`recheck-mutate.py`](recheck-mutate.py)). They are the feature proof's M1 to M13, with M5 reduced to the slot's `display` line, which the head keeps beside its `text-box`, and M14 added: the slot's `text-box` removed.

   | Mutation | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- |
   | M1: the observer removed | 20: B1's 6, 14 large rows of B3 and B7, all five label-text rows among them | the same 20 | the same 20 |
   | M2: `characterData` left out | 2 | the same 2 | the same 2 |
   | M3: the constructor's read removed | 1 | the same 1 | the same 1 |
   | M4: the slot not `aria-hidden` | 1: _should read its label in place of its text_ | the same 1 | the same 1 |
   | M5: the slot's `display: inline` removed | 1: _should give its slot a box_ | the same 1 | the same 1 |
   | M6: the forced-colors outline removed | 2: both B6 rows | the same 2 | skipped, as the row says |
   | M7: `white-space: nowrap` removed | 1 | the same 1 | the same 1 |
   | M8: the small badge's size removed | 1 | the same 1 | the same 1 |
   | M9: a position and an offset on `:host` | 2 | the same 2 | the same 2 |
   | M10: `padding-inline: 4px` removed | 2: the padding row and the width row | the same 2 | the same 2 |
   | M11: `--md-badge-color` left out of the small fill | 1 | the same 1 | the same 1 |
   | M12: the label's text not written | 2 | the same 2 | the same 2 |
   | M13: the large badge's `font-family` removed | 1: _should set its text in the tokenized fontFamily_ | the same 1 | the same 1 |
   | M14: the slot's `text-box` removed | **none** | **none** | **none** |

   For each mutation, the failing rows have the same names in the three engines. The remediation's Chromium record (`checks/review-witnesses.txt`) gives the same counts for M1, M5, M10 and M13. M14 is held by V1 and V2 in CI's Chromium only: recheck-1.

3. **B5 in each engine's own accessibility tree,** with the feature proof's probe on the head's built badge ([reading](checks/recheck-readings.txt)). Every engine gives B5's seven names, as at `b967d8bcf`. The slot computes to `block` in each. With `display: contents` on the slot, WebKit again reads `Inbox 3 3 unread` for the three links with both text and `label`, and Chromium and Firefox don't.
4. **The new baselines,** read with `probes/ink-rows.py` and the same decoder for V2 ([reading](checks/recheck-readings.txt)). The box is rows 8 to 23.
   - **V1:** the digits' ink of `3` and of `999+` is rows 12 to 19: 4 rows above and 4 below. In `c5b8ae164`'s image it was rows 11 to 18: 3 above and 5 below, as the owner saw.
   - **V2:** the text is rows 12 to 19 in the outlined badges too, where it was rows 11 to 18.
   - The images otherwise match V1 and V2: a dot, a round `3` and a pill `999+`, filled on `surface`, and outlined in forced colors.
5. **The slot's box with and without the trim** ([probe](slot-trim.ts), [reading](checks/recheck-readings.txt)). `CSS.supports('text-box', 'trim-both cap alphabetic')` is true in the three engines.

   | Engine   | Trimmed: slot's gap above, below, its height | Untrimmed |
   | -------- | -------------------------------------------- | --------- |
   | Chromium | 4.391, 4.406, 7.203                          | 0, 0, 16  |
   | Firefox  | 4, 4, 8                                      | 0, 0, 16  |
   | WebKit   | 4, 4, 8                                      | 0, 0, 16  |

   The probe's page loads no web font, so Chromium's figures differ from the remediation's 4.08 and 4.09, which the test page's Roboto gives.

## The findings

- **reviewer-1 — resolved.** The width row allows `1/60` px, Firefox's layout unit and the coarsest of the three engines. WebKit's `0.0122` difference is within it, and the 8 px of padding is far outside. The spec file passes unmutated in WebKit, locally and in CI's `webkit` job. M10 fails the width row in the three engines.
- **reviewer-2 — resolved, as the architect ruled.** The row _should give its slot a box_ fails under M5 in the three engines, and passes at the head, where the slot computes to `block` as a flex item. It holds the mechanism that WebKit's tree needs (reading 3), not WebKit's tree. The architect's note corrects the plan's witness cell, and says that the gate reads no engine's own tree. `not.toBe('contents')` is the right expectation: the property is that the slot has a box, and `inline` would never be read on a flex item.
- **reviewer-3 — resolved.** The five label-text rows render the badge in a `400 20px / 30px serif` container with `letter-spacing: 2px`. Each value differs from its token: Roboto, 500, 11px, 16px and 0.5px. M13 fails the family row, and M1 fails all five, in the three engines.
- **reviewer-4 — resolved.** `package.json` has the `./badge/badge.js` entry before `./button/button.js`. `build-prepare build-lib` at the head leaves `package.json` unchanged.
- **owner-1 — resolved.** The digits are centred in both new baselines (reading 4). The slot's trimmed box is centred within a pixel in the three engines (reading 5). The height, the padding, the width and the one line are unchanged, and every B2, B3 and B7 row passes in the three engines. `text-box` is Baseline newly available since Firefox 154, after Chrome 133 and Safari 18.2. web.dev's [August 2026 roundup](https://web.dev/blog/web-platform-08-2026) says so, as the ruling does.

## New finding

### recheck-1 — Tier C: the ruling says no layout row can hold the trim, and the slot's box holds it in each engine

- **Finding:** the ruling on owner-1 says _"No layout row can hold it, as the report says."_ The report's reason: _"the untrimmed slot fills the line box and is centred too."_ Reading 5 shows that the trimmed slot doesn't fill the line box. It is 7.2 px to 8 px tall, 4 px to 4.4 px from each edge, in each engine. Untrimmed, it is 16 px tall with no gap. A layout row on the slot's box tells the two states apart in each engine.
- **Current behaviour:** M14, the slot's `text-box` removed, passes every browser and spec row in the three engines. Only V1 and V2 fail it, and the visual project runs in CI's Chromium only. In Firefox and WebKit nothing holds the trim.
- **Why it is a problem:** the ruling rests on a premise that the readings contradict. The rule this recheck follows reads a mutation that a row catches in one engine and not in another as a finding, unless the row or the contract says why. Here the contract says why, but its reason doesn't hold. The consequence is small. Removing the declaration fails V1 in Chromium. An engine that stopped applying it would pass the gate. The centring isn't a property of RD-98 or of the plan, as the ruling says.
- **Evidence:** reading 2, M14; reading 5.
- **Required property:** none from RD-98. The record's reason for holding the trim with V1 and V2 alone matches what the engines do. Whether a row holds the trimmed slot's box is the architect's to decide.

## Scope

**Covered:**

- the remediation's source and rows, the report's section, the architect's note and ruling;
- the affected files in Chromium, and the badge's two files under M1 to M14 in the three engines;
- B5 in the three engines' own trees at the head;
- the new baselines, row by row, against the earlier ones;
- the slot's box with and without the trim in the three engines;
- `verify`'s run on the head.

**Not covered:**

- the merge of `origin/main` at `0cb993339`, apart from the files that the badge's rows test;
- the size readings;
- ink positions in Firefox and WebKit: there are no baselines for those engines, and the probe reads boxes, not pixels.

**Left behind:** the build outputs in worktree h, which git ignores. The untracked copy of #498's record was removed from h, after this recheck compared it with the copy committed on `repo/scripts-typecheck-1`.
