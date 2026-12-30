# Acceptance of #1238, and the ruling on proof-4 of its recheck

By an architect who didn't write the contract or its rulings, on the coordinator's task, 2026-12-29, at `e80d18030` on `material-x/fab-menu-held-key-1`. The contracts are [#1224](https://github.com/ausginer/material-x/issues/1224) r1, [#1237](https://github.com/ausginer/material-x/issues/1237) r1, and properties 4 and 7.2 of [`repo:RD-196`](../decisions/RD-196.md) with the fifth amendment and the correction of 2026-12-29. This file restates none of their properties.

## proof-4: the decision names the second limit

The [recheck](../reviews/fab-menu-held-key-1/recheck-claude.md) found that a held <kbd>Enter</kbd> presses the FAB at each repeat when a listener of the page stops both the repeat's `keydown` and its `keypress` before the FAB. Property 4 said that a repeat does nothing _"wherever the key was first pressed"_, and property 7.2 named _"One limit"_.

I read the readings of case X1 and its probe ([output](../reviews/fab-menu-held-key-1/checks/recheck.txt), parts 2 and 3), and didn't run them again. The code hasn't changed since `98909d171`, which they read. With `keydown` alone or `keypress` alone stopped, the held key does nothing. With both stopped, three repeats give three `click`s, on the FAB, on an item that closes the FAB menu and on a removed item, the same in the three engines and the same with `main`'s hooks.

- **The finding is true,** and what it breaks is the text: the decision promised more than its rule does. Nobody is misled about the code but a reader who takes the list of limits for complete.
- **The rule can't cover it.** The FAB menu listens in its own shadow tree, so a capturing listener of the page runs first. Stopping an event doesn't cancel it, and the button acts. The FAB's `click` doesn't say that a repeat made it, so catching it there needs the record of keys that the fifth amendment rejected for proof-1 and proof-2. A listener on the window is against `repo:RD-125`, and it still runs after one that the page added there first.
- **It isn't a defect of its own.** A page that stops a key before it reaches a button has taken the key for itself, and the FAB then does what any native button does. `main` does the same, and the unit makes nothing worse. I know no page that stops both events and not the key's default action.

So the rule doesn't change, and no finding is registered. The decision now names the limit in property 4, and property 7.2 calls its own the second one. The correction changes nothing that the decision requires of the code, so it mints no decision and leaves the text of #1224 r1 true. Its _Why_ has the reason. The recheck's tier C stands.

## The acceptance

**Each required property has its evidence.**

- **#1224 r1:** each of its seven witnesses is a row of `tests/fab-menu/fab-menu.browser.test.ts` titled with #1224, with real repeats. The [recheck](../reviews/fab-menu-held-key-1/recheck-claude.md) ran them in the three engines and read each failure that the issue names, with mutations that it repeated itself and didn't take from the implementer's [record](checks/repeat-witnesses.txt). I read the titles myself.
- **`RD-196` properties 4 and 7.2:** the recheck read all 130 expected readings of the reviewer's cases and the architect's, the case that property 7.2 gives up, and the two changed older rows.
- **#1237 r1:** I ran the three witnesses myself at `e80d18030`. No `.mdx` file under `packages/material-x/src/` contains the retired address, and each of the four pages contains its component's. `extended-fab.mdx` contains `components/extended-fab` and not `components/floating-action-button`. The section of `icon-button.mdx` has no `width` and no list of deltas. The recheck compared the deltas with the pages.

**Every finding of the reviews is settled.**

| Finding | Settled |
| --- | --- |
| Feature proof, proof-1 and proof-2 | Repaired by the fifth amendment's rule. The recheck's cases H and C2 read the repair |
| Feature proof, proof-3 | [#1242](https://github.com/ausginer/material-x/issues/1242), tier A, open |
| Feature proof, the note on two <kbd>Enter</kbd> keys | Gone with the record of keys. The recheck's case X4 gives one `click` |
| Feature proof, the note on the listener for `keypress` | It has a row now, which fails without it |
| Recheck, proof-4 | The correction of `RD-196` above |

**The description of #1238 is true** at `e80d18030`, and closes #1224 and #1237. Its title, its byte count (7790 to 7829), its ten rows that fail on `main` and its six pages agree with the [report](fab-menu-held-key-report.md). Its sentence on the rule describes the rule, whose limit is the decision's.

**`verify`:** the full [run 52411153091](https://github.com/ausginer/material-x/actions/runs/52411153091) passed on `98909d171`. The commits after it change only records.

**Not covered,** as #1224 says: Safari itself, a screen reader, and a real keyboard's repeat.
