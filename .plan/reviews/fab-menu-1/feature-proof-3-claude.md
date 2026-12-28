# Feature proof: what changed in `mx-fab-menu` since the second proof (#883, #1157)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: no finding stands against the change, and there is no new one.** The seven findings of the [second proof](feature-proof-2-claude.md) that the unit owed are repaired, and the documentation has what the architect ruled on the eighth. The unit can't be accepted yet: the review of the images is pending, and `verify` fails on their nine rows.

- **Read at** `9c8ee1d3c`, against `c7ecfb885`, the head of the second proof's record.
- **Contract:** `repo:RD-196`, `repo:RD-259` and `repo:RD-265`, and the [plan](../../fab-menu-1/fab-menu-plan.md), _The fifth step_ and _The findings of the second proof_.
- **Settled before this proof, and not in question:** the closing that the owner accepted at `9bd77541d`, and [#1176](https://github.com/ausginer/material-x/issues/1176).

## The findings of the second proof

| Finding | State | What shows it |
| --- | --- | --- |
| reviewer-1, a `zoom` in Firefox | **Repaired** | The next section. FM-T22's 8 rows fail in Firefox without the repair |
| reviewer-2, the press wave in the open images | **Repaired** | With the wait, the button has its color at rest in the three engines, also with a wave of 2 s. Without the wait, that wave makes it lighter in each engine. The six open images of #1194, recorded from this head, have `#386663`, `#4c662b` and `#586249` |
| reviewer-3, a row that fails at times in Firefox | **Repaired** | 12 of 12 runs pass in Firefox on a loaded machine. Three mutations that make the button jump fail both rows in each engine |
| reviewer-4, focus after a script's dialog | **Ruled, and documented** | `focus()` at the dialog's `close` event gives focus to the FAB after `show()` and `showModal()`, in the three engines. While focus is in an item, Chromium and Firefox leave it there, as the JSDoc says |
| reviewer-5, a row that can't fail in Firefox | **Repaired** | Without the button's `z-index`, 2 of 2 rows fail in each engine |
| reviewer-6, two behaviors with no row | **Repaired** | Without either corner of growth, 1 row fails in each engine. Without `position-visibility`, 1 fails in Chromium and WebKit. Firefox draws the part without it, as the [witnesses](../../fab-menu-1/checks/step-5-witnesses.txt) say |
| reviewer-7, a leftover function | **Repaired** | `core/styles/elevation/tokens.ts` is the same as on `main` |
| reviewer-8, the description of #1157 | **Repaired** | It says that `verify` runs Chromium alone |

## The size under a `zoom`

**Right in the three engines, in every case read** ([output](checks/proof-3-probes.txt), [probe](probes/proof-3-zoom.browser.test.ts.txt)):

- **Closed, open and closed again:** 90 cases in each engine, with `zoom` 0.75, 1, 1.1, 1.5 and 2, on an ancestor, on the FAB menu itself and on two nested ancestors, for each size and direction. The closed button is as large and as round as an `mx-fab` beside it. On the source of `9bd77541d`, 72 of the 90 are wrong in Firefox.
- **A `zoom` on `<html>`,** and one that changes while the FAB menu is closed, open or opening.
- **While it moves:** 48 cases, each held at 8 times, with the elevation at rest or moving. Divided by the `zoom`, each size and corner is the one without it, within 0.05px.
- **When one motion interrupts the other:** 48 cases at `zoom` 0.75, 1, 1.5 and 2, in real time. The size and the corner radius belong together in every drawn frame, the top trailing corner stays in place, and the end is right. WebKit drew few frames in that run. In 48 more cases, with the press 50 or 90ms after the first, its width goes on from where it is, as on the old source.

Firefox at 1.5: [closed](checks/proof-3-zoom-firefox-closed.png), [open](checks/proof-3-zoom-firefox-open.png) and [closing](checks/proof-3-zoom-firefox-closing.png), beside an `mx-fab`.

## Without a `zoom`

**A person sees no change in the opening and the closing.** I compared 432 frames in each engine with the source of `9bd77541d` ([output](checks/proof-3-frames.txt)). The size, the corner, the elevation, the color, the opacity and angle of both icons, and the items' width are the same in all of them. The screenshots are the same in Firefox and WebKit. In Chromium six differ, the same six as in the implementer's record: `medium` at 84ms of the closing. He read at most 6 pixels in each, by at most 4 of 255. I didn't read those pixels again.

**What could break beside it doesn't:**

- **`size` changed while the FAB menu is open or closed:** the same as before, and the next closing ends at the new size.
- **Reduced motion:** the button has its end size at once, in both directions of the page, and an icon shows in every frame.
- **Right to left:** the corner stays in place, at every `zoom`.
- **A floating toolbar's `fab` slot:** its page allows an `mx-fab` alone, so nothing is promised. Sizes, elevation and color are those from before, and with a `zoom` they are now right in Firefox too.
- **`--md-fab-container-width` and `-height`** in `em`, `rem`, `vh` and `calc()`: the same, within 0.04px.

## Notes, not findings

- **`size` changed during the motion now changes the button at once.** At 60ms of an opening, `large` to `regular` goes from 81.5 to 56 wide in one frame. Before, the button went on from where it was. `RD-265` property 2 says so with `size` as its example, and the FAB's place changes at once too. Neither the report nor #1157's description names this difference, and `RD-196` property 11.3, which says that the button doesn't jump in size, has no exception for it. It needs a page that changes `size` within about 0.4s of a press.
- **A comment in reviewer-3's row isn't exact for WebKit.** It says that Chromium and WebKit start the new motion from the drawn frame. When the press came between two frames, WebKit started from a later point in 31 of 48 cases, on both sources alike. The row allows both.

## Runs

**The affected files, unmutated,** run locally, one engine at a time: `tests/fab-menu`, `tests/fab`, `tests/bottom-sheet`, forced colors, and the sweeps `axe`, `reduced-motion`, `traits-baseline`, `package-entries`, `private-properties`, `first-paint`, `default-keywords` and `preflight-restore`. The visual files are left out.

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium | 1434 |       0 |    0 |
| Firefox  | 1220 |     213 |    1 |
| WebKit   | 1030 |     404 |    0 |

The one that failed runs in Node and not in Firefox: _"should pack every shape file"_ took longer than 5s on the loaded machine. It isn't this unit's, and its file passed when I ran it again.

**`verify`** [52234999566](https://github.com/ausginer/material-x/actions/runs/52234999566) on this head fails on the nine visual rows alone, and 17084 rows pass. It ran Chromium only.

**Mutations: 14, each repeated in the three engines** ([output](checks/proof-3-mutations.txt)). Each fails a row in every engine, apart from three that fail only where the engine has the fault: the registered lengths in Firefox (FM-T22), the moving padding in WebKit, and `position-visibility` in Chromium and WebKit. **Read from the implementer's record alone:** none. The other mutations of the second proof are not repeated, because their source didn't change.

## Scope

**Pending: the inspection of the images.** The coordinator holds it until #1200 is merged, because #1200 changes the FAB's states. I read only the button's color in the six open images, and didn't start the `baselines` pass.

**Not covered:** Safari itself, a screen reader, a touch screen, the site's rows, the Storybook page in a browser, the size in bytes, and the unit together with #1200 or with the present `main`. Firefox and WebKit are Playwright's.

**For the merge:** `main` at `a3782fd28` conflicts with this branch in `CONTRIBUTING.md`. The rule that this branch adds there says that the button family, the list items and the switch don't follow it yet, which #1204 changes. #1157's description still says that #1194 shows a pressed button, and #1194 has been recorded again since.
