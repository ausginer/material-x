# PR #364, `RF-160`'s settled input rows: feature proof

**Files were read at:** `5bd916597`, the head of `material-x/visual-input-settle-1` and of PR #364, in slot g. Slot g was used read-only: the probes sat in `packages/material-x/tests/` while they ran and are removed, and its `git status` is clean. **Diff reviewed:** `origin/main...5bd916597`, all of it.

**Governing record:** `RF-160` in [`00-index.md`](../../00-index.md), its required properties 1–4 and its witness, and the implementer's dated note under it. Also `RD-23` for the comparator and `RD-13` for the baselines.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

- **Runs:** in [`checks/`](checks/).
- **Script:** [`probes/zz-review-rf160.browser.test.ts.txt`](probes/zz-review-rf160.browser.test.ts.txt). Pixel counts use the implementer's [`threshold-count.mjs.txt`](../../visual-input-settle-1/probes/threshold-count.mjs.txt).

**Verdict:** the unit meets `RF-160`'s properties 1 to 4, and the witness holds when rerun.

- **All eight rows finish their fixture's shadow-root animations after the input.** In each of the six changed rows, no animation is unfinished anywhere under the fixture when the matcher starts.
- **The witness reproduces the implementer's hashes exactly.**
- **No comparator setting or baseline changes,** and `verify` passes on the head.
- **Nested shadow roots aren't reached.** `settleAnimations` doesn't reach the fixture's nested shadow roots, but none of them has an animation after any of the six inputs. Property 1 holds because of what the fixtures contain, as the observations below explain.

There is one Tier C finding, `reviewer-1`, in a comment. Nothing blocks the merge.

## Scope

- **Read:**
  - The three changed visual files, and the slider's `capture` and its held and focused rows.
  - `settleAnimations`, `nextFrame` and `nextPaint` in `tests/browser.ts`, and the fixture's rule in `tests/support/browser-setup.ts`.
  - The templates of `mx-button`, `mx-checkbox` and `mx-radio`, and the radio's, the ripple's and the elevation's transitions.
  - Every visual test file, for input.
  - The PR's title and description.
- **Ran:**
  - The implementer's witness probe in Chromium, unchanged ([witness](checks/witness-rerun.txt)).
  - My own probe, one engine at a time, in Chromium ([chromium](checks/probe-chromium.txt)), Firefox ([firefox](checks/probe-firefox.txt)) and WebKit ([webkit](checks/probe-webkit.txt)). It does four things:
    - It checks whether a shadow root's `getAnimations()` reports a nested shadow root's animation.
    - For each of the six changed rows, it repeats the row's steps and lists every animation under the fixture. It lists them right after the input, after the row's new settle, and 400 ms after `main`'s steps.
    - It hashes each row's fixture 10 times under the new steps, under `main`'s, and under `main`'s plus 400 ms.
    - It applies eight variants of the settle step, the head and seven mutations, to the radio's focused and hovered rows and the checkbox's focused row.
  - `verify` on the head, read from CI ([CI](checks/ci.txt)).
- **Not run:** the visual rows themselves. Visual tests don't run locally (`test-architecture.md`, _What screenshots prove_), and `RF-160` records that local images differ from the committed baselines because of the environment. The probe repeats each row's steps and reads the fixture with `page.screenshot`, as the implementer's probe does. It doesn't run the matcher's retry loop.
- **Not read:** why Chromium's image of the focus layer depends on how its transition ended (property 4 leaves this open), and touch or pen input, which no visual row uses.

## Property 1: the eight rows

**Each input-driven row settles after its input.**

| Row | Input | Settled after the input by |
| --- | --- | --- |
| button hovered, focused | `userEvent.hover`, `userEvent.tab` | the file's new `settleFixture` |
| checkbox hovered, focused | `userEvent.hover`, `userEvent.tab` | the file's `settleFixture`, called again |
| radio hovered, focused | `userEvent.hover`, `userEvent.tab` | the file's `settleFixture`, called again |
| slider held, focused | `commands.pointerPress`, `userEvent.tab` | `capture`, unchanged |

- **Each step** calls `settleAnimations` on each of the fixture's children, then awaits `nextFrame()`. The new button helper doesn't await `whenFontsReady()`, which the row has already awaited before its input.
- **No other visual row applies input.** Only these four of the eight visual files call `userEvent`, `commands.pointer*` or `focus()`. The top app bar's scrolled row calls `scrollTo` from script, which isn't input, as the `RF-159` review found.
- **What each input starts, read in all three engines with identical results:**

