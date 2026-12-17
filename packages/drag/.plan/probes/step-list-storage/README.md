# What an entry on the step list allocates, and the quiet candidate

Evidence for [`DRD-81`](../../decisions/DRD-81.md), run by the architect on 2026-12-17 at `c2150d370`.

## The array's storage

[`storage.ts.txt`](storage.ts.txt) adds one function to an array and removes it, and reads the bytes per cycle with V8's sampling heap profiler at the bytes row's interval of 64 B. [`storage.txt`](storage.txt) is its output in Node 26.13.1, with V8's defaults and then with its optimizing compilers off.

- **An empty array** reads 149 to 158 B per cycle over 300 cycles, and over 300,000 cycles with the compilers off.
- **An array that keeps one other entry** reads 1 B or less in every case.
- **Optimized code** reads less than 1 B per cycle on both, over 300,000 cycles.

The figures are Node's. Chrome's pointers are smaller, and a move doesn't always get a frame of its own, so the bytes row's reading is lower.

## The candidates, in `--prove`

A scratch copy of `bench/compare.ts`, since removed, replaced the step-list entry with two entries, both with `expect: 'quiet'`. Its A/A pass ran the bytes row instead of the validation rows. The command was `--prove --rounds 3 --only 'PROBE|an array of four|1 KB allocated'`, in Playwright's Chromium 158.0.8127.18. [`run.txt`](run.txt) is the output and [`kernel-readings.json`](kernel-readings.json) has the kernel's readings. Other work ran on the machine, at a load of 8 to 16.

| Entry | Replacement, after the same find text | Result |
| --- | --- | --- |
| "PROBE one empty pass per frame" | The statement, then `this.enter();` | Quiet |
| "PROBE list kept nonempty capacity" | `this.#steps.unshift(step);`, then `this.enter();` | Flags, 51 to 53 B per move |

**The second entry's name is wrong.** Its patch is the report's translated patch, on a list that empties each time, so it repeats that reading.

The run exits 1 because of the second entry alone. The unpatched source is quiet against itself on the bytes row.
