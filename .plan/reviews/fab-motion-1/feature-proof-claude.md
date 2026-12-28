# Feature proof: the FAB's motion, and its focused and pressed states (#1186, #1177, #1176)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: not accepted, for one finding.** In Firefox, a CSS `zoom` applies twice to every FAB's inline padding (reviewer-1). The coordinator named it during this proof, and the architect rules on the form of the padding.

| Issue | Verdict |
| --- | --- |
| #1186 r2 | **Met.** The column moves in each `size`, for both elements, in the three engines, and for a `large` `mx-fab` also at `zoom: 2` |
| #1177 r1 | **Not met.** Without a `zoom`, its three properties hold. With one, properties 1 and 3 fail in Firefox |
| #1176 r0 | **Met,** for properties 1 and 2. Property 3 belongs to whichever of #1157 and #1200 merges second (reviewer-3) |

- **Read at** `7729387a6`, against its merge base with `main`, `afc77c186`.
- **Contract:** the three issues, and the [ruling](../../fab-motion-1/transition-rows-ruling.md) on the six rows.

## Findings

### reviewer-1: in Firefox, a CSS `zoom` applies twice to a FAB's inline padding

**Tier A.** New with this unit.

- **Observed:** with `zoom` on an ancestor, on the root or on the FAB, its inline padding is multiplied twice. The height is right, and nothing else in the box is wrong. Every `mx-fab` and `mx-link-fab` has it, extended or not. Chromium and WebKit draw it right, and so does Firefox with the sources of the merge base.

  | `large`, not extended, in Firefox | Head | Merge base | Height |
  | --------------------------------- | ---: | ---------: | -----: |
  | `zoom: 0.75`                      | 60.8 |         72 |     72 |
  | `zoom: 1.5`                       |  189 |        144 |    144 |
  | `zoom: 2`                         |  312 |        192 |    192 |

  These are the page's px. At 1.5, 189 by 144 is 126 by 96 in the FAB's own px.

- **The padding also stops moving.** At `zoom: 2`, a `large` FAB that opens has its end padding at once, so the width goes from 312 to 296 in the first frame. That is the step of #1177, now in Firefox.
- **Contract:** #1177 property 1 (the padding moves by its spring) and property 3 (a drawn FAB starts from the padding that it has), and #1186 property 2 (the closed and the open width stay as they are).
- **No row sees it,** because no row on a FAB has a `zoom`.
- **Evidence:** [`zoom.txt`](checks/zoom.txt), by the [probe](probes/zoom.browser.test.ts.txt).
- **Required property:** at any `zoom`, a FAB has the size that it has on `main`, and its padding moves as it does without one. A row fails without it.

### reviewer-2: no row reads `--md-fab-container-width`, which the new spaces now carry

**Tier B.**

- **Observed:** with the two spaces registered as `<length>` and not `<length-percentage>`, all 42 rows of `fab-extended-*` pass in the three engines, and so do 713 rows of the affected files in Chromium. A `large` FAB with `--md-fab-container-width: 50%` in a box of 400px is then 36px wide and not 200.
- **Why it matters:** `space.runtime.ts` and the report promise that a percentage draws as before. The property is public, and no row on a FAB sets it with any value. The form of the padding is about to change, so the next form has no row that keeps this.
- **The head is right:** `120px`, `50%`, `6em`, `calc(20% + 20px)`, `10px` and `auto` draw the widths of the merge base, in the three engines.
- **Evidence:** [`mutations.txt`](checks/mutations.txt), [`zoom.txt`](checks/zoom.txt) (last part) and [`motion.txt`](checks/motion.txt).
- **Required property:** a row fails when a FAB's width by `--md-fab-container-width`, a percentage included, isn't what it is on `main`.

### reviewer-3: with #1157, three of its rows on motion fail, and #1176 says that they pass

**Tier B,** a finding on the contract. Nothing drawn is wrong. It doesn't hold #1200, and falls to whichever merges second.

- **Contract:** #1176 says that after its repair _"the rows on the FAB menu's motion pass unchanged"_ in WebKit. They don't. The branches merge without a conflict, so only a run shows it.
- **_"should keep the state layer of a pointer that rests on the button in every frame by the keyboard"_** fails in Chromium and WebKit. It expects 0.08 in every frame, and the button now has 0.1 once it has the keyboard's focus. #1176 property 1 asks for that, _"with a pointer on it too"_.
- **_"should have no step in the size and shape …"_, on opening, when the pointer arrives and the press follows,** fails for `large` and `regular` in WebKit, in 4 of 4 runs. On #1157 alone it passes in 3 of 3. The row holds the elevation at its start, which is now also the pressed level, so the press ends that transition and the row waits for one that never comes. With nothing held, the elevation moves and the button has its right size.
- **Texts that become wrong with it:** `repo:RD-196`, _Why_ and property 10, and a comment in `fab-menu.spec.browser.test.ts`, say that `mx-fab` draws neither state.
- **What works:** the six rows of #1176 property 3 pass in the three engines when they are switched on in #1157's spec file.
- **Evidence:** [`with-other-branches.txt`](checks/with-other-branches.txt).
- **Required property:** the unit that merges second has rows that agree with #1176, and the contract doesn't say that they pass unchanged.

