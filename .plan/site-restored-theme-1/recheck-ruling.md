# #867's recheck: the architect's ruling on `reviewer-2`, a reset to the default theme without storage

**Ruled 2026-12-19 by the architect,** on the coordinator's task, on the [recheck](../reviews/site-restored-theme-1/recheck-claude.md) committed at `190a28302`, which read the code at `72146ec33`. The governing texts were #807 r2, with `repo:RD-170` and `repo:RD-48` read at `5c8e2e5b8`, and neither decision has changed on the branch or on `main` since. **#807 is amended to r3** by its Amendment 3, which adds to a witness and changes no property. No decision changes, and none is minted.

**#807's closure isn't accepted at `190a28302`.** Every property of r2 is met there, as the recheck reads, but the witness of property 5 that r2 names misses a case of that property. The merge waits for the row below, its recheck and a new acceptance at r3.

## The finding

Without storage, `apply-stored-theme.ts` leaves the root as it is on a restore, and `controls.ts` reads the visit's pick from the root's `data-seed` and `data-variant`. The one line of `packages/site/src` that removes those attributes on such a page is `picker.ts`'s branch for the starting selection, which this pull request adds (read at `72146ec33`). With that branch removed (N2), a page whose visitor picks a theme and then the default one comes back in the replaced theme, and every row passes (the recheck's [readings](../reviews/site-restored-theme-1/checks/recheck.txt), _reset_ and N2).

## The ruling

**A row reads the reset before the merge, and #807's witness of property 5 names it.** Property 5 already covers the case: the default theme picked on the page is the theme that the page was left with. Only the witness is short.

**Why.**

- **The code that the row would guard is this pull request's.** A finding that closes with a branch of its own repair untested leaves the next change free to break it.
- **The witness of property 1 already reads a reset,** where storage can be read. Property 5's witness was written in r2 without one, which is the architect's omission and not a new requirement.
- **One row on the open branch costs less than a finding of its own,** which would need its own issue, branch, pull request and review, for the same row.

**Rejected: registering a tier C finding and merging now.** It ships the fix sooner. But the row is small, and the merge holds no other work, so the time saved doesn't justify the extra unit and a closure whose witness misses a branch that the repair adds.

**Rejected: no row.** The behaviour is right at `72146ec33` (_reset_), but nothing would keep it right.

## What #807 r3 says

The witness of properties 2, 3 and 5 also picks a theme and then the default one in the popover on a page without storage, goes to a second page and back, and requires the default theme on the restored page and in its controls. It fails when `picker.ts` keeps the root's `data-seed` and `data-variant` when the default theme is picked. _Evidence_ has a line for the recheck's readings. No property changes.

## What the implementer owes on #867

1. **Read #807 r3.**
2. **A row of r3's added witness** in `back-forward-cache.node.test.ts`, in Chromium, where every access to `localStorage` throws: the page restored, the default theme's colours, no inline role, the scheme, the top bar's switch, the popover and Home's bar on the starting selection, and no request from the step back. A new row or a further step of the row without storage are both fine, provided the existing row's assertions stay. The seven rows that pass at `72146ec33` stay unchanged.
3. **The witness, in Chromium:** the row fails with N2, `picker.ts` keeping `data-seed` and `data-variant` with the starting selection, and passes at the head. It is recorded in the unit's [witnesses](checks/witnesses.txt).
4. **No change to `packages/site/src` is expected.** When the row fails at the head, stop and report it.

`reviewer-3`, the pull request's description, is the implementer's too, as the coordinator routed it. It can be done in the same pass.

## What the recheck owes

The recheck reads the new head against #807 r3: the new row, N2 caught by it, the seven earlier rows unchanged and passing, and `verify` passing on that head. The architect then accepts #807's closure at r3 on that head.

## Not read

The architect ran no probe. The code was read at `72146ec33`, and the readings are the recheck's.
