# Rows that read a hand-named token through `effective` — plan

Written by an architect on 2026-12-01, on the coordinator's task for #389, on `repo/by-name-token-rows-2` from `origin/main` at `b065504db`. It plans the implementation of [`repo:RD-85`](../decisions/RD-85.md) property 5 and mints no decision: RD-85 settles what the rows compare with, and leaves the bridge request's shape to the implementer.

## The answer in short

- **One unit, medium:** the bridge gains composite names, and the 28 reads in eight spec files change to compare with the Material token that their requirement names. No production source changes, and no row's drawn value changes.
- **Each row's binding names its token,** and the token is the one the package names today, except the checkbox's icon row, which names `md.comp.checkbox.selected.icon.color` ([BN-2](#bn-2--the-rows)).
- **The witness is a mutation per named token:** each one, replaced in the package by a Material token that draws a different value, fails the rows that read it on the drawn value. `reads.sh` then reports no by-name read.
- **RD-85's probe couldn't run from the record,** because git ignores the `reads.patch` it applied. This branch commits it as `reads.diff` and re-reads at `origin/main` ([reading 1](#readings)).

## Readings

Taken on 2026-12-01 at `origin/main` `b065504db`, in Chromium.

1. **RD-85's probe, repaired.** `.gitignore` ignores `*.patch`, so `reads.sh`'s `reads.patch` was never committed, and the script failed on `git apply` from any checkout. The record's other probe diffs are `.diff` files. This branch writes [`reads.diff`](../by-name-rows-1/probes/reads.diff), which logs each `resolveTokenContract` request with its test file when `BY_NAME_READS` names a file, and points `reads.sh` at it. The repair changes no text of RD-85.
2. **The reads,** re-run with the repaired probe: [`checks/by-name.txt`](checks/by-name.txt). The same 28 reads as RD-85's reading, in the same eight files; the spec project passes with 1573 tests.
3. **The bridge throws on a composite name.** `resolveMaterialTokens` calls `resolveSet({ [name]: name })`. For a name whose value is a composite, `resolveSet` returns the sub-tokens under `<name>.<sub>` and no entry under `<name>`, so the bridge's check reports _"Unknown Material token"_. A package's `append` of the same name gives the same sub-paths under its own path: `title.font.font-size` and the rest, as reading 2 shows.
4. **Rows read by-name and selected tokens in one request.** The FAB's elevation rows read `elevation.default` with `container.shadow-color`, and the slider's disabled color rows read `stop-indicator.*` with the handle's and tracks' tokens. Each such request splits: the by-name token from `resolveMaterialTokens`, the rest from `resolveTokenContract` as today.

## BN-1 — The bridge

`resolveMaterialTokens` gives a row each sub-token of a composite name. Its request's shape is the implementer's (RD-85). It holds these properties:

1. **A row can name a sub-token** of a composite, such as `font-size` of `md.comp.app-bar.small.title.font`, and gets the value that a package's `append` of that name gives at the same sub-path, in the same form.
2. **A name the store doesn't have still throws,** and so does a sub-token that the composite doesn't have. A missing value is never `undefined` in the response.
3. **A non-composite name resolves as today,** so the checkbox rows of `repo:RF-157` don't change.

**Its proof** is in `tests/support/visual-contracts.node.test.ts`: a composite's sub-token resolves and equals what a package that appends the same name gives at that sub-path, built in the test from tproc and not from a production package; an unknown composite sub-token throws; the existing two cases still pass.

## BN-2 — The rows

Each read in [reading 2](#readings) compares with the token below, through `resolveMaterialTokens`, and no longer through `resolveTokenContract`. The row's binding names the token, in the spec file or its fixtures, as the implementer prefers. Each row keeps its observation and its normalization. A value that the package's `adjustTokens` rewrite is mapped by the row, as the skill's §Normalization says: the button group's outer corner resolves to `full` through the bridge, where the package's effective value is `var(--_shape-full)`, and the row draws either as half the button's height, as `expectedRadius` does for the second today.

| Spec file under `packages/material-x/tests/` | Read, at its contract and state | Token the binding names |
| --- | --- | --- |
| `button-group/button-group.spec.browser.test.ts` | `outer-corner.corner-size`, `button-group.connected.<size>`, `selected`, five sizes | `md.comp.button-group.connected.<size>.container.shape` |
| `checkbox/checkbox.spec.browser.test.ts` | `outline.width`, `checkbox.default`, `default` | `md.comp.checkbox.unselected.outline.width` |
| ″ | `outline.color`, same | `md.comp.checkbox.unselected.outline.color` |
| ″ | `icon.color`, same | `md.comp.checkbox.selected.icon.color` |
| `core/elevation.spec.browser.test.ts` | `elevation.default`, `fab.color.default`, `default` | `md.comp.fab.tertiary.container.elevation` |
| ″ | `shadow.color`, `list-item.default`, `default` | `md.comp.list.reorder.list-item.shadow-color` |
| `list/list-item.spec.browser.test.ts` | `opacity`, `list-item.default`, `disabled` | `md.comp.list.list-item.disabled.label-text.opacity` |
| `select/select.spec.browser.test.ts` | `menu.list-item.state-layer.color`, `select.<variant>.menu`, `default` | `md.comp.<variant>-select.menu.list-item.label-text.color` |
| ″ | `menu.list-item.<state>.state-layer.opacity`, same, for hover, focus and pressed | `md.sys.state.<state>.state-layer-opacity` |
| `slider/slider.spec.browser.test.ts` | `stop-indicator.color`, `slider.default`, `disabled` | `md.comp.slider.disabled.inactive.stop-indicator.container.color` |
| ″ | `stop-indicator.opacity`, same | `md.comp.slider.disabled.handle.opacity` |
| `text-field/text-field.spec.browser.test.ts` | `active-indicator.thickness`, `text-field.default`, `default` | `md.comp.filled-text-field.active-indicator.height` |
| `top-app-bar/top-app-bar.spec.browser.test.ts` | `container.height`, `top-app-bar.default`, `default` | `md.comp.app-bar.small.container.height` |
| ″ | `title.font.<sub>`, same, for `font-name`, `font-size`, `font-weight`, `line-height` and `font-tracking` | `<sub>` of `md.comp.app-bar.small.title.font` |

**Why these tokens.** RD-85 takes the token that the package names today as the requirement, unless a record names another for that state and part. This plan is that record for one row:

- **The checkbox's icon row names `md.comp.checkbox.selected.icon.color`.** It observes a resting checkbox's icon. The package's `default` state names `md.comp.checkbox.selected.pressed.icon.color` for it, the pressed state's token, and Material's token for a resting selected icon is `selected.icon.color`. Both are on-primary in the store, so the row passes today and the drawn value doesn't change. Whether the package should name the resting token is not this unit's: it changes no drawn value, and the row now fails if the package's naming draws another color.
- **The slider's stop-indicator opacity keeps `md.comp.slider.disabled.handle.opacity`.** The package's comment records why: the stop indicator's own disabled opacity is deprecated. No record names another token.
- **Every other row keeps the package's token.** No record names another for its state and part.

## The unit

**Files:** `tests/support/visual-contracts.node.ts` and its node test, and the eight spec files above. No production source, story, page or record other than this plan's `checks/` and RD-85's status sentence changes. The rows' screenshots don't change, so the pull request opens without `record-baselines`.

**Proofs before the pull request opens,** in Chromium, saved under `.plan/by-name-rows-2/checks/`:

1. **The spec and node projects pass:** `aube exec just test-spec` and the bridge's node test.
2. **No by-name read remains:** `.plan/by-name-rows-1/probes/reads.sh <out>` reports `by-name: 0`. It logs only `resolveTokenContract` requests, so a row that reads through `resolveMaterialTokens` doesn't appear.
3. **Each named token is witnessed.** For each distinct token in [BN-2](#bn-2--the-rows), replace it in the production package's `tokens.ts`, in the working tree, by another Material token that draws a different value in the fixture, and run the spec file: the rows that read it fail on the drawn value, and none fails by a throw of the bridge. Then revert. One mutation of a template covers its instances: the button group's five sizes and the select's two variants. The top app bar's `title.font` takes another typescale whose every sub-token differs. A sub-token that no other Material typescale draws differently in the fixture, which may be `font-name`, is recorded as undiscriminated with the reason, and isn't claimed. Save each mutation's diff and the failing rows' names.

**RD-85's status sentence** gets _"Property 5 is **implemented** by #N"_ in a commit after the pull request opens, as `documentation.md` §6 says.

**The pull request** says `Closes #389`.

## Not in this unit

**Six more reads compare a hand-named Material token through `effective`,** and RD-85's property 1 doesn't define them as by-name, because no `append` names them: list-item's three reads of `focus.default`, whose package names its tokens in the object that `t.set` takes, and the slider's three focus reads, whose package appends the focus package's `effective`. The reading is #390's, on `repo/by-hand-rows-1`, whose decision covers them. They change with #390's rows, not here, so that this unit implements RD-85 property 5 as it stands.

## Risks

- **A replacement token that draws the same value** in the fixture proves nothing. The witness picks one that differs, and records the two drawn values.
- **A row that now reads a by-name token and a selected one** reads two sources, so a rewrite that leaves one request reading both through `effective` keeps the by-name read. Proof 2 catches it.
