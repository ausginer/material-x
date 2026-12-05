# `mx-circular-progress-indicator`'s visual baseline in #431: the flat indicator's missing track

**Investigated 2026-12-02 by the reviewer, in slot c, on `material-x/circular-progress-indicator-1`,** for #430, requested by the coordinator on the owner's report.

- **Files read at `ada53d2ba`.**
- **The baseline,** read at #431's `9a628874c`: `tests/progress-indicator/__screenshots__/circular-progress-indicator.visual.browser.test.ts/circular-progress-indicators-chromium-linux.png`.
- **Readings:** [`checks/baselines-431-readings.txt`](../checks/baselines-431-readings.txt).

## Verdict

**The flat indicator draws no track in rows 5, 6 and 7 because those rows are indeterminate, and the contract gives a flat indeterminate indicator no track.**

- **The cause is not the fixture or the capture timing,** and it doesn't depend on the engine.
- **The baseline draws what the record requires.** The component draws it on purpose, with a row and its witness.

**One finding remains: baselines-431-1, tier B.** The element's documentation doesn't say that the flat indicator has no track while indeterminate. It says the opposite in general terms. That is how the image reads as a defect.

## The rows

`FRAMES` in `circular-progress-indicator.visual.browser.test.ts` lays the image out as two columns, the flat indicator and the `wavy` one:

| Row    | Frame                                                      |
| ------ | ---------------------------------------------------------- |
| 1 to 4 | determinate, `value` 0, 0.05, 0.5 and 1, paused at 0 ms    |
| 5 to 7 | indeterminate, no `value`, paused at 500, 2000 and 4000 ms |

## Why the flat indicator has no track there

- **The record:**
  - `repo:RD-82` property 4: _"the flat circular indicator's indeterminate track is transparent and the wavy one's is visible"_. Compose is the base where the sources differ.
  - The plan's _The answer in short_ and `CP-D3` state the same.
  - `CP-T11`: _"the flat indicator draws no track while indeterminate, and the wavy one draws it a gap from each end of the arc."_
  - #384's description defers to the record that the unit plans.
- **The source:** Compose at `acea2f5c1fbe`.
  - `ProgressIndicatorDefaults.circularIndeterminateTrackColor` is `Color.Transparent`. It is the default `trackColor` of both indeterminate `CircularProgressIndicator` overloads.
  - The indeterminate `CircularWavyProgressIndicator` defaults to `WavyProgressIndicatorDefaults.trackColor`, which is `ProgressIndicatorTokens.TrackColor`.
- **The tokens:** `md.comp.progress-indicator` has a single `track.color`, and no token distinguishes an indeterminate track. So the tokens neither give nor remove the track. The difference is the decision's, taken from Compose.
- **The component:** `styles/circular/main.styles.css:113` has `:host(:state(indeterminate):not(:state(wavy))) .track { display: none; }`.
- **The rows:** _should draw no track while flat_ and _should draw the wavy track a gap from each of the arc's ends_ (`circular-progress-indicator.browser.test.ts:670`, `:679`) pass in Chromium, Firefox and WebKit, run one engine at a time.
- **Timing doesn't matter:** each indeterminate frame is paused, and the track rule doesn't depend on the time.

## Findings

### baselines-431-1 — The documentation doesn't say that the flat indicator has no track while indeterminate

- **Tier:** B. A correct integrator can be misled by what the package says.
- **Who fixes it:** the implementer, for the text. Whether the track override should draw a track on a flat indeterminate indicator is a contract question for the architect (below).
- **Current behaviour:**
  - `circular-progress-indicator.mdx` says _"The active indicator and the track are drawn inside it"_ (line 88), and _"`--md-progress-indicator-track-color` overrides … the track's"_ (line 92).
  - Its _Forced colors_ line draws _"the track in `GrayText`"_ (line 84).
  - The JSDoc's `@cssprop --md-progress-indicator-track-color` says _"Overrides the track's color."_
  - Neither the docs nor the JSDoc, including the mdx's list of differences from Material (lines 104–108), says that a flat indicator without `value` draws no track.
  - Because the track has `display: none`, the override and forced colours draw nothing there either.
- **Why it is a problem:** a page that sets the track override, or that reads the page's anatomy, expects a track on every flat indicator. The owner's own reading of #431's image is that misreading.
- **A contract question, routed to the architect:**
  - `RD-82` property 4 says the track is _"transparent"_. In Compose that is a default: a caller's `trackColor` draws a track on an indeterminate indicator.
  - `CP-T11` and the implementation say _"draws no track"_, so the override has no effect.
  - Which of the two the element promises decides whether the fix is the text alone, or the text and the rule.
- **Required property:** the element's documentation states whether a flat indeterminate indicator draws a track, and what the track override does there.

## Scope

**Covered:**

- the fixture's frames;
- `RD-82` property 4, the plan's `CP-D3` and `CP-T11`, and #384;
- Compose's track defaults at `acea2f5c1fbe`;
- the store's track tokens;
- the component's track rule;
- the two track rows in the three engines.

**Not covered:**

- the Material spec page's drawing of a circular indeterminate indicator, which this environment can't read;
- the baseline's other rows, which the owner didn't question.

## Next

- **The baseline can be accepted for this question:** rows 5 to 7 draw what the contract requires.
- **The implementer:** baselines-431-1's text.
- **The architect:** whether the track override applies to a flat indeterminate indicator.
