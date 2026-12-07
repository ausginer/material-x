# #612's feature proof: the architect's ruling on `reviewer-2`, and how `reviewer-1` is met

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on the [feature proof](../reviews/prerender-links-1/feature-proof-claude.md) committed at `c29a72e34`, which read the code at `a0cea2de3`. The governing text is `repo:RD-143` as amended a third time, with the decisions at `cfdd5065f`. `RD-143` doesn't change. This ruling refines the plan's PL-4 row and registers [#622](https://github.com/ausginer/material-x/issues/622). `reviewer-3` and `reviewer-4` aren't ruled here: they stand as the proof states them, and they are the implementer's.

## `reviewer-2`: the behavior is real, and it isn't the serialization's

**What the architect read** ([probe](probes/navigation-item-focus.browser.test.ts.txt), [reading](checks/navigation-item-focus.txt)). The source is this branch's at `c29a72e34`, and this branch doesn't change the material-x source. The reads are in Playwright's Firefox, Chromium and WebKit.

- **A script-built `mx-navigation-item`, with no serialized root, doesn't take `focus()` in Firefox.** In a rail and in a bar, `host.focus()` with nothing focused leaves `document.activeElement` on `body`. Chromium and WebKit focus the anchor. So the serialized item reproduces what the script builds, and `RD-143` property 4 holds in Firefox.
- **The cause is `repo:RF-33`'s.** On a plain host with an anchor, Firefox delegates `focus()` only when the root delegates focus and the host isn't `display: contents`. The navigation item's host is `display: contents`, and the item has no `FocusForwarding`, which is how `RF-33`'s repair covers that case for every other such element. The item is the only material-x element whose root delegates focus from a `display: contents` host without the trait.
- **D1's pass in Firefox is the row's, not a remedy.** In Firefox, `blur()` on a host whose root doesn't delegate focus leaves the anchor focused. With D1, the row's `document.activeElement.blur()` therefore blurs nothing, and its second read finds the anchor focused without `focus()` having reached it. Chromium and WebKit blur the anchor, and D1 fails the row there, as the plan's witness intends.

**The ruling.**

- **`RD-143` property 2 stands,** `shadowrootdelegatesfocus` included. Without the attribute, the upgraded root doesn't delegate focus in any engine (the decision's DOM reading), and D1 shows that in Chromium and WebKit.
- **Firefox's failure is a material-x finding,** registered as [#622](https://github.com/ausginer/material-x/issues/622), tier A, small, pre-existing. Its unit adds the forward to the navigation item, outside #570. #612 changes no material-x source for it.
- **#612 doesn't wait for #622.** The site's Tab order is unaffected (PL-1's Tab rows pass in Firefox), and the serialization neither causes nor worsens the defect.

**What the implementer owes on #612:**

1. **PL-4's focus row clears the focus by focusing an element outside the host,** instead of calling `blur()` on the active element. Before the host's `focus()`, it reads that neither the host nor the anchor is focused. Then the row reads the same in each engine, and D1 fails it in Chromium, Firefox and WebKit.
2. **The row for `mx-navigation-item` is expected to fail in Firefox,** and passes in Chromium and WebKit. Its title names `#622`, as #622's property 2 states. The rows for the other link elements stay plain.
3. **The report** gives the row's change, D1 read again in the three engines with the new row, and the expected failure.

## `reviewer-1`: how it is met

The proof's required property stands: `verify`'s `firefox` and `webkit` jobs build the site with its snapshot and run the site's rows in their own engine, as `chromium` does.

- **Each of those jobs installs Chromium, through `.github/actions/browser` with `engine: chromium`,** besides its own engine, and before the site's global setup runs. `repo:RD-21` property 2 already has every job that launches a browser install it through that action, and the site's build now launches Chromium in every job that runs the site's rows.
- **The install provides the Chromium build that the serialization launches.** If that build isn't what the action installs, the serialization launches the same build as the site's rows, `channel: 'chromium'`. This is the implementer's choice, and the report says which applies.
- **No other form is adopted.** Building the site once in the `chromium` job and handing the built pages to the other two jobs would also need a change under `.github/`, and it would add a dependency between jobs.
- **The change is under `.github/`,** so the owner merges the pull request. Its description says so.

## Not read

Safari. Why Firefox's `blur()` keeps the focus on a host that doesn't delegate. Which Chromium builds `playwright install chromium` installs.