## For the architect: a pressed FAB in a navigation rail

A FAB in an `mx-navigation-rail` rests at level 0, because the rail sets `--md-fab-level`. It rises to level 4 under the pointer, as on `main`, and now drops to 0 under a press. That follows from #1176 property 2, which makes `--md-fab-level` the pressed level too. The issue speaks of a page's value and of the toolbar, and not of the rail. I don't report it as a defect.

## What the motion does

Read in the three engines, against the merge base ([`motion.txt`](checks/motion.txt)).

- **Reversed halfway:** the width and the padding go back from where they are, with no jump, alone, with the elevation moving, and in a rail ([`slow-reversal.txt`](checks/slow-reversal.txt)). A held reading shows a jump in Firefox that isn't drawn: it comes from pausing the transition that is reversed. A future row on this must not pause it.
- **The elevation starts halfway:** the width doesn't change at that moment. On the merge base, WebKit steps by 3px.
- **Reduced motion:** the width, the padding and the level change at once, also with `--md-fab-unfold-duration: 1s`. Only the label's fade keeps its time.
- **In a toolbar:** the level stays the toolbar's at rest, hovered, pressed and focused, also for `medium`. A page's own `--md-fab-level` is kept under a press. The FAB opens and closes with no jump.
- **With a width of its own,** by `--md-fab-container-width` or on the part `impl`, in a narrow box, a flex or a grid box and a right-to-left page: no jump, and the closed and the open width are those of the merge base.
- **Easings that go past their end:** no jump. With `cubic-bezier(0.34, 3, 0.64, 1)`, the width passes its end by 8px, as on the merge base.
- **A FAB that is drawn and gets `open`** still takes the label's width at once, as on `main`. No property asks for more.

## What the states do

- **Focused:** the layer has the set's opacity, over hover and under a press too. A click of the mouse gives none.
- **Pressed:** the level goes to the one at rest and back, from wherever it is, also in quick presses.
- **Disabled,** by its attribute or by a `<fieldset>`: no answer to a press, as before.

## With the other branches

- **#1157:** reviewer-3. The rest of the FAB menu's behavior, spec and accessibility rows pass in the three engines.
- **#1189:** no disagreement. Its rule in the forced-colors block and this unit's rules touch different things. The forced-colors and FAB rows pass on the two together, in Chromium and Firefox.
- **#1157 and #1189 conflict with each other** in `forced-colors.spec.browser.test.ts`, which isn't this unit's.

## Scope

**The affected files, unmutated, have no failure:** `tests/fab`, the toolbar's and the rail's spec files, the elevation, hover-layer and ripple files, the reduced-motion, private-properties, default-keywords, first-paint, axe and forced-colors files, and `tests/list/press.node`.

| Engine   | Pass | Skipped |
| -------- | ---: | ------: |
| Chromium | 1331 |       0 |
| Firefox  | 1130 |     201 |
| WebKit   |  947 |     384 |

The Firefox and the WebKit run overlapped for about three minutes, by my mistake. The rule asks for one engine at a time. Both passed.

**`verify`** [52213731267](https://github.com/ausginer/material-x/actions/runs/52213731267) passes on the head, in Chromium only.

**Mutations repeated in the three engines** ([output](checks/mutations.txt)):

- the closed column is `0`; the columns have no transition;
- the padding has the transition; the spaces aren't registered; only an extended FAB has the spaces; the spaces take no percentage (reviewer-2);
- the hovered level under a press; no focus layer; the focus rule not above hover; the focus rule on `:focus`; no exception for a disabled FAB; a press that ignores the toolbar and the page.

All fail a row in each engine but the one of reviewer-2. The padding's own transition fails the rows on the padding in WebKit alone, as #1177 says, and the rows on `transition-property` in each engine. **None was read from the implementer's record alone.**

**The WebKit report** (#1177 property 2) is there. I ran its page: 300px in B and D in WebKit, and 200px everywhere else, as its text says.

**Baselines:** the unit has no proposal, and `verify`'s visual rows pass unchanged. Nothing was inspected.

**Not covered:** Safari itself, a press by touch, a screen reader, the browser's own page zoom, the size figures and the site.
