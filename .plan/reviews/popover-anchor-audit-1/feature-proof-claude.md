# #773's feature proof: the audit of where material-x's popovers open

The reviewer's feature proof of pull request #773, for #731. It reads branch `material-x/popover-anchor-audit-1` at **`8c8f00802b2b78b67d0e9ba5310fcd4f0e0f3733`**, against `main` at `e148763e1`: the [plan](../../popover-anchor-audit-1/popover-anchor-audit-plan.md), its two probes and their readings, and #768 r0, #769 r0, #770 r0, #771 r0 and #772 r0. The unit changes no source, test or documentation, so every popover described here behaves as it does at `e148763e1`. The plan's question for the owner isn't read.

**Verdict: returned.** The committed readings reproduce, each case that the plan lists as placed is placed, and the five findings' measurements hold. Three things don't:

- **The audit misses two failures, both tier A.** In Chromium, a long select low in the window covers its field and runs past the window, and its last options can't be reached (proof-1). In the three engines, a long menu low in the window opens in the strip below its button, with no whole item in view, while the side above is free (proof-2).
- **#771's required property would put a false sentence in the documentation** (proof-3, tier B). A menu with no anchor opens at the window's corner only in Chromium.
- Two record findings are tier C: #768's stated cause is incomplete (proof-4), and the plan says more than its probes read (proof-5). What proof-5 names is placed.

