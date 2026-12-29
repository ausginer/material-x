# Ruling on the feature proof of #1238, and the work that is left

By the architect, on the coordinator's task, 2026-12-28, on the [feature proof](../reviews/fab-menu-held-key-1/feature-proof-claude.md) at `0c0753922`. The contracts are [#1224](https://github.com/ausginer/material-x/issues/1224) r1, [#1237](https://github.com/ausginer/material-x/issues/1237) r1 and the fifth amendment of [`repo:RD-196`](../decisions/RD-196.md), and this file restates none of their properties.

## The rulings

I ran the reviewer's cases again at `c4c202899`, with cases of my own, in the three engines ([readings](checks/repeat-rule.txt)). All his readings hold.

- **proof-1: accepted, and repaired by a simpler rule.** A key event says itself whether it is a repeat. A rule on that alone needs no record of the keys, so there is no press that it can miss.
- **proof-2: accepted, and repaired by the same rule.** There is no end of the rule that the return of the focus could be. #1224 names no such end.
- **proof-3: accepted.** It is [#1242](https://github.com/ausginer/material-x/issues/1242), tier A, and not this unit's. A trial closes both elements in the three engines ([readings](checks/item-removed.txt)).
- **The note on two <kbd>Enter</kbd> keys** goes with the record of keys.
- **The note on the listener for `keypress`:** it is needed. A page that stops `keydown` leaves the repeat's `keypress` as the only event that the FAB menu sees. #1224 has a witness for it.

**What the rule changes beyond the finding:** <kbd>Enter</kbd> held on an ordinary item, or on the FAB itself, no longer opens and closes the FAB menu again and again. That was so on `main`, and `RD-196` allowed it.

**One case is given up,** and property 7.2 names it: a page's listener that clicks an item at the `keydown` of a <kbd>Space</kbd>, and also stops each repeat before the FAB. The release then presses the FAB once. The record of keys covered this case. I know no page that does both.

**#1237 takes the icon button's page,** because it is the same section with the same fault, and one line. It also takes `extended-fab.mdx`, whose links lead to the plain FAB's page. I compared the links of every page, and there is no other.

## The implementer's work

1. **The rule,** in `packages/material-x/src/fab-menu/hooks/useItemClickFocus.ts`. The record of keys, its start when an item can't take the focus back, and the listener for `focusin` go. The rule for the time in which the FAB has the focus only for an item's `click` stays as it is. The [patch](probes/repeat-rule.patch.txt) is evidence that the rule works, and not a draft. The rule no longer belongs to an item's `click`, so its place and the hook's JSDoc are the implementer's to settle.
2. **The rows** that #1224 r1 owes. The present rows for #1224 pass with the rule and stay, except where one of them no longer proves anything of its own.
3. **Two older rows** in `tests/fab-menu/fab-menu.browser.test.ts` say what they don't do, because `userEvent.keyboard` releases a held key before it presses it again. Each has to do what its title and its comment say:
   - _"a repeat of the key"_, before the tasks of an item's `click`, sends a release and a new press. The list has a row for a new press already.
   - _"should stay open by the release of a held Space …"_ has the comment _"Only a repeat reaches the FAB"_, and what reaches it is a new press. It is the only witness of the listener for `keyup`, so it has to fail without that listener afterwards too.
4. **The two Storybook pages** of #1237 r1, properties 2 and 3.
5. **The records:** the status of `RD-196`'s fifth amendment, the unit's [report](fab-menu-held-key-report.md) with the size, and the title and description of #1238, which describe the first form.

## What the recheck covers

- #1224 r1: each witness, and its failure without the part that it is for.
- The reviewer's cases B to V and the architect's N1 to N9 on the new form. The expected readings are part 2 of [the readings](checks/repeat-rule.txt).
- The rest of `RD-196` property 7.2: the keys before the tasks of a `click`, with the two changed rows.
- #1237 r1, properties 2 and 3. Property 1 is proved, and its four files don't change.
