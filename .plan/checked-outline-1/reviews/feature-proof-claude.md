# A checked outlined switch button draws no outline (#403 r0) — feature proof

**Files were read at:** `510a66239` (`material-x/checked-outline-1`, the head of #405, detached in slot g, equal to `origin`). **Diff reviewed:** `9bcd1a36d`, the merge base with `main`, to `510a66239`.

**Governing records:**

- #403 at revision 0, tier A, read with `node .scripts/finding.ts 403 r0`: properties 1 and 2 and their witnesses. The body names no decision and no plan.
- #400, through #403's property 2, as the [#402 recheck](../../outline-width-1/reviews/recheck-claude.md) left it: the 35 rows of `outline-width.spec`.
- The unit's record: [`checked-outline-report.md`](../checked-outline-report.md) and its `checks/`.

**Lens:** feature proof. I read each claim below myself or ran it, and each run is saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §7). I repaired nothing and amended no record. I reverted each mutation, and the tracked tree was clean after each revert. The two probes were untracked. They are saved as [`probes/review-probe-403.spec.browser.test.ts.txt`](probes/review-probe-403.spec.browser.test.ts.txt) and [`probes/visual-ring-diff.mjs.txt`](probes/visual-ring-diff.mjs.txt), and I removed the test probe from the tree.

**Verdict: the implementation meets #403 r0.** Properties 1 and 2 hold in Chromium, Firefox and WebKit. The witness reproduces in the three engines. Each mechanism that the properties depend on is caught in the three engines. `verify` passed on `dd41d86c3`, the last commit before the head that changed source or tests. **One Tier B finding:** the visual baseline that draws a checked outlined switch still shows the ring that this unit removes, and the comparator can't see the difference. It is a property of the repository's comparator, so I route it to the architect. **One Tier C record finding.**

## Scope

**Covered:**

- The diff: `outlined/tokens.ts` (one declaration), 20 rows and two helpers in `outline-width.spec`, and line 72 of `spec-consistency.md`.
- The compiled outlined styles at the head, rendered with tproc from `outlined/tokens.ts` and `utils.ts`. The switch package's `:host(:state(outlined):state(checked))` rule sets `--_outline-color: transparent`. It comes after the switch package's `:hover`, `:focus-within`, `:active` and `:disabled` rules, which set `outline-variant` at the same specificity, so it wins over them. No other sheet that the switch elements adopt (`default/switch`, `size/switch`, `icon/main`, `icon/switch`) declares `--_outline-color`. `.host` paints the container as its own `background-color`, with `all: unset`, so `background-clip` is `border-box`.
- The affected files, unmutated, in Chromium: the 16 tracked test files in `tests/button/` and `tests/button-group/` without the visual one, and `tests/axe.browser.test.ts`. 575 of 575 pass ([§1](checks/feature-proof-checks.txt)). In Firefox and WebKit, I read them from CI ([§6](checks/feature-proof-checks.txt)).
- The witness and two mutations in the three engines ([§2–§4](checks/feature-proof-checks.txt)), and a probe of the states that the rows don't draw, in the three engines ([§5](checks/feature-proof-checks.txt)).
- The visual row that draws a checked outlined switch, its committed baseline, and the comparator ([§7](checks/feature-proof-checks.txt)), as the coordinator asked.
- The implementer's claims in the report, and the size comment on #405.

**Not covered:**

