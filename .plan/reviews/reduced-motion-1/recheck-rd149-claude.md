# #646, reduced motion through the build's multiplier: recheck of `repo:RD-149` and the merge of `main`

**Files read at `afce1b57b`**, the head of `material-x/reduced-motion-1` and of #646, from `origin`, detached in slot c because slot h holds the branch. The diff reviewed is `e772be5bc..afce1b57b`: `9f052023a` (`RD-149`), `5f90ab761` (its implementation), the records `ab000d510` and `601115c68`, the merge `930e29b12` of `origin/main` at `b37b76aa1`, and the records `afce1b57b`. The last accepted state is `e772be5bc`, in the [recheck](recheck-claude.md).

Written by the reviewer on 2026-12-09.

**Governing records:** #183 r2, decisions at `afce1b57b`: [`repo:RD-148`](../../decisions/RD-148.md), and [`repo:RD-149`](../../decisions/RD-149.md) properties 1 to 3 with their witnesses in #183 r2's _Required property_. The implementer's account is [_`repo:RD-149`_ and _Merge of `main`_](../../reduced-motion-1/reduced-motion-report.md#repord-149-the-hosts-declaration-outside-any-condition) in the report, with `checks/rd149-*.txt`, `checks/merge-b37b76aa1.txt` and `checks/size-merge-b37b76aa1.txt`.

