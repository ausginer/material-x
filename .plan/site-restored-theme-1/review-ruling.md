# #867's feature proof: the architect's ruling on `reviewer-1`, a restore without storage

**Ruled 2026-12-19 by the architect,** on the coordinator's task, on the [feature proof](../reviews/site-restored-theme-1/feature-proof-claude.md) committed at `a80f1d9bd`, which read the code at `2f7f1e201`. The governing texts were #807 r1, with `repo:RD-170` and `repo:RD-48` read at `5c8e2e5b8`. **#807 is amended to r2** by its Amendment 2. Neither decision changes, and no decision is minted.

## The conflict

Without storage, every access to `localStorage` throws. A restored page then has no stored state to compare with, and two texts gave it different rules:

- #807 r1 property 1 asked for _"the theme and the scheme that a load of it would have at that moment"_. A load without storage has the default theme and follows the system.
- `RD-170` property 5 says that _"without storage a pick recolours the page for the visit"_, and `RD-48` property 4 that _"without storage, the switch works for the visit"_. A step back is in the same visit.

At `2f7f1e201` the restored page followed the first rule for the theme and the second for the scheme (_nostorage_ in the proof's [readings](../reviews/site-restored-theme-1/checks/probes.txt)). On `main` at `5c8e2e5b8` nothing listens for `pageshow`, so the same restore keeps both picks.

## The ruling

**The decisions' rule applies, and #807's body is amended to it.** Where reading `localStorage` throws, a restored page keeps the theme and the scheme choice that it had when the visitor left it. Its controls show them, and it requests nothing. Where reading doesn't throw, property 1 stands: the page has what a load would have, also when the visit's last pick couldn't be stored.

**Why.**

- **Without storage, the page itself is the only record of the pick.** #807's harm is a page that doesn't show the visitor's choice. Taking a load's state would throw away the one choice that the page can know, which is that harm.
- **The decisions are the design that the owner approved,** and both name the visit as the lifetime of a pick without storage. Property 1 of r1 was written for storage that can be read, and its last sentence, _"with no stored choice it follows the system"_, describes storage without an entry.
- **A restore that keeps the page is what the cache gives with no script,** so the rule asks for nothing that a restore doesn't already have, and one rule covers the theme and the scheme.
- **Storage that can be read is the site's shared state,** because every page that loads reads it. A restored page that reads it follows it, as a page that loads does. When a pick couldn't be written, the page that the visitor returns to shows the stored state, as the next page that loads would.

**Rejected: a load's state without storage,** the default theme and the system's scheme. It is uniform with property 1, but it drops a pick made on the page that the visitor returns to, which `RD-170` property 5 and `RD-48` property 4 keep, and it changes the page on a step back with no new state to apply.

**Not ruled, because no page can know it:** a pick made on another page of a visit without storage. Each page keeps its own.

## What #807 r2 says

The body now has property 1 where reading `localStorage` doesn't throw, a property 5 where it throws, property 2 for the controls of any restored page, and property 3 for a restore without storage too. Its witness of properties 2, 3 and 5 is the row with every access to `localStorage` throwing, which picks a theme and the other scheme on Home, goes to a second page and back, and fails at `2f7f1e201`. The implementer's [notes](implementation-notes.md) state that rule, _"a pick or a choice made for the visit stands"_, and the code at `2f7f1e201` meets it for the scheme only.

## What the implementer owes on #867

1. **Read #807 r2.**
2. **The theme half of property 5:** where reading `localStorage` throws, a restored page keeps the theme picked on it, its inline roles, and the seed and variant in the popover and in Home's bar. The scheme half already holds.
3. **The row of property 5's witness** in `back-forward-cache.node.test.ts`, in Chromium: the page restored, its colours, its scheme, the top bar's switch, the popover and the bar, and no request from the step back. The six rows that pass at `2f7f1e201` stay unchanged.
4. **The witnesses, in Chromium:** the new row fails with the sources at `2f7f1e201`, and it fails with a mutation that drops the visit's dark scheme on a restore without storage. Both are recorded in the unit's [witnesses](checks/witnesses.txt).
5. **The notes** say where the theme's pick is kept on a restore without storage.

## What the recheck owes

The recheck of the feature proof reads the head against #807 r2: `reviewer-1` closed by the new row and by the proof's _nostorage_ probe in Chromium, the two witnesses of item 4 repeated, and the six rows and the proof's mutations M1 to M8 still caught or passing as the proof read them. Firefox and WebKit are read from CI's `verify` on the new head, where the row is skipped as its `runIf` says.

## Not read

The architect ran no probe. The readings are the proof's and the implementer's.
