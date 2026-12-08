# An element holds its custom states' set (#634, #627 r0): feature proof

**Files were read at:** `5554ba3dd`, the head of `material-x/held-custom-states-1`, detached in slot `e`, clean, after core and the other packages were built. **Diff reviewed:** `5a751bd06..5554ba3dd`, one commit.

- `packages/core/src/element.ts` adds `readonly #states = this.#internals.states`, with a lint disable comment that gives its reason.
- The witness, `packages/material-x/tests/custom-states-collected.browser.test.ts`.
- The implementer's [report](../../held-custom-states-1/held-custom-states-report.md).

**Governing records:** #627 at r0, `tier:A`, read with `node .scripts/finding.ts 627 r0`. The body names no decision, so with decisions at `5a751bd06` it is the whole contract.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). It asks whether the required property holds, and whether its witness fails when the mechanism breaks. Nothing is repaired. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `5554ba3dd`.**

- **The repair is right.** Holding the set keeps WebKit's reads true: at the head, the probe reads `isPopulated` `true` and the disabled state present after 100 rounds, in WebKit as in Chromium. Without the field, WebKit collects the set and both reads go wrong.
- **The size holds.** Core's `element.js` is 289 B against its 340 B limit, and the built file keeps the field.
- **`verify` run 47920085786 passes on the head,** and the branch merges `main` with no conflict.
- **`reviewer-1`, tier B.** The witness doesn't meet #627's standard of failing _"before the repair on every run"_ for each reading. Each of its two rows misses the field's removal in WebKit in some runs, depending on what else runs. The text-field row passed under the removal in 3 of 3 runs beside `button-disabled-press`. The ripple row passed in 9 of 9 runs of its file alone.

## Scope

**Covered.**

- #627's required property against the diff.
- **The witness file with `button-disabled-press.browser.test.ts` in Chromium, Firefox and WebKit,** at the head and under two mutations.
- **The witness file alone,** in WebKit under the field's removal, 9 runs.
- **A probe of the collection loop,** in WebKit with and without the field, and in Chromium.
- **The built `element.js` and core's `size-limit`.**
- **The merge with `main` at `ac309bf46`.** `git merge-tree` reports no conflict. On the merged tree in Chromium, the two files pass 194 of 194.
- `verify` on the head ([runs](checks/runs.txt), [CI](checks/ci.txt)).

**Not covered.** Safari. CI's WebKit history of _"should start no ripple when pressed"_ after the repair, since three local runs can't show that an intermittent failure is gone.

## The required property

_"Each read of a custom state that material-x's code makes returns whether the element has that state, in each engine, also after the engine has collected an `ElementInternals.states` object that nothing held."_

- **The mechanism.** `ControlledElement` attaches its internals once and now keeps their `states` in a private field for the element's life. `internals()` returns those internals, so every `internals(host).states` returns the held set, the ripple's `isHostDisabled` and `TextFieldCore`'s `isPopulated` included.
  - No other `attachInternals` call exists in the packages' sources.
  - The built `packages/core/element.js` has `#states = this.#internals.states;`, so the bundler kept the unread field.
- **The probe** ([`reviewer-collect-probe`](probes/reviewer-collect-probe.browser.test.ts), [transcript](checks/runs.txt)) runs the witness's own loop and prints its rounds and the reads after it.
  - **At the head:** in WebKit and in Chromium, each `WeakRef` survives 100 rounds, and `isPopulated` is `true`, the disabled state is present and `size` is 1.
  - **With the field removed, in WebKit:** the text field's set went in 11 to 30 rounds in six of six tries, and `isPopulated` read `false` while the field still matched `:state(populated)`. The button's set survived 100 rounds in one try. In the other, it went at round 59 and `has('disabled')` read `false`.
- **Size:** `aube exec size-limit` in `packages/core` gives 289 B Brotli for `element.js`, against a 340 B limit, as the report says.

**Mutations, repeated in the three engines.** Each run covers the witness file and `button-disabled-press.browser`, 194 rows.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: core holds no set (`#states` removed, core rebuilt) | none fail | none fail | 1 fails, in each of 2 runs: the witness's ripple row, 2 animations. **The text-field row passes.** |
| m2: the ripple's `isHostDisabled` reads only the attribute | 19 fail: the witness's ripple row and 18 rows of `button-disabled-press` | the same 19 | the same 19 |

- **m1 passes in Chromium and Firefox** because those engines keep the set. #627's _What happens_ records that, so the difference isn't a finding.
- **m2 shows the ripple row reads the ripple's path** in each engine.
- **The witness file alone, in WebKit under m1, in 9 runs:** the text-field row failed in each run, and the ripple row passed in each.
- **The implementer's record:** with the field removed, _"both rows fail"_ on WebKit's first run. Neither local composition reproduced both failing at once.

## Findings

### `reviewer-1`: each witness row misses the set's collection in WebKit in some runs, depending on what else runs (tier B)

- **Finding.** With core's `#states` removed and the repair otherwise absent, the two witness rows behave differently depending on the run:
  - **Beside `button-disabled-press.browser`, 3 runs:** the text-field row passed every time, and the ripple row failed.
  - **The file alone, 9 runs:** the text-field row failed every time, and the ripple row passed.
  - **The probe** shows why. When the loop ends at its bound of 100 rounds with the `WeakRef` still set, the row reads a set that was never collected and passes. In one try with the field removed, the button's set lasted the 100 rounds. Neither row checks that the collection it stands for happened.
- **Why it is a problem.** #627 requires a witness that _"fails there before the repair on every run, with no repeated runs"_, for each of the two readings it names. `isPopulated` is a public value. The file as a whole failed in each of the 12 runs, but which reading it caught depended on the run. So a regression that brought back an unheld set on only one path would pass in a run like these. An example is code that read `states` through another `ElementInternals`, or one of the two readings alone. The instrument for the tier A property is unsound in that respect.
- **Required property.** In WebKit, without the held set, each of the witness's two readings fails in every run, whether its file runs alone or with others. Or the record states why one row stands for both readings, and the other row's role.