**`verify` run [49495083129](https://github.com/ausginer/material-x/actions/runs/49495083129) on `8c8f00802` passes:** `static`, `docs`, `measurements`, `chromium`, `firefox` and `webkit`. No row runs the audit's probes, so this shows only that the records break nothing.

## Scope

- **Read:** the diff; the five findings with `node .scripts/finding.ts <number> r0`; each use of `popover`, `showPopover()`, `showModal()` and anchor positioning in `packages/material-x/src`; the pages, stories and JSDoc that pair a popover with an anchor; `repo:RD-72` property 5, `repo:RD-91` property 4, `repo:RD-113` property 6 and `repo:RD-171`.
- **Run, in slot h, one engine at a time:** the audit's two probes in Chromium, Firefox and WebKit ([comparison](checks/reproduction.txt)), and the reviewer's probes named below. Other worktrees ran their own tests on the machine at the same time.
- **Mutations: none.** The unit adds no test and changes no mechanism. None was repeated, and none was read from a record.
- **Baselines: none owed.** The unit draws nothing, there is no proposal, and no `baselines` pass was launched.
- **Not covered:** Safari, page zoom, and an anchor in a nested scrolling container. Windows other than 1280x720, except for proof-2's 740x360.

## The audit's readings

| Readings                              | Chromium  | Firefox   | WebKit       |
| ------------------------------------- | --------- | --------- | ------------ |
| `popover-anchor.txt`, 109 readings    | identical | identical | identical    |
| `popover-anchor-causes.txt`, 47 lines | identical | identical | 33 identical |

- **The 14 lines of WebKit that differ** do so by at most 2px, nearly all in the popover's height. That probe reads 700 ms after opening and doesn't wait for the box to settle, as the first one does. No conclusion depends on those heights.
- **Every reading that is off its place, or outside the window,** belongs to one of the five findings, to a limit that the plan names, or to the split button, which the plan lists apart.

## The five findings

| Finding | Its readings | Its stated cause |
| --- | --- | --- |
| #768 | Hold in the three engines | Incomplete: proof-4 |
| #769 | Hold. Firefox's offsets of 304px, 209px and 160px are the readings' | Holds. The physical area places both in Chromium and WebKit, and not in Firefox |
| #770 | Hold, each case and the candidate's | The finding states none, and lists Firefox's failure with the clamp as not read |
| #771 | Hold where the probe put the menu | Holds: with an anchor, the same `position-area` places the menu on it. The place without an anchor is wrong: proof-3 |
| #772 | Hold in the three engines | Holds: the host's box is 0 by 0 at its place in the flow once the anchor leaves it. The rich tooltip fails alike, which #772 lists as not read ([readings](checks/unread-places.txt)) |

## Findings

### A long select low in the window covers its field and runs past the window in Chromium: proof-1, tier A

- **Finding:** where the room below the field is less than three options need, and the menu is taller than the room above, Chromium doesn't shrink the menu. The audit doesn't read this case or name it as a limit.
- **Current behaviour or contract:** `repo:RD-72` property 5 shrinks the menu below only _"when neither side has room for three items"_. `select.mdx` says that the menu _"shrinks to the space on its side of the field and scrolls"_. The plan's table says _"else on a side with room"_.
- **Why it is a problem:** the options past the window's edge can't be seen or scrolled to, and the field is covered. A select near the end of a form has this place.
- **Evidence:** [`select-low.txt`](checks/select-low.txt), in a 1280x720 window, with 60 options and the field's top at 580, so 580px above and 84px below:

  | Engine | Menu's top and height | The slot's visible and whole height | The last option's top after End |
  | --- | --- | --- | --- |
  | Chromium | 0, 2644 | 2640 of 2640, so it doesn't scroll | 2598 |
  | Firefox | 0, 580 | 576 of 2640 | 534 |
  | WebKit | 0, 580 | 576 of 2640 | 2598, where WebKit loses the scroll position (#365) |

  It starts at 14 options there: 13 fit above, and 14 open from 100 to 720, over the field. It repeats after a second opening and without the test page's padding ([controls](checks/select-low-controls.txt)). A screenshot in Chromium shows a column of options from the window's top to its bottom, and no field.

- **The row for this place passes in spite of it.** _"should show at least three options when shrunk"_, in `tests/select/select.browser.test.ts`, has this field and 60 options. It compares the slot's height with three options' height, and a menu that isn't shrunk passes. I ran the file in Chromium: 111 rows pass.
- **Required property:** the audit names this failure, and it is registered. A select's menu lies within the window and off its field wherever a side has room for three options, and each option can be scrolled to.

### A long menu low in the window opens in the strip below its button, with the other side free: proof-2, tier A

- **Finding:** an `mx-menu` that fits whole on neither side opens below its button, whatever room is there. The audit doesn't read a menu taller than its room, and doesn't name it as a limit.
- **Current behaviour or contract:** `menu.mdx` says that the menu opens _"on another side where there is no room"_, and `repo:RD-91` property 4 gives it _"the other sides as fallbacks"_. The menu's sheet tries the shrunk place only below, and the select's also tries it above.
- **Why it is a problem:** the reader sees a strip 40px tall with no whole item in it, while most of the window is free.
- **Evidence:** [`tall-menus.txt`](checks/tall-menus.txt), with the button 40px from the window's bottom. The three engines agree:

  | Window   | Items | Room above     | Menu's height | Whole items in view |
  | -------- | ----- | -------------- | ------------- | ------------------- |
  | 1280x720 | 8     | 650px to 659px | whole, above  | 8                   |
  | 1280x720 | 15    | 650px to 659px | 40px, below   | 0                   |
  | 740x360  | 8     | 290px to 299px | 40px, below   | 0                   |

- **Required property:** the audit names this failure, and it is registered or ruled on. #768 doesn't cover it: its properties are about the menu's width and its inline side.

### A menu with no anchor opens at the window's corner only in Chromium: proof-3, tier B

- **Finding:** #771 says that such a menu opens _"at the window's corner"_, and its property 1 has the menu's page and JSDoc say _"Without an anchor, it opens at the window's corner, whatever its `position-area`"_. In Firefox and WebKit the menu opens at its own place in the page.
- **Why it is a problem:** the repair of a false sentence would publish another one. An author who tests in Firefox or WebKit, with the menu beside its button, sees it open near the button and takes the anchor for unneeded.
- **Evidence:** [`no-anchor-and-label-cause.txt`](checks/no-anchor-and-label-cause.txt), with the test page's padding set to 0. The places are the same with no rule, with `position-area: center` and with `bottom right`:

  | The menu's place in the page             | Chromium | Firefox | WebKit  |
  | ---------------------------------------- | -------- | ------- | ------- |
  | In a box at 400 200                      | 0 0      | 400 200 | 400 200 |
  | In a block padded 150px                  | 0 0      | 150 150 | 150 150 |
  | A child of the body, after a 300px block | 0 0      | 0 300   | 0 0     |

- **The audit's _"24 24 in Firefox"_ is the test page's own padding of 24px.** Both probes set the body's margin to 0 and not its padding, and put the menu in the body. With the padding at 0, the same menu is at 0 0. The plan's split button paragraph and #774 r0 give 24 24 as a place too. Their conclusion, that the menu has no anchor there, holds.
- **Outside this unit:** `assist-chip.mdx`, section _Opening a menu_, and `repo:RD-171` say the same of `source` alone. With the menu beside a chip at 400 200, it opens at 0 0 in Chromium and at 400 232 in the two others.
- **Required property:** no text that #771 requires says where an unanchored menu opens unless it is true in the three engines, and the audit's record doesn't give 24 24 as the window's corner.

### #768's cause names one of the two rules that let the menu shrink: proof-4, tier C

- **Finding:** #768 says _"The labels clip their overflow, so the menu never overflows its place"_. The item's grid also gives the label's column a minimum of 0, with `minmax(0, 1fr)`, and each rule is enough to keep the menu narrow.
- **Why it is a problem:** an implementer who acts on the stated cause and stops the clipping changes nothing.
- **Evidence:** [`no-anchor-and-label-cause.txt`](checks/no-anchor-and-label-cause.txt), the menu 4px and the select 10px from the window's inline end. The three engines agree:

  | Change | The menu and the select |
  | --- | --- |
  | The label not clipped | Squeezed, as shipped |
  | The column's minimum `auto` | Squeezed, as shipped |
  | Both | Open at the inline end, at their content's width |
  | The column's minimum `max-content`, the label still clipped | Open at the inline end, at their content's width |

- **Required property:** the stated cause accounts for both rules. #768's required properties don't depend on it and stand.

### The plan says more than its probes read: proof-5, tier C

- **Finding:** the plan's scope is _"each element"_ that uses a popover or `showModal()`, and it lists _"every anchored popover"_ as placed at the window's bottom or top and after a scroll. The probes don't read these, and _Limits_ doesn't name them:
  - the rich tooltip at the window's bottom, after a scroll, and in a part whose direction isn't the page's;
  - the plain tooltip near the window's sides, where its page says that it shifts, and in a left-to-right part of a right-to-left page;
  - the full-screen `mx-search-view` and the full-screen `mx-dialog`;
  - tooltips on `mx-link-button`, `mx-link-icon-button`, `mx-switch-icon-button` and the filter, input and suggestion chips.
- **Why it is a problem:** a reader takes these as read.
- **Evidence:** I read each one ([`unread-places.txt`](checks/unread-places.txt)). All are placed in the three engines, except the tooltips in a part of the other direction in Firefox, which their pages document.
- **Required property:** the plan's statements match its readings, or cite these.

## Next

The architect takes proof-1 to proof-5: the plan's record on this branch, an amendment of #771 and of #768, and the registration of the two failures. The failures are on `main` already, and their repairs are other units. `verify` passes at `8c8f00802`, and the architect's change owes a recheck of what it changes.
