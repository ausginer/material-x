#### DRD-81 — The bytes rule's quiet witness is one empty pass per frame

**Status:** active, decided on 2026-12-17 by the architect on the [benchmark checks' report](../benchmark-checks-report.md) at `c2150d370`. **Unimplemented:** #246's unit owes it. **Implemented** by #830. Supersedes `DRD-41`. `.scripts/next-id.sh` handed out the number.

**`compare.ts`'s injection "one entry on the step list per frame" is replaced by "one empty pass per frame", which calls `enter()` once more after an idle request's own pass. It is expected not to flag. It takes over `DRD-41`'s purpose: it shows that kernel code that runs on every frame and allocates nothing stays under the bytes rule.**

**Why:**

- **The old patch now allocates, so its flag is correct.** Under `DRD-77` property 5 the step list is a plain array. The patch sends every idle step through it, so the array goes from empty to one entry and back on each frame. In code that V8 hasn't optimized, that costs new storage each time.
  - A Node [probe](../probes/step-list-storage/README.md) read 149 to 158 B per cycle on an empty array, and 1 B or less on an array that keeps one other entry.
  - Optimized code read less than 1 B on both. The bytes row runs 300 moves, and its readings are those of the unoptimized case.
  - In the bytes row the patch read 49 to 56 B per move in the report's run, and 51 to 53 B in the architect's.
- **The source is right, and the bytes rule is right.** The library's own idle request enters no list (`DRD-77` properties 3 and 7), and unpatched `requestStep` reads at most 1 B per move. `DRD-41` property 5 named two causes for a flag. This is the second, the list allocates per entry, and the requirement that it broke, `DRD-35` property 9, was superseded by `DRD-77`.
- **The witness is still needed.** The A/A pass runs the validation rows, and the bytes row isn't one of them. Without a quiet entry, nothing in `--prove` shows that the bytes rule can stay quiet.
- **The new patch was measured.** It stayed quiet in 3 of 3 rounds, with no kernel function above 8 B per move. The unpatched source read at most 9 B in the same rounds, and the rule flags at 16 B. In the same run, "1 KB allocated per move" flagged at 1050 to 1051 B and the array of four numbers at 87 to 99 B.
- **It runs where the old one ran.** It is in the same branch of `requestStep`, and the old patch's reading there shows that the bytes row reaches that branch.

**Required properties:**

1. **The entry.** It is named "one empty pass per frame". Its file is `kernel/gesture.ts` and its scenario is the bytes row, as before. It finds `this.enter(step, this.#session ? this.#session.stepTarget() : null);`. Its replacement is that same statement, followed by `this.enter();`. Its expectation is `'quiet'`.
2. **The comments.** The entry's comment and the script's header name the empty pass and say what it witnesses. Neither says that the step list allocates nothing.
3. **`--prove` is unchanged.** It passes only when every injection expected to flag flags and the quiet one doesn't. Its printed line and its JSON tell a met quiet expectation from a broken one.
4. **A quiet result counts only beside a flag.** An injection expected to flag must run on the bytes row in the same run.
5. **A flag on the quiet entry returns to the architect.** Either the rule flags kernel work that allocates nothing, or an empty pass allocates, against `DRI-17`. Neither is repaired by changing the expectation.

**The proof owed:** `--prove --dry` applies 9 entries, and one `--prove --only` run holds the three bytes entries, in which the two expected to flag flag and the quiet one is quiet and counted.

**Rejected:**

- **The same patch, expected to flag.** The bytes rule would lose its quiet witness. A flag there would add nothing to its sensitivity, which two entries already show, because the rule selects by module and not by path.
- **No entry.** The same loss.
- **A step list that allocates nothing per entry.** No per-frame path of the library puts a step on the list, so the change would add code for the benchmark alone. It would also reopen `DRD-77` property 5, the owner's direction.
- **The old patch on an array that keeps an entry.** The reader would run that entry, or the patch would have to change the reader too.

**What this changes elsewhere:**

- **`DRD-41`** is superseded, whole. Its properties 2 to 5 continue in properties 2 to 5 above.
- **[`performance-plan.md`](../performance-plan.md) §2 P1 step 4** names the new entry.
- **`DRD-45` property 9** said that no other entry changes. This entry is the exception.
- **`DRD-32`'s first reason holds again.** `DRF-20` closed on the ground that the idle branch of `requestStep` saves work and no allocation. With the array it saves both, so the branch stays, and its comment in `gesture.ts` is correct as written.
