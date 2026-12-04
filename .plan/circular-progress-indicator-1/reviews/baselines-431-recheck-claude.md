# `mx-circular-progress-indicator`: recheck of `baselines-431-1`, the flat indeterminate track

**Rechecked 2026-12-02 by the reviewer, in slot c, on `material-x/circular-progress-indicator-1`,** for #430, requested by the coordinator.

- **Files read at `18088fa09`.** The diff is `d6d7e1a4d..18088fa09`: `55aec6ff1` (the documentation and two `CP-T11` rows), `b14187dad` (the witness and the report) and `18088fa09` (`RD-88`'s status).
- **The finding:** `baselines-431-1` in the [review of #431's baselines](baselines-431-claude.md).
- **The ruling it implements:** by the architect at `1b1371ed8`. That ruling is `RD-88`'s amendment of 2026-12-02 (properties 3 and 5), the rewording of `RD-82` property 4, and the plan's [ruling on the flat indeterminate track](../circular-progress-indicator-plan.md#ruling-on-the-flat-indeterminate-track). The contract is _"draws no track"_.
- **Readings:** [`checks/baselines-431-recheck-checks.txt`](checks/baselines-431-recheck-checks.txt) and [`checks/baselines-431-recheck-mutations.md`](checks/baselines-431-recheck-mutations.md).

## Verdict

**`baselines-431-1` is repaired.** The element's documentation and JSDoc now say that a flat indicator without `value` draws no track. They also say that neither the track's override nor forced colours draws one there. `CP-T11` reads both cases, and each case's witness fails its row in every engine that runs the row.

**No new finding.**

**`verify` on `18088fa09` is pending:** run 46958169048. When this record was written, `static`, `docs` and `measurements` had passed, and the `chromium`, `firefox` and `webkit` jobs were still running. Until that run passes, this recheck gives no verdict for Firefox and WebKit on the unmutated rows. The reviewer's local runs in those engines are below.

## The text against the ruling

The ruling lists six changes. Each is at `18088fa09`:

| The ruling asks | At `18088fa09` |
| --- | --- |
| _Anatomy_ says that a flat indicator without `value` draws no track | `circular-progress-indicator.mdx:89`: _"A flat indicator without `value` draws no track. A `wavy` one draws its track."_ |
| _Theming_ says that the track's override changes nothing on that indicator | `:93`: _"A flat indicator without `value` has no track, so the track's override changes nothing on it."_ |
| _Forced colors_ draws the track in `GrayText` where a track is drawn | `:84`: _"the track, where one is drawn, in `GrayText`"_ |
| The deltas: Compose's flat indeterminate track is transparent by default and a caller can colour it, and the override draws none here | `:110`: both halves |
| `@cssprop --md-progress-indicator-track-color` says that a flat indicator without `value` draws no track | `circular-progress-indicator.ts:70–71` |
| `CP-T11` gains the override's case and the forced-colours case, with its witness | the two rows and `track-ruling.mutations.ts`, below |

- **_Without `value`_ matches the element's own term.** The JSDoc's `@cssstate indeterminate` reads _"The indicator has no `value`"_. `ProgressIndicatorCore.ts:36` sets `indeterminate` only for `value === null`.
- **The page doesn't say _transparent_ about this element's track anywhere.** _Transparent_ appears once, in the delta, and there it describes Compose.
- **The code doesn't change,** as the ruling says. `main.styles.css`'s `display: none` on the flat indeterminate track is the same as at `d6d7e1a4d`.
- **`RD-88`'s status** keeps _"**Unimplemented** in the element's documentation, which #430 updates"_ and adds _"**Implemented** by #430"_ after it. That is `RD-68` property 2's form.

## The rows

Both are in `circular-progress-indicator.browser.test.ts`, under _indeterminate track_:

- **_should draw no track in --md-progress-indicator-track-color while flat_:**
  - The row sets the override to `rgb(0, 160, 0)`, which is neither the arc's nor the track's fixture colour.
  - It pauses the retreat at 0 ms. It then counts the points of the flat track's circle, one per degree, that are painted in that colour, with `countPainted` (`circle.ts:181`), and expects 0.
- **_should draw no track in GrayText while flat under forced colors_:**
  - The row sets forced colours with `commands.emulateForcedColors` and resets them when it finishes.
  - It counts the points that are painted in the resolved `GrayText`, and expects 0.
- **The forced-colours row skips WebKit, and says why:** _"Playwright emulates forced colors in Chromium and Firefox, not WebKit."_ That reason is `CP-D6`'s third bullet, which the amended `CP-T11` cites. The spec file's `forced colors` block gives the same reason. The witness file restricts the forced-colours mutation to `['chromium', 'firefox']` with the same comment.

## The witness, in the three engines

`track-ruling.mutations.ts` at `18088fa09`, run with `@ydinjs/mutator` once per engine. Both mutations are in the `mechanism` group, so this recheck repeats both of them in the three engines:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The flat indeterminate track is drawn in the override, as a Compose caller's `trackColor` draws it | fails _should draw no track while flat_ and the override's row | the same | the same |
| `display: none` held back under forced colours | fails the forced-colours row alone | the same | not run: the row skips WebKit |

- **Unmutated:** 51 rows in Chromium and Firefox. In WebKit, 50 ran and 1 was skipped, the forced-colours row.
- **Every outcome is as expected,** and no mutation differs between the engines that run it.
- **No other mutation was in scope.** The remediation adds rows to existing behaviour and changes no mechanism, so the implementer's Chromium record has no further mutation for this recheck to read.

## Scope

**Covered:**

- the diff `d6d7e1a4d..18088fa09` against the ruling at `1b1371ed8`;
- the mdx and JSDoc text;
- the two new rows and `countPainted`;
- the witness file in the three engines;
- the behaviour, spec and accessibility files unmutated in Chromium (90 rows);
- `lint`, `fmt-check` and `typecheck` on the changed TypeScript;
- `RD-88`'s status sentence.

**Not covered:**

- the visual file, which is CI's;
- the generated API reference as Storybook renders it, which comes from the JSDoc and wasn't built here;
- CI's `firefox` and `webkit` jobs on `18088fa09`, which are pending.

## Next

- **The coordinator:** read run 46958169048. The recheck has no open finding. Acceptance waits for that run to pass on `18088fa09`.
