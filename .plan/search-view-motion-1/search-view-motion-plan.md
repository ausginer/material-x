# The search view's motion (#1083)

**Status: decided as [`repo:RD-246`](../decisions/RD-246.md), with no question open. Implemented by #1102, with four departures that are [ruled below](#the-rulings-on-the-implementation). Its feature proof found a clip left at rest, and [the second rulings](#the-rulings-on-the-feature-proof) change how the view closes.** Written by the architect on 2026-12-25, on the coordinator's task, on `material-x/search-view-motion-1` from `origin/main` at `8bbc48fc7`. The properties are the decision's, and their witnesses are in #1083's body. Size: large.

## What a user sees

- **Docked,** at 600px and wider on the site: the bar itself widens a little, the results unfold from under it, and the page behind darkens. Closing runs it back into the bar. [Opening](checks/docked-entry.png), [closing](checks/docked-exit.png).
- **Full-screen,** in compact windows: the view fades in over the page while its search field widens. [Opening](checks/full-screen-entry.png), [closing](checks/full-screen-exit.png).
- **The time:** most of the opening is over in 0.1 s, and all of it in 0.35 s. Closing takes 0.14 s in Chromium. In Firefox and Safari the view closes at once, as dialogs and menus do there.
- **With reduced motion set:** the view only fades, in both directions. Nothing widens or unfolds.

The site, and any other page that uses the view, needs no change of its own.

## Readings

In [`motion.txt`](checks/motion.txt), by the [probe](probes/motion.browser.test.ts.txt), in the three engines, with the motion as a sheet added to the view that `main` has:

- **The opening** runs in all three, in both layouts. The header starts in the bar's box for bars of 500, 700 and 720px, and 12px inside the view for one of 200px. The view's own box and the focus are right as `showModal()` returns, and the page doesn't scroll.
- **The closing** is drawn in Chromium alone, at the view's place. A click under the closing view reaches the page, and the focus is back as `close()` returns.
- **Compose's source,** `SearchBar.kt` of `androidx-main`, read on 2026-12-25: `rememberContainedSearchBarState`, `rememberSearchBarWithGapState`, `DockedSearchBarLayout` and `FullScreenSearchBarLayout`.

## The approach, and why

**CSS does the motion, as in `mx-dialog` and `mx-menu`.** Script adds only what the sheet can't know: the anchor's width.

