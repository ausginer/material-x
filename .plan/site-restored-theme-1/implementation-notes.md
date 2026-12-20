# A page restored from the back/forward cache — implementation notes

**Written 2026-12-19 by the implementer, on `repo/site-restored-theme-1`,** for #807 r1, from `main` at `5c8e2e5b8`. The decisions that the body names, `repo:RD-170` and `repo:RD-48`, were read at that commit: the task named no commit for them, and neither file's properties changed after the finding's last amendment. **Updated 2026-12-19** for #807 r2, on the architect's [ruling](review-ruling.md) at `952218a23`, with the decisions read at `5c8e2e5b8`. **Updated again 2026-12-19** for #807 r3, on the architect's [ruling on the recheck](recheck-ruling.md) at `2e618de21`. Neither decision changed after `5c8e2e5b8`.

## What changed

- `packages/site/src/theme/apply-stored-scheme.ts` and `apply-stored-theme.ts`, which the head inlines, apply the stored choice and theme again on a `pageshow` whose `persisted` is true. Each now writes the whole state: without a choice it removes the root's `data-scheme`, and without a valid entry it removes `data-seed`, `data-variant` and every role of the root's style. Without storage they leave the root as it is, so a pick or a choice made for the visit stands. The head adds these listeners first, so the modules' listeners read the root that they wrote.
- **Where reading `localStorage` throws, the root keeps the visit's pick of a theme** (property 5). `picker/picker.ts` writes the picked seed and variant to the root's `data-seed` and `data-variant` with the roles, and removes them with the starting selection, so the root names the theme that it has. On a restore without storage the head's script leaves the root as it is, and `controls.ts` reads the visit's pick there and changes nothing. With storage the head's script writes both attributes again from the stored entry, as before.
- `scheme-switch.ts` reads the choice and the system's scheme again on such a `pageshow`, so the top bar's switch and every bound `mx-switch` show them.
- `picker/controls.ts` reads the page's selection from the root again on such a `pageshow`, and sets it only when the seed or the variant differs. The restored selection is the page's selection, as the loaded one is, so Home's bar doesn't take it for a pick and load the picker. `initialSelection` becomes `isPageSelection()`, because the page's selection now changes, and `picker.ts` and `home/home-entry.ts` use it.

Nothing is requested on a restore: the stored entry carries its colours, so neither the picker nor the schemes load (property 3).

## Rows

`packages/site/tests/rows/back-forward-cache.node.test.ts`, in Chromium with `--disable-back-forward-cache` dropped from Playwright's arguments, at `/` with the popover mounted and at `/roadmap/` without it. Each requires that the last `pageshow` was `persisted` (property 4), and reads the body's surface, the root's computed `color-scheme`, the root's inline roles and the top bar's switch, and on Home the popover's and the bar's seed, variant, _Dark_ switch and text (properties 1 and 2):

- Coral under _Vibrant_ and the dark scheme picked on `/components/`;
- the starting selection and the system's scheme picked there, from a stored Coral and dark;
- nothing changed there, with every request of the context counted from the step back (property 3).

One more row runs at `/` alone, with every access to `localStorage` throwing on every page: Coral under _Vibrant_ picked in the popover and the dark scheme with the top bar's switch on Home, then `/components/` and back. It reads the same values, the popover's and the bar's controls, and the requests from the step back (properties 2, 3 and 5).

A last row runs at `/` without storage too: Coral, then the starting seed, picked in the popover on Home, then `/components/` and back. It reads the default theme's light colours, no inline role, the system's scheme, the top bar's switch off, the popover and the bar on the starting selection, and no request from the step back (properties 2, 3 and 5, as #807 r3's witness adds).

The row is skipped in the Firefox and WebKit projects, where a step back loads the page again.

## Witnesses, Chromium

[`checks/witnesses.txt`](checks/witnesses.txt): with `packages/site/src` as on `main`, the four rows of properties 1, 2 and 4 fail and the two of property 3 pass. With this branch's sources all six pass, with the picker, Home and scheme rows. A mutation that sets every restored selection and doesn't mark it as the page's fails the property 3 row at `/`, with the picker's two requests.

For property 5, the row without storage fails with the sources at `2f7f1e201`, where the restored page has the default theme with the dark scheme, and passes with the repair. A mutation that drops the visit's dark scheme on a restore without storage fails it too.

For #807 r3, the last row fails, alone, when `picker.ts` keeps `data-seed` and `data-variant` with the starting selection (the recheck's N2): the page comes back in Coral's colours. It passes at the head with the seven earlier rows, which are unchanged.

## Not covered

What the finding's _Not read_ names: Firefox's and WebKit's caches, and a page restored with its popover open.
