# The search view's motion (#1083)

**Status: decided as [`repo:RD-246`](../decisions/RD-246.md), with no question open. Ready for an implementer on this branch.** Written by the architect on 2026-12-25, on the coordinator's task, on `material-x/search-view-motion-1` from `origin/main` at `8bbc48fc7`. The properties are the decision's, and their witnesses are in #1083's body. Size: large.

## What a user sees

- **Docked,** at 600px and wider on the site: the bar itself widens a little, the results unfold from under it, and the page behind darkens. Closing runs it back into the bar. [Opening](checks/docked-entry.png), [closing](checks/docked-exit.png).
- **Full-screen,** in compact windows: the view fades in over the page while its search field widens. [Opening](checks/full-screen-entry.png), [closing](checks/full-screen-exit.png).
- **The time:** most of the opening is over in 0.1 s, and all of it in 0.35 s. Closing takes 0.14 s in Chromium. In Firefox and Safari the view closes at once, as dialogs and menus do there.

The site, and any other page that uses the view, needs no change of its own.

## Readings

In [`motion.txt`](checks/motion.txt), by the [probe](probes/motion.browser.test.ts.txt), in the three engines, with the motion as a sheet added to the view that `main` has:

- **The opening** runs in all three, in both layouts. The header starts in the bar's box for bars of 500, 700 and 720px, and 12px inside the view for one of 200px. The view's own box and the focus are right as `showModal()` returns, and the page doesn't scroll.
- **The closing** is drawn in Chromium alone, at the view's place. A click under the closing view reaches the page, and the focus is back as `close()` returns.
- **Compose's source,** `SearchBar.kt` of `androidx-main`, read on 2026-12-25: `rememberContainedSearchBarState`, `rememberSearchBarWithGapState`, `DockedSearchBarLayout` and `FullScreenSearchBarLayout`.

## The approach, and why

**CSS does the motion, as in `mx-dialog` and `mx-menu`.** Script adds only what the sheet can't know: the anchor's width.

1. **The entry of what is inside the dialog is a keyframe animation.** Chromium ignores `@starting-style` on the elements inside an anchored dialog. It works in the full-screen layout and on the dialog itself, so the failure is easy to miss.
2. **The exit is transitions,** with `display` and `overlay` `allow-discrete` on the dialog for the time of the fade.
3. **The anchor's width is read with its place,** in `useDockedPlace`. It gives the header's start (property 1). It can also give the closing view its width, because the present `anchor-size()` applies to an open dialog alone.

## What the implementer needs to know

- **A closing view has lost `[open]`,** and with it the column, the place, the width and the height limits that the sheet gives `.host[open]`. It needs them until the exit ends. It can't take them from `anchor()` or `anchor-size()` in a rule that also matches a closed view: in WebKit such a view keeps the page from drawing (#858). `mx-menu` and the tooltip have one solution, an animation that runs only while the closing element is drawn. The lengths that the script has read are another.
- **A closing view is still visible to `checkVisibility()`.** `readPlace` then reads an anchor element without its rules, and in the probe a change of the window's size moved the view across the window. The reads of the two frames after an opening have the same fault when the view closes within them.
- **The anchor's element is 100px wide to give the CSS `zoom`.** The width that is read has to be in the same unit as the view's own lengths.
- **The build multiplies each animation's time for reduced motion** (`repo:RD-148`), and an animation whose keyframes also set a motion property counts as motion. So the fades have keyframes of their own. The sweep in `reduced-motion.browser.test.ts` lists the keyframes that keep their time.
- **The forced-colors edge** of the docked results is drawn by the dialog and not by the results (property 8).
- **A change of `layout` on an open view** may run the docked entry or not. The decision doesn't fix it. `RD-113` property 6 holds either way.
- **Rows that read the header's or the results' box, or press a result, right after an opening** now read a frame of the motion. They wait for its end with `settleAnimations`, and keep what they prove. The visual rows already do, so no baseline should change. The site's rows that open the search are in the same position.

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

- A CSS `zoom`, a right-to-left page, forced colors and reduced motion with the motion. The witnesses read them.
- A view whose results change during the motion.
- A released Safari, and a slow device.
