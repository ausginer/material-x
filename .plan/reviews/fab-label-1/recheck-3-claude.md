# #918 (Closes #914 r2): recheck of the site's FAB entry

**Files read at `428ce292a`**, the head of `material-x/fab-label-1` and of #918, in slot e. The change read is `923542ccc..428ce292a`.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing record:** [#914](https://github.com/ausginer/material-x/issues/914) revision 2, the last item of property 4.

**Verdict: the item holds, there is no new finding, and #918 is accepted at `428ce292a`, on the condition that the full `verify` run passes there.** Run [51002275821](https://github.com/ausginer/material-x/actions/runs/51002275821) was pending when I read it, and the coordinator follows it. The full run on `703982f36`, which the [second recheck](recheck-2-claude.md) waited for, was cancelled, so this run is the reading for that commit's tests too.

## Scope

- **Read:** the whole change, which is one text of the site and the unit's record; and, for the heading of property 4, each line about a FAB with a name, a label or an icon in material-x's source and pages and in `packages/site`.
- **Not run:** no test. The change is text, and its witness in #914 r2 is the review's reading.
- **What stands:** the readings of properties 1 to 3 and of the other places of property 4, in the [feature proof](feature-proof-claude.md) and its two rechecks. No file that they read for those has changed since `703982f36`.
- **Baselines:** no proposal is recorded, and none is owed.

## Property 4's last item: holds

Item _Name_ of `accessibility` in `packages/site/src/components/content/floating-action-button.ts` says: _"A FAB with no label in its default slot needs an aria-label: the icon isn't part of its name."_ The need depends on the empty slot, and no longer on a FAB that shows only an icon. It agrees with the `@slot` lines, with item _Name_ of `fab.mdx` and with the site's extended FAB entry. The entry's own examples have no label and set `aria-label`.

**No other text contradicts the `@slot` lines.** The other texts that ask for an `aria-label` on something that shows only an icon are about a tab and about a button in a button group.

## Correction to the first recheck

The [first recheck](recheck-claude.md) says of `reviewer-2` that _"No other text of the FAB pages contradicts the `@slot` lines"_, at `067819338`. **That was wrong:** this entry did, with _"A FAB that shows only an icon needs an aria-label"_. The architect found it at `923542ccc`.

## Findings

None.
