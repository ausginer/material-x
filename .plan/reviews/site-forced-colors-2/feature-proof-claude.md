# PR #1048, the site's seed swatches and status glyphs in forced colours: feature proof

**Files were read at:** `5f31de8db`, the head of `repo/site-forced-colors-2` and of PR #1048, in slot h. **Change reviewed:** against `main`, from `ed738f7f7`.

**Governing records:** #1042 r1, and [`repo:RD-169`](../../decisions/RD-169.md) property 6.

**Lens:** feature proof.

**Verdict: accepted at `5f31de8db`, with one finding for the architect to rule on.** Property 1 and `repo:RD-169` property 6 hold. Property 2 holds at rest, and as its witness reads it. With the pointer or the keyboard on the chosen green seed, in the dark scheme, its tick has 2.9:1 and not 3:1. `verify` run `51377456602` passes on this head.

## Scope

- **Read:** the diff of the two styles and the two test files, the places that draw a `.glyph`, and the implementer's [record](../../site-forced-colors-2/README.md).
- **Chromium 158, locally:** the test files that the unit changes, and those that test the source it changes: `picker`, `roadmap`, `components` and `home`. 372 of 372 rows pass, 16 of them #1042's.
- **Firefox and WebKit, from `verify` run `51377456602`:** the same four files pass. In Firefox the 16 new rows run and pass. In WebKit they are skipped, 10 in `picker` and 6 in `roadmap`, because Playwright doesn't emulate forced colours there.
- **Firefox 159, locally:** the 16 new rows, which pass, the mutations and the probes.
- **Mutations repeated, in Chromium and Firefox:** all eight of the record. **Read from the implementer's record alone:** none. WebKit has no run of them, because it skips the rows.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** forced colours in WebKit, and Windows' own contrast themes. Firefox's emulation gives the same white page in both schemes, so its dark rows repeat its light ones, and only Chromium read a black page.

Other sessions ran tests in the container at the same time. The [readings](checks/readings.txt), the [mutations](checks/mutations.txt) and the [probes](probes/) are beside this report.

## The properties

| Property | What is drawn, in both engines | Result |
| --- | --- | --- |
| #1042, 1 | Each swatch has its seed's exact colour, in Home's bar and in the popover, whichever seed is chosen | holds |
| #1042, 2: the tick | White on the chosen swatch alone. At rest, 3.20:1 on green, 3.46:1 on coral, 4.50:1 on blue and 4.58:1 on violet | holds at rest; see the finding |
| `repo:RD-169`, 6 | One glyph drawn in each status differs in at least 105 of 400 pixels for each pair, and in at least 60 of 256 on a tile | holds |
| No change outside forced colours | Home's bar, the map on Home and on `/roadmap/`, its legend and a tile have the same pixels with `main`'s two styles | holds |

**Cases that no row reads,** which also hold:

- **The site's own scheme against the system's.** With the site set to dark on a light system, and the reverse, the glyphs keep the colour of the text beside them.
- **The keyboard's focus.** The ring around a swatch is drawn in the visitor's text colour.

## With S7

The head merges with `repo/site-publish-1` at `8a95e0281` without a conflict, and with `main` at `a1e07895d`. On a build of the merge with S7, the map shows 30 available components, 5 in progress and 1 not started. The five are drawn half filled, on Home, on `/roadmap/` and on the Components page's tiles, in both engines. The 16 rows pass on that build in both.

## The mutations

Each fails the same rows in Chromium and in Firefox, and they are the rows that the record names. The number is the failed rows of 16.

| Mutation                                 | Failed rows |
| ---------------------------------------- | ----------- |
| No `forced-color-adjust` on the swatch   | 6           |
| `forced-color-adjust` on the shape alone | 2           |
| The check shown on every swatch          | 4           |
| The check in its seed's colour           | 4           |
| No rule for the glyph                    | 4           |
| No `forced-color-adjust` on the glyph    | 2           |
| No `CanvasText` for the primary colour   | 2           |
| No `CanvasText` for the outline colour   | 2           |

Firefox also paints the page's background behind the check when only the shape is exempt, so row B is needed in both engines.

## Findings

### Finding feature-1: the tick on the green seed is under 3:1 while the swatch is hovered, focused or pressed, in the dark scheme

**Tier A, small. For the architect: does property 2 cover a swatch's state layer?**

- **Contract:** #1042 property 2, that in forced colours the chosen seed's tick has _"a contrast of at least 3:1"_ on its swatch. It names no state.
- **Current behavior:** the state layer lies over the seed and under the tick. In the dark scheme it is light, so it brings the seed nearer to white. The tick on green goes from 3.20:1 at rest to 2.98:1 under the pointer, and 2.94:1 when pressed or chosen with the arrow keys. The other three seeds stay at 3.18:1 or more, and in the light scheme the layer raises every contrast.
- **Why it is a problem:** a visitor who chooses green with the arrow keys has the focus on it, so they see the lower contrast for as long as it stays there. The tick can still be seen.
- **Evidence:** [`contrast.ts`](probes/contrast.ts.txt) reads the drawn pixel beside the tick. Chromium shows it with forced colours on and off, with the same values. Firefox shows it only with them off, at 2.98:1 and 2.91:1, because its emulation has no dark page. Row C passes because it reads the shape's own colour, without the layer.
- **What the pull request changes:** outside forced colours the drawing is `main`'s, and #1042 asks for no change there. In forced colours the low contrast is new, because on `main` the tick had the visitor's text colour on the page's background.
- **Required property:** either the tick has 3:1 in each state of the swatch, or property 2 says that it is read at rest.