**Verdict: not accepted at `afce1b57b`,** for one new tier B finding, [`reviewer-6`](#reviewer-6-the-sweep-is-intermittent-in-webkit-tier-b). The sweep file, which #646 adds, fails intermittently in WebKit. It does so with the host sheet as at `e772be5bc` too, so `RD-149` didn't introduce it.

- **`RD-149` holds.** Each witness that #183 r2 names for it holds, and each mutation of its mechanism fails it in Chromium, Firefox and WebKit ([below](#repord-149)).
- **The merge keeps both sides.** In the one conflict, `select-motion.browser.test.ts`, the resolution keeps #643's row order, its second #401 row and its `settled` helper. It also keeps `RD-148` property 7's expectations. Without #401's repair, all four rows fail in WebKit.
- **`verify` run 48190080457 passed on the head** ([CI](checks/rd149-recheck-ci.txt)).
- **`RD-149`'s status** adds _"**Implemented** by #646"_ after its sentence, which stays as written ([documentation.md §6](../../../.agents/docs/documentation.md#a-decisions-status)).
- **No baselines proposal is owed,** as before. The declaration changes no visual row.

## Scope

- **Read:** the diff; `RD-149`; the built host sheet's text, through the node row; the conflict's resolution against both parents; the ten files that both sides of the merge changed, for `main`'s lines in `ripple.ts` and `select.ts`; the implementer's readings; `verify`'s jobs.
- **Ran,** in slot c after `aube install`, one engine at a time. At the end of the WebKit repeats, no other slot ran tests, and the load average was 4.7 on 12 cores.
  - [`probes/rd149-recheck.sh`](probes/rd149-recheck.sh): the three affected browser files (the sweep, #624's `private-properties.browser.test.ts` and the select's file) and the node file, unmutated in Chromium and under `rd149-base` and `layer-out` in the three engines. Also `no-401` in WebKit ([transcript](checks/rd149-recheck-runs.txt)). The first pass stopped after the failing node row in Chromium, and the script was corrected and run again for those two runs. The transcript says so.
  - The implementer's [`witnesses.sh`](../../reduced-motion-1/witnesses.sh), unmutated in Chromium: 24 visitor rows, 4 package rows and 471 browser rows pass ([transcript](checks/rd149-recheck-witnesses-chromium.txt)).
  - The sweep in WebKit: 15 runs at the head, and 10 runs with the host sheet as at `e772be5bc` ([transcript](checks/rd149-webkit-repeats.txt)).
- **Read from the implementer's record:** `source-name` in Chromium (the multiplier row fails), and `RD-149` property 2 at the unpushed merge with #624's `52b582170`. Both are in `checks/rd149-witnesses.txt` and `checks/rd149-624-reading.txt`. Their mechanisms are the same build's renaming and the same check that this recheck runs on the real merge.
- **Not covered:** Safari; size, which the implementer read ([`size-merge-b37b76aa1.txt`](../../reduced-motion-1/checks/size-merge-b37b76aa1.txt): `complete` +24 B against `main`, `just size` exits 0) and which this recheck didn't measure; the cause of `reviewer-6`.

## `repo:RD-149`

**Property 1: the host sheet declares the multiplier `initial` on `:host`, in an anonymous layer, outside any condition. Holds.**

- **The source.** `host.styles.css` has `@layer { :host { --_motion: initial; } }` before the unlayered `@media (prefers-reduced-motion: reduce) { :host { --_motion: 0; } }`. `useCore` adopts the sheet into every element. No component's sheet declares the multiplier: the package row's declaration scan finds exactly the two host rules in every built sheet.
- **The ancestor row** (_"should keep the time of mx-button's border radius under a div that sets the multiplier to 0"_) passes at the head. It fails with the host sheet as at `e772be5bc` in Chromium, Firefox and WebKit, reading `mx-button>0:button border-radius` at `0s`.
- **The layer mutation** (`layer-out`: the declaration unlayered, after the media rule) fails 61 of the 118 rows in each engine. That is the sweep's rows under `reduce` and the select's four. #624's 49 rows still pass, because the declaration is still there.

**Property 2: #624's check takes no exception for the multiplier. Holds.**

- On the merge, `private-properties.browser.test.ts` names no exception for `--_motion`. It passes 49 of 49 in each engine locally, and in CI.
- **Under `rd149-base`,** it fails for 23 elements in each engine. Each failure reads _"… reads these private custom properties and doesn't declare them on :host outside a condition …: expected [ '--_motion' ]"_. Those are the 23 elements that the implementer read at the unpushed merge.

**Property 3: the published build renames the declaration with the media rule. Holds.**

- The package row reads the media rule's name from the built host sheet. It then finds that name declared twice in every built sheet: `@layer :host initial` and `@media (prefers-reduced-motion:reduce) :host 0`, both in the host sheet. The multiplier row compares every built multiplier with that name.
- Under `rd149-base` and under `layer-out`, the two-rule row fails, and the other three package rows pass.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | node 4 of 4; browser 118 of 118 | CI: the three files pass | CI: the three files pass |
| `rd149-base` | node: the two-rule row fails; browser: 24 fail, the ancestor row and 23 elements in #624's check | 24 fail, the same rows | 25 fail: the same rows and the FAB hover row of #183's property 2, which passes 3 of 3 alone (`reviewer-6`) |
| `layer-out` | node: the two-rule row fails; browser: 61 fail | 61 fail | 61 fail |
| `no-401` (select only) | — | — | 4 of 4 fail, each reading the growth at `0.348s` |

## The merge of `main` at `b37b76aa1`

- **The conflict, `select-motion.browser.test.ts`.** Against `b37b76aa1`, the resolution keeps #643's two #401 rows first, with #643's comment on why. It keeps the second #401 row's sequence (open, settle, close, settle, remove) and `settled`. The `reduceMotion` calls are this branch's `setReducedMotion`. Each row's expectations are `RD-148` property 7's: the fade keeps its time and the growth takes `0s`. Against `601115c68`, it adds #643's row and `settled`, and moves the branch's first #401 row ahead of the plain rows, unchanged. The header names both. The #401 rows read the fresh select with this branch's `durations()`, without #643's two frames after connecting it. That was already the branch's form at `e772be5bc`.
- **Without #401's repair** (`useCore.ts`'s `insertRule` and `deleteRule` removed), all four rows fail in WebKit, as the implementer read.
- **The other nine files that both sides changed** merged without conflict. `main`'s lines in `ripple.ts` (`pressArea`, `RD-146`) and `select.ts` (`formStateRestore`, #214) are in the merged files. `RD-148` property 6's source row passes, so no reduce rule came back with `main`'s sheets.
- **`verify` run 48190080457** on `afce1b57b` concluded success. In the `chromium`, `firefox` and `webkit` jobs, `reduced-motion.browser.test.ts` (65), `private-properties.browser.test.ts` (49) and `select-motion.browser.test.ts` (4) pass. In `chromium`, so do `reduced-motion.node.test.ts` (4) and the plugin's `motion.node.test.ts` (24).

## Findings

### `reviewer-6`: the sweep is intermittent in WebKit (tier B)

- **Finding.** `tests/reduced-motion.browser.test.ts` failed in 2 of 15 runs of the file in WebKit at `afce1b57b`, each time on a different row:
  - _"should take no time for mx-text-field, focused's motion, and keep its colour's"_;
  - _"should take no time for mx-fab extended, closed's motion, and keep its colour's"_, which read `mx-fab --_level`, `gap` and `grid-template-columns` at 348 ms under `reduce`, where it expects 0.
  - In each failure, an element read its motion durations under `reduce` as it reads them without the preference.
  - With the host sheet as at `e772be5bc`, the file had one more failure in 10 runs, on _"--md-fab-unfold-duration set to 1s"_. In the first `rd149-base` pass, it also had one on the FAB hover row of #183's property 2 (`--_level` 6 where 8 is expected).
  - Each failing row passes when it runs alone or in the next run.
- **Current behavior.** The file fails and passes within five runs of it in WebKit, which is `repo:RD-8` property 1's measure of an intermittent row. CI's `webkit` job passed it on the head, and in the runs that the earlier reviews read.
- **Why it is a problem.** The sweep is #183 property 1's witness in WebKit, and it joins `verify`'s gate with #646. An intermittent gate row fails pull requests that don't touch it. It also stops a real failure of the same rows from being read as one. Whether the cause is the rows' wait for the preference or WebKit applying the media rule late to an element's root was not read. In the second case a consumer observes it, which would make the finding tier A.
- **Not introduced by `RD-149`.** It shows with `e772be5bc`'s host sheet, which the last recheck accepted after running the sweep in Chromium only.
- **Required property.** `tests/reduced-motion.browser.test.ts` passes in every run in WebKit, or the cause is shown to be WebKit's and is limited or registered as `RD-8` says.
