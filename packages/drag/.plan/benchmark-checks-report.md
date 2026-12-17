# The benchmark's own checks: report

**Date:** 2026-12-17. **Base:** `3b6e73927`. **Branch:** `drag/benchmark-checks-1`. **Record:** `drag:DRD-45` property 9, issue #246. **Status:** complete. The one question that it returned, on `drag:DRD-41`, is answered by [`DRD-81`](decisions/DRD-81.md).

## What the source is now

`DRD-45` property 9 lists 10 stale entries of 23. At the base, none of the 23 applied, for two reasons that the record doesn't have. Both came with #653.

- **An injection's copy didn't build.** Four modules of `src` import `@bind` from `@ydinjs/macros`, and `compare.ts` bundled without the plugin that expands it. An injection's copy of `src` is outside the workspace, so the import didn't resolve there. The package's own source did bundle, with `@bind` left in it unexpanded, and Node can't parse that bundle.
- **An 11th entry is stale:** "one entry on the step list per frame", in `kernel/gesture.ts`.

## What changed, in `bench/compare.ts` only

- The bundle runs `macros()`, as the package's build does, and resolves `@ydinjs/macros/bind.js` by an alias. Every mode needs this for a source that uses `@bind`.
- The 10 entries find the call in `move()` by `MOVE_SITE`, and their replacements name `this.#drag`.
- The step-list entry is replaced by "one empty pass per frame", as `DRD-81` properties 1 and 2 say. Its comment and the script's header name the empty pass.

## Results

| Check | Result |
| --- | --- |
| `--floors --dry` | 14 of 14 apply |
| `--prove --dry` | 9 of 9 apply |
| `--prove --only`, the three owed entries | Each flags as it expects |
| The A/A pass of that run | Quiet on all 16 rows |
| `--prove --only`, the three bytes entries | Exit 0. Two flag, and the quiet one is quiet and counted |
| The A/A pass of that run | Quiet on all 16 rows |

### The bytes entries' run

| Entry | Expected | Highest kernel reading per round, B per move |
| --- | --- | --- |
| "1 KB allocated per move" | Flag | 1050, 1050, 1050 |
| "one empty pass per frame" | Quiet | 7, 7, 7 |
| "an array of four numbers per sample, in Gesture.enter" | Flag | 91, 95, 88 |

The unpatched source reads at most 8 B in the same rounds, and the rule flags at 16 B. The run's command was `--prove --only '1 KB allocated|one empty pass|an array of four'`. Its verdicts are in [the log](measurements/2026-12-17-benchmark-checks-bytes.log) and its readings in [the JSON](measurements/2026-12-17-benchmark-checks-bytes.json). It ran in Playwright's Chromium, named by `CHROME_EXECUTABLE`, with other work on the machine: the one-, five- and fifteen-minute load averages read 16, 16 and 14 at its start, and 22, 26 and 21 just after its end.

### The owed entries' run

This run came before `DRD-81`. It also held the step-list entry, translated as below, and the array in `Gesture.enter`, which flags. It exited 1 because of the step-list entry alone. Its verdicts are in [the log](measurements/2026-12-17-benchmark-checks-prove.log) and its readings in [the JSON](measurements/2026-12-17-benchmark-checks-prove.json). It ran in Playwright's Chromium, named by `CHROME_EXECUTABLE`, with other work on the machine: nine minutes in, the one-, five- and fifteen-minute load averages read 8, 11 and 14.

## Question: the step-list entry

`DRD-81` answers this question ([Ruling](#ruling)). The section is kept as it was returned.

`DRD-41` expects this entry to stay quiet, because the step list reused one array and an entry allocated nothing. `DRD-77` made the list a plain array and superseded `DRD-35`, whose property 9 required that.

The run used the same patch in the new source's terms. It isn't committed:

- find: `this.enter(step, this.#session ? this.#session.stepTarget() : null);`
- replace: `this.#steps.unshift(step);`, then `this.enter();`

**It flags in 3 of 3 rounds,** at 49 to 56 B per move in `kernel/gesture.ts:requestStep`, where the unpatched source reads at most 1 B. The likely cause is that the emptied array gets new storage at each entry. That is by reasoning, not by a probe.

`DRD-41` property 5 returns a flag on this entry to the architect and rules out changing the expectation as the repair. What should the entry be?

1. **Another patch that allocates nothing,** such as an extra `this.enter()` per frame. It keeps the purpose of `DRD-41`, a witness that the rule stays quiet for kernel work without allocation. Recommended, and not measured.
2. **The same patch, expected to flag.** The rule then has no quiet witness.
3. **No entry.** The same loss, with one run less.
4. **A step list that allocates nothing per entry.** That changes the package and reopens `DRD-77`.

## Ruling

**Added on 2026-12-17 by the architect.** [`DRD-81`](decisions/DRD-81.md) takes option 1: the entry becomes "one empty pass per frame", expected to stay quiet. It was measured, and it is quiet in 3 of 3 rounds. The likely cause above is confirmed, for code that V8 hasn't optimized ([probe](probes/step-list-storage/README.md)). The macro plugin and the alias stand under `DRD-45` property 9, as its note of this date says.