- The rest of the suite. That is CI's: run 46677152486 passed on `dd41d86c3`. Run 46680239112 on `510a66239` was still in progress when I wrote this, with `webkit` passed. `510a66239` changes only `spec-consistency.md`.
- Format, lint and typecheck: CI's `static` job passed on `dd41d86c3`.
- Forced colours, which #403 excludes and #240 covers. A pressed (`:active`) checked switch, which no probe drew. Its rule has the same specificity as the hover and focus rules and comes before the checked rule, as they do.
- Material's references beyond the finding's _Evidence_.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| 1. Outside forced colours, with `color="outlined"`, at each `size` (none means small), a checked `mx-switch-button` and `mx-switch-icon-button` draw no outline, and the border box has the same width and height checked and unchecked | **Holds.** The border keeps the size's width (1/1/1/2/3px) and is `rgba(0, 0, 0, 0)`, and the `inverse-surface` background fills the border box. 20 rows pass in each engine: 10 find no side whose border shows another colour, and 10 find the checked border box equal to the unchecked one | Chromium locally ([§1](checks/feature-proof-checks.txt)). Firefox and WebKit: run 46677152486, `outline-width.spec` 55 of 55 ([§6](checks/feature-proof-checks.txt)) |
| 1, in the states that the rows don't draw | **Holds** when hovered, keyboard-focused, disabled, and checked after the element rendered, once its transitions end, at the five sizes, in the three engines | [§5](checks/feature-proof-checks.txt). See the Firefox note below |
| 1's witness: a row per element and size, which today fails in Chromium with an `outline-variant` border | **Reproduces, in the three engines.** Without `'outline.color': 'transparent'`, the 10 _no outline_ rows fail, each with all four sides in `rgb(194, 202, 178)` at 1, 1, 1, 2 or 3px. The other 45 rows pass | [§2](checks/feature-proof-checks.txt) |
| 2. Unchecked, the same elements draw #400's border | **Holds.** #400's 35 rows, which draw unchecked elements, pass in the three engines, and the fix changes only the `selected.default` state | [§1](checks/feature-proof-checks.txt), [§6](checks/feature-proof-checks.txt) |

**The witness's shape.** #403 describes one row per element and size, with the size comparison as a second assertion, and says that each row fails today. The implementation makes the size comparison a row of its own. Those 10 rows pass before the fix, because the border had the same width then. The _no outline_ rows carry the witness's failure, and the size rows catch a fix that removes the border's width ([§3](checks/feature-proof-checks.txt)). The evidence is the same as the described shape, so this isn't a finding.

**Firefox, after a dynamic change.** When `checked` is set after the element rendered and its transitions are finished, Firefox reports a border-box width about 0.00002px narrower than an unchecked element's, at no size and xsmall. A filled switch, which has no border, shows the same difference ([§5](checks/feature-proof-checks.txt), the control). So the difference doesn't come from the outline or from this unit. It is far below one of Firefox's layout units (1/60px), and the rows, which set `checked` before the first layout, pass in Firefox. This isn't a finding.

## Mutations

**Repeated in the three engines.** Each engine has the same result.

- **`witness`:** the outlined switch package no longer sets `outline.color: transparent` when selected. This removes the mechanism of property 1's first half. The 10 _no outline_ rows fail ([§2](checks/feature-proof-checks.txt)).
- **`zero-width`:** a checked outlined switch draws a border of width 0, the other way to remove the outline. This removes the mechanism of property 1's second half. The 10 size rows fail, each 2, 4 or 6px smaller in width and height, and the _no outline_ rows pass ([§3](checks/feature-proof-checks.txt)).
- **`clip`:** a checked outlined switch clips its background at the padding box. This removes the mechanism by which the container fills the transparent border. The 10 _no outline_ rows fail with transparent sides that the background doesn't fill ([§4](checks/feature-proof-checks.txt)).

Hover, focus and the disabled state are on the list of mechanisms that engines implement differently, so the probe drew them in the three engines rather than a mutation. No mutation is caught in one engine and missed in another.

**Read from the implementer's record:** none. The report records the witness before and after, and no mutation.

## The implementer's claims

| Claim (`checked-outline-report.md`) | Reading |
| --- | --- |
| Before the fix, the 10 _no outline_ rows fail with all four sides in `rgb(194, 202, 178)` at 1/1/1/2/3px, and the 10 size rows and #400's 35 rows pass | **Confirmed**, and also in Firefox and WebKit ([§2](checks/feature-proof-checks.txt)) |
| After the fix, 55 of 55 pass, and the button directory's tests pass | **Confirmed** in Chromium ([§1](checks/feature-proof-checks.txt)), and in run 46677152486 for Firefox and WebKit ([§6](checks/feature-proof-checks.txt)) |
| A border of width 0 would shrink the box by twice the width | **Confirmed** by `zero-width` ([§3](checks/feature-proof-checks.txt)) |
| The switch variant matrix draws a checked outlined switch button, _so its baseline changes_ | **The row draws it, but the baseline didn't change.** See [reviewer-1](#reviewer-1--tier-b-the-switch-variant-baseline-still-shows-the-ring-and-the-comparator-cant-see-it) |
| Size: `complete` 29640 → 29689 B Brotli (+49), `switch-button` +4, `switch-icon-button` 0 | **Confirmed** from the size comment on #405 |
| _Not covered:_ `spec-consistency.md` line 72 still says 1px, and this unit doesn't change it | **Stale:** `510a66239` changes that line. See [reviewer-2](#reviewer-2--tier-c-the-report-is-stale-about-spec-consistencymd-and-doesnt-name-the-head) |

