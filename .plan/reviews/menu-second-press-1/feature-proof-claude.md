# A second press on a menu's button: feature proof

The reviewer's feature proof of pull request #841. It reads branch `material-x/menu-second-press-1` at **`5ad4d8977fdf1f2f06674aecd776671a66a9656f`** against #786 r3 and [`repo:RD-188`](../../decisions/RD-188.md) at the same commit, and the unit's [plan](../../menu-second-press-1/menu-second-press-plan.md) and its readings.

**Verdict: not accepted at this head, for one finding of tier A that needs the architect's ruling.** The second press is repaired: it closes the menu in Chromium, Firefox and WebKit, with a mouse and with touch, and with a pen in Chromium. Everything else that #786 asks for holds, except `RD-188` property 1 where the next element is an `<iframe>`.

- **proof-1, tier A, for the architect:** <kbd>Tab</kbd> from the menu into an `<iframe>` leaves the menu open, in the three engines. `main` does the same, so the unit doesn't make it worse. Property 1 and the new sentence of `menu.mdx` both say that the menu closes.
- **proof-2, tier C, doesn't block:** two mutations against property 3 fail no row, and one of them brings #786's own defect back. For the implementer.
- **proof-3, tier C, doesn't block:** `RD-188`'s costs leave out a press of the right button. For the architect.

## The properties

| Property | Result | What it rests on |
| --- | --- | --- |
| #786, 1: the second press | Met | Its rows pass, and fail with `main`'s `menu.ts` in the three engines. 20 of 20 second presses close the menu for each attribute in each engine, and so does one held for 600ms. The third press opens it |
| #786, 2: the rows on `main` | Met | They pass, and the diff changes only comments in them |
| `RD-188`, 1: <kbd>Tab</kbd> out | **Not whole** | Holds in both directions, from an item, a text field, a `<textarea>`, a `<select>` and a nested button, and in a shadow tree. Doesn't hold into a frame (proof-1) |
| `RD-188`, 2: <kbd>Tab</kbd> inside | Met | The row fails without the `focusin` listener in the three engines |
| `RD-188`, 3: no other move | Met | The four rows pass, and each fails with `main`'s `menu.ts`. Two cases have no row (proof-2) |
| `RD-188`, 4: the host's events | Met | By reading: `menu.ts` tests only whether `relatedTarget` is there, and keeps the key's event and no element outside. A <kbd>Tab</kbd> that an item's listener stops leaves the menu open |
| `RD-188`, 5: the documentation | Met | Both texts say what the property asks for. Each statement about `popover="manual"` holds in the three engines. The sentence on <kbd>Tab</kbd> is untrue for a frame (proof-1) |

**The architect's pair of mutations does what he expected.** With no `keyup` listener and no `defaultPrevented` check together, the row in which the page cancels a <kbd>Tab</kbd> and a press follows fails in the three engines.

## What composes the menu, and what opens one

None of them depended on the old rule ([readings](checks/probes.txt)).

| Element | Reading, the same in the three engines unless it says otherwise |
| --- | --- |
| `mx-select` | Four presses open and close it in turn. <kbd>Tab</kbd>, a press elsewhere and a script's focus close it, as on `main` |
| `mx-split-button`, `mx-assist-chip`, `mx-button` with the documented listeners | Four presses open and close the menu in turn, as on `main`. A press on the split button's leading button closes it |
| `mx-tooltip` or a transient `mx-rich-tooltip` on the menu's button | The second press closes the menu, also with the tooltip open when the press begins. On `main` it opened it again |
| `mx-search-view` | It has no menu of its own. With a menu's button in its header or its results, the second press closes the menu, and <kbd>Escape</kbd> and a press on the field close the menu and leave the view open. In Chromium, those two were read in the header alone |
| A select in a menu's slotted content | It opens, chooses and closes, and the menu stays open. <kbd>Tab</kbd> from it closes both |
| A menu that a button in another menu opens | The second press closes the inner menu alone. When the inner menu isn't a descendant of the outer one, `main` closed both as the inner one opened, and now both stay open |
| Two menus, or two buttons of one menu | A press on the other menu's button closes one and opens the other. The second button of one menu closes it |

**Touch in Firefox and WebKit,** which #786 and `RD-188` list as not read: a tap opens and closes the menu in turn for both attributes, for `mx-button`, for `mx-select` and inside a tooltip, and a tap elsewhere closes it. Playwright has no pen there.

## Scope

