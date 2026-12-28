# The answers to the feature proof of #1210

Written 2026-12-28 by the architect, on `material-x/focus-return-1` at `86aeb498a`, on the [feature proof](../reviews/focus-return-1/feature-proof-claude.md). [#1207](https://github.com/ausginer/material-x/issues/1207) r2 and [`repo:RD-154`](../decisions/RD-154.md) property 10, with its fifth amendment, hold the contract. This file has the reasons, and the list for the implementer. Nothing changes for #1191.

## The rulings

| Finding | Ruling |
| --- | --- |
| `proof-1`, a set that the page draws again | **Agreed, and wider.** The place holds for chips drawn from HTML text too, where `main` also goes to the first chip |
| `proof-2`, a removal while another window has focus | **Agreed, in two parts.** The wrong chip in WebKit is this unit's. The loss in Chromium and Firefox is [#1215](https://github.com/ausginer/material-x/issues/1215), which waits for RD-154's Q4 |
| `proof-3`, the four forms that take focus from the page's element | **Agreed.** Property 10 has a limit for them, and the two pages say the condition. No code |
| `proof-4`, the sources that property 10 names | **Agreed.** Property 10 names them. No code |
| The two rows that #1207 describes by time | **The departure stands.** #1207 r2 describes them by their order |

- **`proof-1`:** the finding leaves HTML text out because `main` has the fault too. But #1207 is there so that focus goes to the chip that took the place, and a page that writes its chips with `innerHTML` is as usual as one that calls `createElement()`. There, the set reads its slot when the first new chip upgrades, before the others are its chips. In the trial, one more look in a microtask repaired it, in the three engines ([readings](checks/chip-place.txt), [probe](probes/chip-place.browser.test.ts.txt)).
- **The old index isn't the repair.** It is what `main` does, and it goes one chip too far after two removals in one task. A chip's own `remove` tells the two cases apart: a chip that left after it was removed, and one that left without it was replaced.
- **`proof-2`, WebKit:** the set gives focus to the right chip, hears no `focus` event, and goes on. #1210 made that worse than on `main`: focus ends on the first chip, and not on the one after the right one. The repair costs nothing elsewhere ([readings](checks/chip-window.txt), form _unit_).
- **`proof-2`, Chromium and Firefox:** the set can ask the removed chip whether it kept focus, and that repairs the case. But it then takes focus from an element that the page focuses while another window has focus, which stays there on `main` (form _ask chip_). Only the document tells the two apart, and `repo:RD-125` excludes it. That is a question for the owner, and #1210 doesn't wait for it.
- **`proof-3`:** no case is known of a page that takes focus off a chip, focuses its own element and removes the chip, all in one task. `focus()` alone does the first two. The set can't see these cases without the document either, so Q4's option (a) would end them too.

## What the implementer does

**Replaced 2026-12-28** by the [list](document-focus-answers.md#what-the-implementer-does) that follows the owner's answer to RD-154 Q4. The list below is what held before it.

1. **The place,** by property 10: the chip in the removed one's place gets focus when the page draws all or some of the chips again, by script and from HTML text. The design is the implementer's, and the trial is one form that has the property.
2. **The end of the search,** by property 10: at the first chip that has focus, also when no `focus` event came. The set learns it from the chip, not from the document.
3. **The rows** of #1207 r2 on chips drawn again and on a chip that gets focus without an event, with their mutations. The rows that are there stay.
4. **The two pages,** `chip-set.mdx` and `input-chip.mdx`, by #1207 property 1: focus stays on an element that takes it from the chip. The sentences on the `<iframe>` and the dialog stay.
5. **The report** and the pull request's description say what changed. The description has `Closes #1207` and `Closes #1191`, and doesn't close #1215.
6. **No code** for `proof-3`, `proof-4` or #1215.

A recheck then covers what changed.