`spec-consistency.md:72` now says that the outlined border is `outline-variant` at the size's width, 1px at XS, S and M, 2px at L and 3px at XL, and that a checked outlined switch button draws no visible outline. That agrees with the tokens and with the rows.

## Findings

### reviewer-1 — Tier B: the switch-variant baseline still shows the ring, and the comparator can't see it

- **Current behaviour:** `button.visual.browser.test.ts`'s _should match the switch variant matrix_ draws an unchecked and a checked switch per colour. Its committed baseline, `button-switch-variants-chromium-linux.png`, last changed in `0cac74e57`, draws the checked outlined switch with a 1px `#c2cab2` (`outline-variant`) ring around its `#2e3227` (`inverse-surface`) container. After `dd41d86c3`, the component draws that ring transparent over the container. In `verify` run 46677152486 the row passed against the old baseline. In the baselines run 46677153267 it passed again, so `--update` rewrote nothing and the workflow proposed nothing. #405's baseline stays the same, and the report says that it changes.
- **Why it is a problem:** `test-architecture.md` (_What screenshots prove — and don't_) says that a baseline is the approved rendering, which must not change without the owner's review. Here the rendering changed. The baseline still shows the rendering that #403 calls a defect, and the owner reviews no image. The same section says that the comparator excludes antialiased pixels. A 1px line between two contrasting areas meets that test, so a change of its colour is invisible to the visual project. A border's colour, a divider or a focus ring is that kind of line. This is an instrument that the repository relies on and that is unsound for this kind of change, which is Tier B. The unit followed the process: the label was added, and the workflow ran and removed it.
- **Evidence:** [§7](checks/feature-proof-checks.txt). In the baseline, column x=676 has `#c2cab2` at y=16 and y=55, and `#2e3227` between them except where it crosses the label. The [probe](probes/visual-ring-diff.mjs.txt) runs Vitest's comparator (`@blazediff/core`'s `diff`) at the visual project's options (`threshold: 0.01` from `.scripts/vitest-config.ts`, `includeAA` at its default `false`). It compares the baseline with a copy whose 136 `#c2cab2` pixels of that switch are `#2e3227`, and finds **0** mismatched pixels. With `includeAA: true`, it finds 136. The probe recolours only the ring's straight pixels, so it estimates what the runner draws and isn't a recording of it.
- **Required property:** a visual row's committed baseline shows what the component draws at the reviewed head, and a change of a 1px border's colour between contrasting areas is either visible to the comparator or reviewed by the owner in another way.
- **Routing:** the architect. This is about the visual project's comparator and the recording policy (`repo:RD-13`, `repo:RD-23`), not about #403's properties, which hold. The architect decides whether this pull request waits for it.

### reviewer-2 — Tier C: the report is stale about `spec-consistency.md` and doesn't name the head

- **Current behaviour:** the report's _Not covered_ says that `spec-consistency.md` line 72 still says 1px and that this unit doesn't change it. `510a66239` changes that line. The report names no head and no `verify` state. It says only that Firefox and WebKit are read from a `verify` run that it doesn't wait for.
- **Why it is a problem:** `handoff.md` (_Record the handoff_) asks that a unit with a pull request names its head and `verify`'s state, pending or its result. A reader of the record would conclude that the line is still wrong.
- **Evidence:** `git show --stat 510a66239`. The report at `510a66239`, _Witness readings_ and _Not covered_.
- **Required property:** the unit's record describes the unit at its head, including that head and `verify`'s state there.
- **Consequence:** none for a consumer.

## Next

The architect: a ruling on `reviewer-1`, then the acceptance of #403 at `510a66239`, or at this record's commit, revision 0, once `verify` passes on `510a66239` (run 46680239112 was in progress). `reviewer-2` goes to the implementer. This record's commit is `[noci]`.