- **`verify`:** run [50066445154](https://github.com/ausginer/material-x/actions/runs/50066445154) is a full run on `066f3c98e` and passes. The commit after it changes records only, and its own reduced run passes. The files of `tests/menu/`, `tests/select/` and `tests/tooltip/`, and those of the chip and the split button, pass in its `firefox` and `webkit` jobs, read in their logs.
- **Run in Chromium, unmutated:** the `browser` and `spec` files of the menu, the select, the chips, the buttons, the tooltips and the search, with `axe`, reduced motion, `hidden` and the private properties: 43 files, 2938 passed, 6 skipped.
- **Mutations repeated in the three engines** ([readings](checks/mutations.txt)): `main`'s `menu.ts`, and all five of the implementer's; three of my own, which are a close on any move of focus, the cancellation read at `focusout`, and a note that `focusout` keeps; and the architect's pair. Each fails the same rows in each engine. The last two of my own fail none (proof-2).
- **Read from the implementer's record and not repeated:** none.
- **Probes, in slot c, one engine at a time:** [ways out and compositions](probes/ways-out-and-compositions.browser.test.ts.txt), also with `main`'s `menu.ts`, and with a [context that has touch](probes/touch.config.ts.txt); [a frame and the search view](probes/frame-and-search-view.browser.test.ts.txt); [the two surviving mutations](probes/surviving-mutations.browser.test.ts.txt).
- **Baselines: none to inspect.** The unit draws nothing new and has no proposal.
- **The pull request's description** is true. It doesn't name the right button either (proof-3).
- **Not covered:** Safari, as asked; a pen in Firefox and WebKit; assistive technology; the size of the package.

## Findings

### Tab into a frame leaves the menu open: proof-1, tier A

- **Finding:** when the next element in the tab order is an `<iframe>`, <kbd>Tab</kbd> moves focus from the menu into the frame, and the menu stays open.
- **Current behaviour:** the menu's `focusout` has `relatedTarget` `null` in the three engines, although `document.activeElement` is then the `<iframe>`. The listener takes `null` for focus that moves to no element. The next <kbd>Tab</kbd> leaves the frame for the button after it, and the menu is still open, because the key isn't pressed in the menu.
- **Contract:** `RD-188` property 1: _"When <kbd>Tab</kbd> moves focus from an element in the menu's flat tree to an element outside it, the menu closes a task later"_, in both directions. `menu.mdx`, in the sentence that the unit adds, says that `Tab` _"that moves focus out of the menu"_ closes it.
- **Why it is a problem:** a person who uses the keyboard, on a page with an embedded player or map beside the menu's button, goes on through the page with the menu open behind the focus. `RD-188` gives this as the reason for a rule on <kbd>Tab</kbd>.
- **Evidence** ([readings](checks/probes.txt), parts 1 and 3): <kbd>Tab</kbd> and <kbd>Shift</kbd>+<kbd>Tab</kbd> to a frame, each `open at frame` in Chromium, Firefox and WebKit. `main` reads the same for <kbd>Tab</kbd>. The architect's readings have a press on a frame, and no <kbd>Tab</kbd> to one.
- **What the ruling has to settle:** whether a frame is _an element outside it_ in property 1, or _no element_ in property 3. <kbd>Tab</kbd> past the page's last element also gives `null` and leaves the menu open in the three engines, as property 3 says in words.
- **Required property:** the menu's behaviour on <kbd>Tab</kbd> into a frame, `RD-188` and `menu.mdx` agree. If the menu closes there, a row reads it in the three engines and fails at `5ad4d8977`.

### Two cases of property 3 have no row: proof-2, tier C

- **Finding:** two mutations of `menu.ts` pass every row of `menu.browser.test.ts` in the three engines, and each breaks property 3. The program is right at the head.
- **The `focusout` listener doesn't clear the note of <kbd>Tab</kbd>.** After a <kbd>Tab</kbd> out of the menu, a press opens it, and the second press closes it and opens it again. That is #786's defect, for both attributes. No row presses the button after a <kbd>Tab</kbd> that moved focus out.
- **The cancellation is read at `focusout`, and not when the menu is about to close.** A listener that moves the focus out first and then cancels the <kbd>Tab</kbd> closes the menu. The architect's note in `RD-188` says why the menu reads it late. The unit's row cancels first, so it doesn't show that.
- **Why it is a problem:** a later change of either line passes the suite. #786 asks for neither row, so the unit has the rows that it owes.
- **Evidence:** [the mutations and their behaviour](checks/mutations.txt).
- **Tier:** C, as #636 was, for a missing row of the same rule.
- **Required property:** a row fails with each of the two mutations.

### The decision's costs leave out the right button: proof-3, tier C

- **Finding:** `RD-188` lists its costs as the changes from today, and a press of the right button isn't among them.
- **Current behaviour:** a press of the right button on another button leaves the menu open in Chromium, and closes it in Firefox and WebKit. On the menu's own button it leaves it open in the three engines. With `main`'s `menu.ts`, both close the menu in the three engines.
- **Why it isn't a defect of the program:** property 3 asks for it, and a plain `<div popover>` does the same in each engine.
- **Evidence:** [the readings](checks/probes.txt), part 1, _the right button_.
- **Required property:** `RD-188`'s costs name the change.

## Observations, not findings

- **A persistent `mx-rich-tooltip` on the menu's button** leaves the menu open after each press, on `main` too. The page there asks one click to open two `auto` popovers, and opening one closes the other.
- **<kbd>Tab</kbd> from an inner menu that isn't a descendant of the outer one** closes the inner menu and leaves the outer one open behind the focus. The key isn't pressed in the outer menu, so property 1 doesn't cover it, and `menu.mdx` says that submenus aren't implemented.
- **In the search view, Chromium's <kbd>Tab</kbd> from the menu** passes over the button after the menu's button and ends on `<body>`, so the menu stays open. A plain `<div popover>` gives the same order. Firefox and WebKit go to that button, and the menu closes.
- **The keyboard paragraphs of the JSDoc and of `menu.mdx`** still say that `Tab` closes the menu, without the case of slotted content. `main` has the same text, and property 5 names only _Opening_ and _Opening and placement_.

## Next

The architect rules on proof-1, and takes proof-3. If the ruling keeps the menu open for a frame, the code stands, and the recheck reads `RD-188` and `menu.mdx`. If the menu closes there, the recheck reads the change and its row in the three engines.
