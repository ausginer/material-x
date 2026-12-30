# Ruling on the recheck of #1255

Ruled 2026-12-30 by an architect who didn't write this unit, on the [recheck](../reviews/release-update-1/recheck-claude.md) of #1255, read at `d4635744f`, on the coordinator's task. The code is that of `b320aa1e9`. I read the recheck's runs and mutations and didn't repeat them. My own [readings](checks/recheck-ruling.txt) are on `recheck-1` alone.

| Subject | Ruling |
| --- | --- |
| [#1218](https://github.com/ausginer/material-x/issues/1218) revision 3 | Accepted for closure, in a comment on the issue |
| `recheck-1`, tier A | A finding of its own: [#1281](https://github.com/ausginer/material-x/issues/1281). It doesn't hold this unit |

## `recheck-1`

**It is a finding.** A page's element that changes a `slot` attribute is correct use, and the result that a visitor sees is wrong. That `main` has it too doesn't excuse it, but #1218 doesn't promise it: its property 4 is about the selected tab that leaves, and here the tab that the page selects has left.

**It is wider than the recheck says:**

- **The scroll is wrong too.** The first bar scrolls to its end, and the second bar doesn't show the tab that the page selected, in the three engines.
- **The other order has the motion too.** When the page selects the tab and then changes its `slot`, the first bar's motion goes on in the second bar, in Chromium and Firefox.
- **`append` is right,** because the second bar takes the tab at once.

**No new decision is needed.** `RD-126` says which container a tab belongs to, and `RD-160` property 8 and `RD-270` properties 1 and 4 say what that container does. Only the order _select, then change the `slot`_ needed a property, which is in the issue.

**It isn't repaired here.** The scroll is a second effect of the same cause, so a condition on the motion alone wouldn't do, and #1241 changes the same lines. The repair starts when both pull requests are on `main`.

## The merge with #1241

**Whichever comes second starts a motion only at the item whose indicator a frame drew last, and only while its own slot still has that item at the selection.** The ruling on #1241 says _while the container still holds that item_. That isn't enough: until its `slotchange`, a container still holds a tab that left by its `slot` attribute, and #1218's two rows of that attribute then fail. [What the merge has to keep](feature-proof-answers.md#what-the-merge-with-1241-has-to-keep) has the rest, and the joined code gets the short recheck that the ruling on #1241 asks for.

## Not read

- The joined code. I read the author's trial and didn't repeat it.
- Safari itself, and the painted pixels.