| Row | Animations running right after the input | All in |
| --- | --- | --- |
| button hovered, focused | `opacity` on `.ripple::before`, 15 ms | the button's shadow root |
| checkbox hovered | `background-color` and `opacity` on `.ripple::before`, 15 ms; `check-reveal` already finished | the checkbox's shadow root |
| checkbox focused | `background-color` and `opacity` on `.ripple::before`, 15 ms | the checkbox's shadow root |
| radio hovered | `background-color` and `opacity` on `.ripple::before`, 15 ms | the radio's shadow root |
| radio focused | `color` on `mx-icon.off`, 200 ms; `opacity` on `.ripple::before`, 15 ms | the radio's shadow root |

- **After the new settle, nothing under any of the six fixtures is unfinished**: not in the light tree, not in the child's shadow root, and not in any nested shadow root. So when the matcher starts, no animation runs in the fixture's shadow roots.
- **This answers `RF-160`'s _Not read_ item** about whether the other five rows' inputs start a transition. They do, and each transition lasts 15 ms. Each of those five rows gives one image in 10 under `main`'s steps, the new steps and `main`'s plus 400 ms, in each engine. Only the radio's focused row has a transition that outlasts the screenshot's round trip.

## The witness

**Reproduced exactly** ([witness](checks/witness-rerun.txt)), in Chromium, with the implementer's probe unchanged:

| Variant | Reads | Pixels over 0.01 against `711b664f` |
| --- | --- | --- |
| new steps, no wait | `3377e0b9` x10 | 0 |
| `main`'s steps, no wait | `200fdb08` x8, `50aa540b` x2 | 38, 76 |
| `main`'s steps, 400 ms | `711b664f` x10 | 0 |

My probe repeats the row's own fixture with its `data-testid`, and it gives the same three results ([chromium](checks/probe-chromium.txt)).

## Mutations

Each variant replaces the settle step that comes after the input. The table reads the radio's focused row, which is the witness. The checkbox's focused row and the radio's hovered row give one image in every variant, in every engine, so no mutation is visible on them.

| Variant | Chromium | Firefox | WebKit | Result |
| --- | --- | --- | --- | --- |
| `head` | `3377e0b9` x10, 0 px | `e7979c61` x10 | `0e6cd9da` x10 | — |
| `no-settle`, `main`'s steps | 38, 76 px | 109, 115 px | 114 to 118 px | **killed** in all three |
| `fixture-not-children`: `settleAnimations(fixture)` | 38, 55 px | 109 to 115 px | 107 to 116 px | **killed**: the fixture has no shadow root |
| `document-animations`: `document.getAnimations()` | 38, 55 px | 105 to 115 px | 107 to 114 px | **killed**: the document doesn't report shadow-tree animations, as the helper's JSDoc says |
| `frame-only`: `nextFrame()` alone | 38, 55 px | 105 to 114 px | 107 to 116 px | **killed** |
| `no-frame`: no `nextFrame()` | `3377e0b9` x10 | head's | head's | survives, equivalent (1) |
| `no-await-finished`: `finish()` without awaiting `finished` | `3377e0b9` x10 | head's | head's | survives, equivalent (2) |
| `await-without-finish`: await `finished` without `finish()` | `711b664f` x10, 0 px | head's | head's | survives, meets property 1 by waiting (3) |

Pixel counts in Firefox and WebKit are against that engine's head image.

1. **`no-frame`:** `finish()` applies the end state synchronously, and the screenshot renders a frame of its own. The frame matches the slider's `capture`, and the property doesn't depend on it.
2. **`no-await-finished`:** after `finish()`, the `finished` promise is already resolved, so awaiting it adds only a microtask.
3. **`await-without-finish`:** this variant waits out the 200 ms instead of skipping to the end. No animation runs when the screenshot is taken, so it meets property 1 by another mechanism. In Chromium it gives the natural-end image and not head's: that is `RF-160`'s second dependence, 0 pixels over. In Firefox and WebKit, the finished image and the natural-end image are the same image, so that dependence shows only in Chromium.

