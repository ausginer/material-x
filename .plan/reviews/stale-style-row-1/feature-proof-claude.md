# PR #1074, the reduced-motion rows and WebKit's freed memory: feature proof

**Files were read at:** `56c47a524`, the head of `material-x/stale-style-row-1` and of PR #1074, in slot d. The code is in `f34d76f2f`, and the later commits are records. **Change reviewed:** against the merge base `46743f502`.

**Governing records:** #671 r6 property 6, [`repo:RD-153`](../../decisions/RD-153.md) at `56c47a524`, and the evidence in [`.plan/stale-style-row-1/`](../../stale-style-row-1/).

**Lens:** feature proof.

**Verdict: accepted at `56c47a524`. No findings.** Property 6 holds, both witnesses discriminate, and `verify` passes.

## Scope

- **Read:** the diff of `playwright-commands.ts`, `resolveComputed` and `setReducedMotion`, the command in `input-commands.node.ts`, the setup files of the test projects, and each caller of the command.
- **CI:** `verify` run `51626602728` on `f34d76f2f` is a full run and passes. The 16 test files that change the setting pass in its `chromium`, `firefox` and `webkit` jobs. The reduced run `51632868512` on the head passes.
- **Ran, one browser at a time** ([readings](checks/readings.txt), [script](probes/run.sh)): the 16 files unmutated in Chromium, 1041 passed and 4 skipped, the first witness in WebKit, and two mutations in the three engines, each with and without the repair.
- **Read from the implementer's record:** the variant that reads the root's style in place of a new element's, which fails the first witness, and the second witness with the circular indicator's rule alone. My `media-queries` mutation includes that rule.
- **Baselines:** no visual row changes the setting and no proposal is recorded. No inspection is owed.
- **Not covered:** properties 1 to 5, which were accepted earlier, a real change of the system's setting, and the text of the report to WebKit. Another session ran a test in the container during part of the runs.

## Property 6

- **The first witness.** With 1800 MB held in WebKit, the two microtask rows of `mx-circular-progress-indicator` fail without the repair. The messages give the new setting as `matches` and the old value on the root, at the reading and a frame later. With the repair, the 4 rows of the file pass.
- **The second witness.** With the three indicators' rules under `@media`, 15 of property 1's rows fail in WebKit with the repair, 5 of them the circular indicator's.
- **The read is directly before the command.** Nothing is awaited between them. In `setReducedMotion`, nothing is awaited before the command either. The time that the command takes to reach the page stays open, as the property says.
- **No row repeats a change or a reading.**

## Can the read hide a stale element of material-x?

**No case was found, in any engine.** The read runs before the change, so it can't bring up to date a style that the change leaves stale. Two mutations put back the defects that #692 repaired. In each engine, the rows that fail are the same with and without the read, by name and number. I ran the six files that #692's rows and #401's sequences are in, 284 rows, and not the other ten:

| Mutation | WebKit | Firefox | Chromium |
| --- | --- | --- | --- |
| `media-queries`: the three indicators' rules under `@media` in their own sheets | 19 | 12 | 0 |
| `host-rule`: the multiplier's rule in the host sheet, and no document sheet | 71 | 18 | 1 |

Chromium shows neither defect as a stale element, as #692's proof read. Its one row counts the page's adopted sheets.

**What the read does hide is WebKit's own fault,** which is its purpose. `RD-153` property 8 states that fault as a known limit, so no row of the suite shows it now. The read gives a resolver to the document and not to a shadow root. A component sheet with its own reduced-motion rule isn't covered by it, and the node rows of property 2 refuse such a sheet.

## Does every row that changes the setting go through the command?

**Yes, in material-x.**

- The 16 files call `commands.emulateReducedMotion`, or `setReducedMotion`, which calls it. No visual or spec row changes the setting. The `visual` project doesn't load the setup file, so a visual row that changed it would miss the read.
- The setup file replaces the command for the `browser` and `spec` projects. The original is called in one place, after the read.
- The change back at a row's end goes through `setReducedMotion`, so it has the read too.
- No test of material-x calls `emulateMedia` or sets the preference through `cdp()`. `page.emulateMedia` is called only in the command's Node side.

`packages/drag` has a command of its own without the read, which property 6 doesn't include. Its source reads the setting with `matchMedia`, and WebKit's fault leaves `matches` right.