1. **The entry of what is inside the dialog is a keyframe animation.** Chromium ignores `@starting-style` on the elements inside an anchored dialog. It works in the full-screen layout and on the dialog itself, so the failure is easy to miss.
2. **The exit's fades are transitions,** with `display` and `overlay` `allow-discrete` on the dialog for the time of the fade. **What the header and the results do in the exit is keyframe animations,** by [the second rulings](#the-rulings-on-the-feature-proof): a transition of the results' clip needs a clip at rest to start from.
3. **The anchor's width is read with its place,** in `useDockedPlace`. It gives the header's start (property 1). The closing view's box doesn't come from it, by [ruling 3](#the-rulings-on-the-implementation).

## What the implementer needs to know

- **A closing view has lost `[open]`,** and with it the column, the place, the width and the height limits that the sheet gives `.host[open]`. It needs them until the exit ends. It can't take them from `anchor()` or `anchor-size()` in a rule that also matches a closed view: in WebKit such a view keeps the page from drawing (#858). `mx-menu` and the tooltip have one solution, an animation that runs only while the closing element is drawn. Lengths that the script writes are another, and the unit has them, by [ruling 3](#the-rulings-on-the-implementation).
- **A closing view is still visible to `checkVisibility()`.** `readPlace` then reads an anchor element without its rules, and in the probe a change of the window's size moved the view across the window. The reads of the two frames after an opening have the same fault when the view closes within them.
- **The anchor's element is 100px wide to give the CSS `zoom`.** The width that is read has to be in the same unit as the view's own lengths.
- **The build multiplies each animation's time for reduced motion** (`repo:RD-148`), and an animation whose keyframes also set a motion property counts as motion. So the fades have keyframes of their own. The sweep in `reduced-motion.browser.test.ts` lists the keyframes that keep their time.
- **The forced-colors edge** of the docked results is drawn by the dialog and not by the results (property 8).
- **A change of `layout` on an open view** may run the docked entry or not. The decision doesn't fix it. `RD-113` property 6 holds either way.
- **Rows that read the header's or the results' box, or press a result, right after an opening** now read a frame of the motion. They wait for its end with `settleAnimations`, and keep what they prove. The visual rows already do, so no baseline should change. The site's rows that open the search are in the same position.

## The rulings on the implementation

By the architect on 2026-12-25, on the four points of the [report](search-view-motion-report.md#for-the-architect-to-rule-on), at `627a280e7`. All four are accepted. The [readings](checks/rulings.txt) are by this [probe](probes/rulings.browser.test.ts.txt).

1. **Under reduced motion, a closing view's header and results stay in place while the view fades.** `RD-246` property 7 now says so. The plan didn't see that the start, which is right for an exit with motion, hides the fade of an exit without one.
2. **The scrim fades in by an animation where the engine doesn't transition `overlay`, and by a transition where it does.** No property changes. The transition is worth its second rule only where a closing view is drawn, because only there can the fade turn back (property 9). When WebKit transitions `overlay`, it takes the transition, and the row of the scrim's one fade shows whether its fault is still there. The fault isn't one of every backdrop: `mx-dialog` fades its scrim by the same kind of transition, and it ran once in WebKit in three readings. Why the search view differs isn't established.
3. **A closing view keeps its box by the lengths that it writes in the dialog's `beforetoggle`, in both layouts.** Property 5 now names both. The plan's way, the anchor's lengths, is bounded by the window's size, so it fails the property when the window shrinks. The box is also kept under a CSS `zoom`, in a right-to-left page and in a transformed parent, to 0.02px. It doesn't bring #858 back: also when the host is hidden at the closing, where the dialog has no box to read, the written values have no `anchor()` and no `anchor-size()` in any of the three engines for a docked view, and none in Chromium and WebKit for a full-screen one.
4. **The forced-colors edge has its motion inside the forced-colors rule.** No property changes, because property 8 is about forced colors alone. Outside it there is no edge to move.

## The rulings on the feature proof

By the architect on 2026-12-25, on the [feature proof](../reviews/search-view-motion-1/feature-proof-claude.md) of `74a9e7ac1`. The [readings](checks/exit-animations.txt) are of a candidate sheet, [`exit-animations.diff.txt`](probes/exit-animations.diff.txt), by this [probe](probes/exit-animations.browser.test.ts.txt). The candidate shows that the way works. It isn't the implementation.

1. **proof-1 and proof-2: repaired together. The open view keeps no clip at rest** (`RD-246` property 10). The results' clip is there at rest only because a transition can't start from no clip. As keyframe animations, the header's and the results' closing need nothing at rest.
   - In the candidate, the docked image is the committed one with CI's text settings, and Firefox's ring is 3px wide again.
   - The closing is the same: at 0, 30, 60, 100 and 130 ms, in both layouts, the header's place, the clip and the opacity are those of `74a9e7ac1`.
   - No baseline changes, so nothing is recorded.
   - An earlier ruling of the same day, sent to the coordinator, accepted the changed image. It is withdrawn: it was given before the ring was known.
2. **proof-3: no sheet is added to `repo:RD-153`'s list, and `RD-153` doesn't change.** The view's style query goes. The build gives the closing animations no time under reduced motion, and an animation that takes no time and has no fill leaves the header and the results where they are. That is `RD-246` property 7 with no rule of its own. The row that lists the sheets then passes as it is, and no built style query is left that the other row doesn't see.
3. **proof-4 is the implementer's,** as the review says.
4. **proof-5: property 1 is narrower,** and the code stays. `RD-246` has the reason.

What it costs is the first case of `RD-246` property 9. A view that closes while it opens shows its header at its full width for the first frame of the closing, where it was at its start before.

## Documentation

With the feature: `search.mdx` says in _Opening and closing_ what moves and that Firefox and Safari close the view at once. Its delta _the motion of the bar into the view_ becomes: a full-screen view's header doesn't travel from the bar. The comment in the bar's `tokens.ts` that the bar has no motion of its own yet is brought up to date.

## Costs

No new file and no new dependency. The report gives the built sizes of the view and of the package, before and after.

## Order with the other units

The unit waits for none. #1091 (`repo:RD-244`) gives the site's color popover a motion of its own and doesn't meet it.

## Stop for the architect if

- the header can't start in the bar's box without a frame at another place, in some engine;
- a closing view can't keep its place without a rule that brings #858 back;
- a row needs an engine condition other than the exit's, on `overlay`;
- a baseline changes.

## Not read

- Forced colors in WebKit, which the test browser doesn't emulate.
- A view whose results change during the motion.
- A released Safari, and a slow device.
