# The drag benchmark's own checks apply again: feature proof

**Lens:** `reviewer`, feature proof of [#830](https://github.com/ausginer/material-x/pull/830), for #246. The contract is [`DRD-81`](../../decisions/DRD-81.md) and [`DRD-45`](../../decisions/DRD-45.md) property 9 with its notes of 2026-11-24 and 2026-12-17. Requested by the coordinator on 2026-12-17.

**Commit read:** `67f141d1c` on `drag/benchmark-checks-1`, from `main` at `3b6e73927`.

**Verdict:** accepted at `67f141d1c`. One finding, tier C, on a sentence of the record. It doesn't block.

## Scope

**Covered:** the whole diff of `bench/compare.ts`, the 23 entries and their patched bundles, a full `--prove` in Chromium, mutations of the quiet witness and of the bundler change, the recorded measurements against the report and the pull request's description, the status sentences, and format, lint and typecheck.

**Not covered:** `--floors` in a browser, `--trace`, `--profile`, `--attribute` and a whole `--before` comparison. The step-list probe's Node readings were read and not repeated.

**Engines:** the unit changes no source under `src` and no test, and `compare.ts` runs only in Chromium, so no mutation is owed in Firefox or WebKit. CI's `verify` run `50037261675` on `67f141d1c` passed, with its `chromium`, `firefox` and `webkit` jobs. Nothing was read from the implementer's record in place of a mutation. The unit has no baselines proposal, because it changes nothing that is drawn.

## Results

### Each entry applies, and its copy builds

- **At the head:** `--prove --dry` applies 9 and `--floors --dry` applies 14. The 23 entries make 21 distinct patches, because two are in both lists. Each of the 21 patched bundles parses and has no `@bind` left. In each, the patch is in the method that its entry means: the 10 at `MOVE_SITE` are in `move()`, before its `#lift.translate` call, and none is in `drop()`.
- **At the base:** none of the 23 applies. 11 find texts are stale, and the other 12 fail on the import of `@ydinjs/macros/bind.js`. This is what the report and the description say.
- **The replacements name only what `move()` binds.** The three owed entries ran in the page and flagged, below.

[Readings](feature-proof-claude-probes/bundler.txt).

### The full `--prove`

It exits 0 ([output](feature-proof-claude-probes/prove-full.txt)). It ran in Playwright's Chromium for 55 minutes. Other sessions loaded the machine: the one-, five- and fifteen-minute load averages read 5, 11 and 13 at its start, and 4, 4 and 5 at its end. The branch had no full run before this one.

| Entry | Result |
| --- | --- |
| about 1 ms of script per cycle, at the drop | Flags, 7 of 7, median 1174 µs against a bound of 237 µs |
| one object of about 1 KB retained per operation | Flags, 3 of 3 |
| one forced layout per move | Flags, 367 layouts against 83 |
| one O(n) walk per move | Flags, 7 of 7, median 919 µs against 492 µs |
| 1 KB allocated per move | Flags, 1050, 1050 and 1051 B per move |
| **one empty pass per frame** | **Quiet and counted**, at most 8 B per move |
| an array of four numbers per sample, in `Gesture.enter` | Flags, 108, 100 and 100 B per move |
| 30 µs of script per move, in the page | Flags, 7 of 7, median 19 µs against 8 µs |
| 300 µs of script per cycle, in the page | Flags, 7 of 7, median 307 µs against 219 µs |
| The A/A pass | Quiet on all 16 rows |

The unpatched source reads at most 9 B per move in the bytes entries' rounds. The rule flags at 16 B.

### The quiet witness is real

The entry is the one that `DRD-81` property 1 gives: its name, file, find text, replacement, scenario and expectation. The comment and the header say what property 2 requires. [Output](feature-proof-claude-probes/quiet-witness.txt) of the mutations:

| Mutation | Result |
| --- | --- |
| The extra pass is counted | 301 extra passes in each page's 300 moves, and quiet. So the patch runs on each frame |
| The extra pass also allocates an array of four numbers | Flags, 52, 47 and 48 B per move, printed as _FLAGGED, expected quiet_, exit 1 |
| The quiet entry is selected alone | _quiet as expected, not counted_, as property 4 says |

### Nothing else changes

- **In `compare.ts`,** the diff holds the plugin, the alias, `MOVE_SITE`, the two `--prove` replacements that spelled the old call, the quiet entry and comments. `judge`, the rows, the rounds, the waits and the other entries' text are unchanged.
- **The bundler change doesn't alter an arm from before #653.** `src` at `db64448d8`, the parent of #653's commit, gives the same code and the same line placement with the plugin and the alias as without them. `DRD-45`'s note says this by reading, and it is now measured.
- **Both parts are needed.** Without the alias, the dry check fails. Without the plugin, the bundle doesn't parse.
- **Nothing that the package ships changes.** The diff has only `.plan/` and `bench/compare.ts`, and `package.json` is untouched.

### The records and the description

- The figures in the report, in `DRD-81` and in the pull request's description match the recorded JSON and logs.
- The status sentences of `DRD-81` and `DRD-45` name #830, and `DRD-41` is superseded.
- The description is true at `67f141d1c`. Its sentence _"No full `--prove` or `--floors` ran in a browser"_ is about the unit's own runs. This review's run is the first full `--prove` on the branch.
- `oxfmt --check`, `just lint` on `compare.ts`, and drag's `just typecheck` pass.

## Findings

### The note on `DRD-45` gives the wrong cause for the copy's failed build

**Local id:** `reviewer-1`. **Tier:** C. **For:** the architect.

- **Current contract:** `DRD-45`'s note of 2026-12-17 says _"without the plugin an injection's copy doesn't build, and property 9's own dry checks can't pass."_
- **What happens:** with the alias and without the plugin, the copy builds. `--prove --dry` applies 9, `--floors --dry` applies 14, and both exit 0. The bundle has 12 lines with `@bind` and doesn't parse. What the copy needs in order to build is the alias.
- **Why it is a problem:** a reader of the note takes a passing dry check as evidence that `@bind` is expanded, and it isn't. No verdict is at risk: `--prove` without the plugin stops in its first page with _"lab is not defined"_.
- **Evidence:** [bundler.txt](feature-proof-claude-probes/bundler.txt).
- **Required property:** the record says which part makes the copy build and which makes the bundle run, and doesn't present the dry checks as evidence of the second. The report and the description are correct as they are: they name the two parts together.

No other finding. No defect was found in `bench/compare.ts`.

## Cleanup

The scratch copies in `bench/` are removed. No tracked file was edited except this review and its evidence.
