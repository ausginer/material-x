# #660 (Fixes #655 r6): feature proof

**Files read at `6051d76bf`**, the head of `material-x/webkit-reduced-motion-1` and of #660 when the coordinator's task was sent, from `origin`, in slot d with a detached head, after `nx run-many -t build`. The branch's base on `main` is `db64448d8`.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task.

**Governing records:**

- [#655](https://github.com/ausginer/material-x/issues/655) revision 6, read with `node .scripts/finding.ts 655 r6`. Its body is the contract.
- At `db64448d8`: [`repo:RD-148`](../../decisions/RD-148.md) property 1, [`repo:RD-149`](../../decisions/RD-149.md), [`repo:RD-8`](../../decisions/RD-8.md) and [`repo:RD-143`](../../decisions/RD-143.md) property 2.
- The implementer's [report](../../webkit-reduced-motion-1/webkit-reduced-motion-report.md), §_#655 r5: the repair with `replaceSync`_, with [`checks/r5-readings.txt`](../../webkit-reduced-motion-1/checks/r5-readings.txt).
- `test-architecture.md`, _Engines in development and in review_.

**Verdict: #660 is accepted at `6051d76bf`.** Property 3's repair is in `useCore.ts` as r6 states it, property 2's check is gone, and every witness of the body holds:

- in Chromium, Firefox and WebKit, locally;
- in CI's run on this head.

One new finding, `reviewer-1` (tier B), goes to the architect. With the repair in place, no row fails when #401's insertion and deletion go, although a probe shows that they still hold a root that is reconnected after a change. The body requires that they stay, which they do, and asks for no witness that fails without them. So `reviewer-1` doesn't hold the acceptance against the body. `reviewer-2` (tier B) is outside #655 and older than this branch: Firefox needs the same mechanism. This review doesn't arm or merge the pull request.

- **`verify` run [48301042442](https://github.com/ausginer/material-x/actions/runs/48301042442) on `6051d76bf` passed every job** ([CI](checks/ci.txt)). `records` and `deploy` were skipped. In its `firefox` and `webkit` jobs, `reduced-motion.browser.test.ts` passes with 66 rows and no skip, and `select/select-motion.browser.test.ts` passes with 4 rows. `static` and `measurements` pass.
- **No baselines proposal is owed, so this review inspects none.** #660 has no `record-baselines` label, and the sheet that it adds declares nothing.

## Scope

- **Read:** the branch's diff against `db64448d8` in full: `useCore.ts` and `reduced-motion.browser.test.ts`. I also read the select's `(#401)` rows, the report's sections r3 to r5, their readings, and #661's title and state.
- **Ran,** in slot d at `6051d76bf`, one engine at a time. Before each browser run, the [script](probes/run.sh.txt) waited until no other vitest was running. During the run, it checked every 3 s and noted any other slot's vitest. Transcript: [`checks/runs.txt`](checks/runs.txt), [batch](probes/batch.sh.txt), [mutations](probes/mutate.py.txt).
  - `nx run-many -t build`: exit 0, 10 tasks, `@ydinjs/site` included. Its pages carry the change sheet's text `:host{}/*1*/` in each serialized root ([reading](checks/static-size.txt));
  - material-x's `just lint` and `just typecheck`, which exit 0, and `size-limit --json`;
  - the two affected files unmutated in Chromium: 66 and 4 rows pass;
  - `reduced-motion.browser.test.ts` 30 times in WebKit, unmutated;
  - the sequence row alone, unmutated and under five mutations, in the three engines;
  - #401's mutation in the three engines, on the `(#401)` rows of both files and on both whole files;
  - a [probe](probes/reconnect-probe.browser.test.ts.txt) of a root reconnected after a change, in the three engines, at this head and on `db64448d8`'s `useCore.ts`.
- **Not run:** the whole material-x suite, which is CI's, and Safari.

## The body's witnesses

| Witness | Reading |
| --- | --- |
| Check removed: the file passes 30 of 30 in WebKit with no other suite running | **30 of 30, 66 rows each, none skipped.** No other vitest started during any of the 30. |
| The sequence row fails in WebKit without the repair, 10 of 10 alone | **10 of 10** fail with `useCore.ts` as at `db64448d8`, reading `''` for `'0'` |
| …and passes in Chromium and Firefox with and without the repair | Without: 3 of 3 in each. With: 3 of 3 in each, and 3 of 3 in WebKit |
| Property 3: the listener's replacement removed fails the row in WebKit | **10 of 10** fail (`no-replacement`) |
| The select's two `(#401)` rows pass in WebKit | They pass, at this head and in CI |
| `nx run-many -t build` passes, the site's snapshot included | Exit 0 |
| The record's reading with the same text at each change | The implementer's reads 10 of 10 failing. Mine (`same-text`) also reads 10 of 10 failing |
| Size: `complete` at most +75 B Brotli over 45,658 B | **45,733 B, +75.** r6's limit, on the owner's approval of 2026-12-09 |

**The implementer's 13 runs that overlapped another slot's vitest** don't weaken the witness. The overlap was a load on the machine during a run that passed, so it shows no failure that a quiet machine would hide. The implementer's other 30 runs, quiet at both ends, meet the witness as the body words it. My 30 runs, checked throughout, meet it independently.

**Property 3's text:**

- The sheet is built with ``replaceSync(`:host{}/*${changes}*/`)``: one rule that declares nothing, in a text that differs at each change in the page.
- It is adopted after the host sheet in each root that `useCore` builds, and replaced in the listener after #401's insertion and deletion.
- The code tests for no engine.
- Its comment names #655, and says that the sheet goes once WebKit no longer gives a root connected after a change a resolver from before it, naming #661. #661, _"WebKit keeps a stale reduced-motion result in a new shadow root: report to WebKit"_, is open.

**Property 2's removal.** `skipOnStaleMediaResult`, `hostsOf`, the `context` parameters and the header's note are gone, and `grep -rn '#655\|skipOnStale' packages/material-x/tests` finds only the sequence row's comment and title.

## Findings

### reviewer-1, tier B: with the repair, no row fails without #401's insertion and deletion, which still hold a reconnected root

- **Current behavior.** Mutation `no-401` deletes `hostSheet.insertRule(':host{}')` and `hostSheet.deleteRule(0)` from the listener, and keeps the change sheet. It survives in Chromium, Firefox and WebKit:
  - the select's two `(#401)` rows, 3 runs each;
  - `reduced-motion.browser.test.ts`'s two `(#401)` rows, 3 runs each;
  - both whole files, 66 and 4 rows, 1 run each.

  No other material-x test file calls `setReducedMotion`. Before this branch, the select's rows were #401's witness in WebKit, and they failed without it (#655 r6 property 2; `reviewer-7` of #646's recheck). Their sequences connect a new element after the change. A new element now adopts the new change sheet, so it gets a fresh resolver whether or not #401's mutation ran.

- **What the mechanism still does.** The [probe](probes/reconnect-probe.browser.test.ts.txt) draws an `mx-fab` and an `mx-button`, removes each and keeps it, turns the setting on, reconnects the same element, and reads `--_motion`:
  - At `6051d76bf`, both read `0`, 3 of 3 in each engine.
  - Under `no-401`, both read `''` in WebKit, 3 of 3, and in Firefox, 3 of 3. Chromium reads `0`.

  A reconnected root keeps its old change sheet, so only #401's mutation reaches it. That is the case for which the body says the insertion and deletion stay: _"because they reach a root that is alive and disconnected at the change"_.

- **The governing requirement.** #655 r6 property 3 requires that #401's insertion and deletion stay, and lists as its witness that the select's rows pass in WebKit. Property 2's witness, that those rows fail without the listener, belongs to the check that the repair removes. The body doesn't say whether a failing witness of #401's mechanism is owed once the repair is in.
- **Why it is a problem.** A regression that removes or breaks #401's insertion and deletion would pass every row in the three engines, and a user who reattaches a material-x element under reduced motion in Safari or Firefox would get its full motion (`RD-148` property 1). The instrument that held #401 no longer reaches it.
- **Required property.** A row fails in WebKit when #401's insertion and deletion are removed while the change sheet stays, or the architect rules that #655 doesn't owe one and records where it goes. This is a contract call, so it goes to the architect, who decides whether it is #660's or a new finding's.

### reviewer-2, tier B, outside #655 and older than this branch: Firefox needs #401's mechanism too, and nothing says or shows it

- **Current behavior.** On `db64448d8`'s `useCore.ts`, with #401's insertion and deletion removed, the reconnect probe reads `''` in Firefox in 2 runs of 2, and in WebKit in 2 of 2. Chromium reads `0` ([transcript](checks/runs.txt), last block). With them in place, Firefox reads `0`.
- **The record.** `useCore.ts`'s comment on #401, which this branch keeps but for its last words, gives #401's mutation as a WebKit repair: _"WebKit keeps the result of an adopted sheet's `@media` rule … A change to a sheet that a root adopts makes WebKit evaluate the root's `@media` rules again"_. #646's recheck read Firefox passing the file without the listener. That file's sequences connect new elements, and none reconnects one.
- **Why it is a problem.** A reader of the comment may take #401's mutation as dead weight in Firefox, and no Firefox row would catch its loss. Only reconnection was read. Whether Firefox has other sequences was not.
- **Required property.** For the architect to register, if he agrees: the comment on #401's mechanism names every engine that needs it, and a row witnesses it in each of them. This shares its row with `reviewer-1`.

## Mutations

**Repeated in the three engines** (this review, [transcript](checks/runs.txt)). Each one runs the sequence row alone: 10 runs in WebKit, and 1 each in Chromium and Firefox, unless the table says otherwise.

| Mutation | What it removes | WebKit | Chromium, Firefox |
| --- | --- | --- | --- |
| none | — | passes 3 of 3 | passes 3 of 3 each |
| no repair (`db64448d8`'s `useCore.ts`) | the change sheet | **fails 10 of 10** | passes 3 of 3 each |
| `no-replacement` | the listener's replacement | **fails 10 of 10** | passes |
| `same-text` | the count in the text | **fails 10 of 10** | passes |
| `no-rule` | the rule in the text: `/*n*/` only | **fails 10 of 10** | passes |
| `not-adopted` | the sheet in the adopted list | **fails 10 of 10** | passes |
| `no-401` | #401's insertion and deletion | **survives**: both files whole, and the `(#401)` rows 3 of 3 (`reviewer-1`) | survives |

The row fails only in WebKit, as the body requires. Each failure reads `''` for `'0'`.

**Read from the implementer's record:** the r4 readings of a sheet built with `insertRule`, which this head doesn't have, and the size readings of the two other spellings of the text.

## Notes

- **The site's pages carry the change sheet's text** in each serialized root, 33 times on each page that I counted (`dist/index.html`, `dist/404.html`, `dist/components/index.html`). `complete` doesn't measure it, and the body sets no limit on it.

## Next

- **#660 is accepted at `6051d76bf`,** with `verify` passing there. Arming it is the coordinator's.
- `reviewer-1` goes to the architect, who rules whether #655 owes a failing witness of #401's mechanism before #660 merges, or registers it apart. `reviewer-2` goes to the architect as a proposed new finding.