**The engines.** The property is observable only in the visual project, which exists only in Chromium, and the contract says why. I repeated the mechanism's mutations in Firefox and WebKit because their mechanism is animation timing. All three engines agree: every killed variant is killed and every surviving one survives. **From the implementer's record:** `main`'s steps against the new steps, in Chromium. That is the `no-settle` row above, reproduced.

## Properties 2 to 4

- **Property 2, no comparator setting changes:** the diff touches no file under `.scripts/` or `.github/` and no `vitest.config.ts`.
- **Property 3, no baseline is expected to change:** the diff commits no image. In `verify` run 46271301439 on `5bd9165978ec8079239a21a34f27ffbd9849b674`, the `chromium` job passes the four visual files against their current baselines: checkbox 5, button 7, slider 10 and radio 4 rows ([CI](checks/ci.txt)). The job ran on an AMD EPYC 9V74.
- **Property 4, identical rasters aren't required:** `3377e0b9` and `711b664f` are 0 pixels over the threshold, with a worst delta of 2.0 against a limit of 3.52.
- **`firefox` and `webkit` pass** in the same run, with 139 files passed and 1 skipped in each. They run none of the affected files, because they have no visual project.

## Findings

| Id | Tier | Blocks | Owner | Claim |
| --- | --- | --- | --- | --- |
| reviewer-1 | C | no | implementer | The radio's `settleFixture` comment says that hover starts the icon's colour transition and the focus layer's opacity transition. Hover starts neither of them. |

### reviewer-1: the radio's `settleFixture` comment names transitions that hover doesn't start

- **Observed:** `radio.visual.browser.test.ts`'s comment on `settleFixture` reads _"again after the input, whose focus or hover starts the icon's color transition and the focus layer's opacity transition."_
- **What the probe reads, in all three engines:**
  - Hovering the checked radio starts `background-color` and `opacity` on `.ripple::before`, 15 ms each. That is the hover layer. It starts no `color` transition on either icon.
  - The colour transition on `mx-icon.off` and the focus layer's `opacity` start only on Tab.
- **Why it matters:** the comment replaces one that `RF-160` lists among its reasons: _"the end state applies even with transitions suppressed"_, which was wrong about the radio's transitions. The new comment is still wrong about what hover starts. It changes no row and no image.
- **Tier:** C. It is internal, and no instrument depends on it.
- **Required property:** the comment describes the transitions that each input starts as they are.

## Observations

- **Nested shadow roots aren't reached, and none of them animates.**
  - `settleAnimations` reads `element.shadowRoot.getAnimations()`. In all three engines, the probe's synthetic case shows that this call doesn't report an animation inside a nested shadow root. Neither do `document.getAnimations()` and the host's `getAnimations({ subtree: true })`. Only the nested root's own `getAnimations()` reports it.
  - The fixtures' nested shadow roots are `mx-icon`'s: one in the checkbox and two in the radio. `mx-icon`'s template is a `<slot>`, and its styles declare no transition or animation. No nested root has an animation after any of the six inputs, in any engine.
  - The transitions that the inputs start are on elements of the child's own shadow root, `mx-icon.off` and `.ripple::before`, and that root is reached.
  - Hosts and slotted light-tree elements are covered by the fixture's `animation: none !important; transition: none !important`. An important declaration from the outer tree wins over a normal one from a shadow tree, so the elevation's `:host` transition doesn't run on the elevated button's hover. The probe finds no animation in the light tree.
  - So property 1 holds because of what the fixtures contain. A transition or animation added inside a nested shadow root, such as `mx-icon`'s, wouldn't be finished by this step, and the row would again depend on when the screenshot is taken.
  - The helpers' comments say _"each … shadow root"_, which is accurate. This isn't a defect today, and I record it as a limit of the mechanism.
- **Five of the six changed rows can't show the change.** Their only transitions last 15 ms, so `main`'s steps already give the settled image in all three engines. For them, the property is read from the inventory, not from a raster.

## Queue

- **#347** closes with #364 (`Closes #347` in the description).
- **The PR's description** matches the diff and this reading. It has no session link and no bare `@name`. It has no `record-baselines` label. That is consistent, because no baseline is expected to change and CI passes against the current ones.
- **`RF-160`'s status** still reads _"open, ready"_. The register's merged findings close _"at its merge"_, as `RF-159` does on `main`, so that closure is owed before the merge, by the implementer.
- **Owed before the merge:** `reviewer-1`, if the owner wants it fixed before merging, and the closure of `RF-160`'s status.
