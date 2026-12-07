# #590, a collapsed rail's label: feature proof

**Files read at `15c1b3a36`**, the head of `material-x/rail-label-wrap-1` and of #590, detached in slot f. **Diff reviewed:** `d7c9010ae..15c1b3a36`: `3de1b96a9`, the implementation and its record, and `15c1b3a36`, `RD-142`'s status sentence. Written by the reviewer on 2026-12-06.

**Governing records:** [`repo:RD-142`](../../decisions/RD-142.md) properties 1 to 3, and the rail plan's [R4 and R8 as they read from 2026-12-06](../../navigation-rail-1/navigation-rail-plan.md#rd-142-2026-12-06), with what the unit also owes. The implementer's record: the report's [_RD-142, the collapsed item's label_](../../navigation-rail-1/navigation-rail-report.md#rd-142-the-collapsed-items-label-2026-12-06) and [`checks/rd142-witnesses.txt`](../../navigation-rail-1/checks/rd142-witnesses.txt).

**Verdict: the three properties hold, in the three engines. One Tier C finding: R8's long-word row can't fail for a missing hyphenation in any engine, while Chromium and Firefox hyphenate a language that the row could use ([`reviewer-1`](#reviewer-1)). I accept the unit at `15c1b3a36`.** `verify` run [47710029663](https://github.com/ausginer/material-x/actions/runs/47710029663) passed on `15c1b3a36`. Its `firefox` and `webkit` jobs passed the affected files: the rail's spec file (137 tests), the bar's (79), the rail's and the bar's browser files, and the site's chrome rows (73). Its `chromium` job passed them too, with the rail's and the bar's visual rows against the existing baselines.

## Readings

1. **Property 1.** `styles/rail/tokens.ts` drops `leading-space` and `trailing-space` from the item layouts' grouper, and the item's vertical layout has no `padding-inline`. In the token store, only `md.comp.nav-rail.item.vertical` has these two names, _"Nav rail item vertical icon leading-space"_ and _"… icon trailing space"_. The horizontal set has only `full-width.leading-space` and `full-width.trailing-space`, which the grouper already dropped, so an expanded rail's items don't change. Nothing else in the item's sheet read `--_leading-space` or `--_trailing-space`. The bar's vertical set has neither, so its items had no inline padding before and have none now. R4's four width rows and the _Components_ row pass in the three engines, and P1 fails them in each ([mutations](#mutations)).
2. **Property 2.** The shared item sheet gives `.label` `hyphens: auto` beside `overflow-wrap: anywhere`, so it applies in the bar, the collapsed rail and the expanded rail. The language reaches the slotted text: in Chromium and Firefox, a collapsed item in a `lang="de"` rail hyphenates _Donaudampfschifffahrtsgesellschaft_ as a reference box of the label's width and type does, line for line. WebKit breaks it between letters, uncut ([output](checks/label-hyphenation.txt)).
3. **Which engines hyphenate.** By [probe](probes/hyphenation.ts) ([output](checks/hyphenation.txt)), with `overflow-wrap: normal`:

   | Engine | English, 64px | German, 96px | German, `hyphens: manual` |
   | --- | --- | --- | --- |
   | Chromium | one line, overflows | `Donaudampfs / chifffahrtsges / ellschaft` | one line, overflows |
   | Firefox | one line, overflows | `Donaudampf / schifffahrtsge / sellschaft` | one line, overflows |
   | WebKit | one line, overflows | one line, overflows | one line, overflows |

   The report is right that no engine hyphenates English. Chromium and Firefox hyphenate German.

4. **Property 3.** The site's pre-upgrade item has `padding: 10px 0 6px` and `hyphens: auto`, and the bar's rule no longer resets the inline padding. The site's rows pass, 100 of 100, G5 among them. The site plan's mutation is read from the implementer's record: the sheet as at `d7c9010ae` fails G5 at 700px on `/components/` and at 1280px on Home.
5. **#586.** `git merge-tree` merges `15c1b3a36` with #586's head `416333302` with no conflict. #586 removes the expanded rail's pre-upgrade rules and keeps the collapsed item's rule that this unit changes. On the merged tree's `packages/site`, the site's rows pass, 103 of 103.
6. **The documentation.** The rail's and the bar's pages say that a long label wraps between words, and that a word wider than the item is hyphenated where the browser hyphenates the page's language. That agrees with readings 2 and 3.
7. **Baselines.** The rail's and the bar's visual rows draw _Home_, _Inbox_, _Favorites_ and _Settings_, each narrower than 64px in `label-medium`, so no visual row draws a collapsed label wider than 64px, and the `record-baselines` label isn't owed. The implementer's byte-identical captures agree, and `verify`'s `chromium` job passes the 8 visual rows against the existing baselines.
8. **Unmutated, in Chromium:** `tests/navigation`, 8 files, 271 passed (the 8 visual rows not run). The site's rows, 100 passed. `just typecheck` in material-x passes. `just lint` on the changed TypeScript files passes. ESLint warns only that it has no configuration for the CSS file, and ignores it.

## Findings

### reviewer-1

**Tier C. R8's long-word row can't fail for a missing hyphenation in any engine, though Chromium and Firefox hyphenate a language that it could use.**

- **Current behaviour.** _Should break the word inside the item, uncut, where the engine hyphenates it and where it does not_ sets `lang="en"`, which none of the three engines hyphenates (reading 3). Its hyphenated branch never runs, so the row passes with `hyphens: auto` removed, in the three engines (P2a). The same row for a German word fails without hyphenation in Chromium and Firefox, and passes unmutated in all three engines ([probe](probes/label-hyphenation.spec.browser.test.ts.txt)). Only _should hyphenate the label_ fails P2a, and it reads the computed `hyphens`, not a hyphenated line. So no row shows that the item's language reaches the slotted label and that the engine hyphenates it there.
- **Why it is Tier C.** The code behaves correctly: reading 2 shows the hyphenation in Chromium and Firefox. Only the witness is missing. The report says that the hyphenated branch _"isn't exercised in `verify`"_ because no engine hyphenates English. That is true, but the engines do hyphenate another language.
- **Requirement.** R8's witness: _"It fails … in an engine that hyphenates the page's language, without hyphenation. The unit's report says which engines hyphenate."_ The report says which engines don't hyphenate English, not which engines hyphenate.
- **Required property.** In an engine that hyphenates the row's language, R8's long-word row fails without hyphenation, and the report names the engines that hyphenate that language.

## Mutations

[Script](probes/mutate.py), [transcript](checks/mutations.txt). Each mutation was run with the rail's spec file and the label probe, in Chromium, Firefox and WebKit, one engine at a time. The probe's German and English cases are marked _de_ and _en_.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| **P1:** the vertical set's leading and trailing spaces as the item's inline padding, in the sheet and the grouper | R4's 4 width rows, _Components_, several words | the same 6 | the same 6 |
| **P2a:** no `hyphens` on the label | _should hyphenate the label_, probe _de_ | the same 2 | _should hyphenate the label_ |
| **P2b:** `overflow-wrap: normal` on the label | the long-word row, probe _en_ | the same 2 | the long-word row, probe _en_ and _de_ |

Each mutation fails a row of the unit in each engine. P2a's long-word row is [`reviewer-1`](#reviewer-1). WebKit doesn't hyphenate German, so P2a doesn't fail the probe's _de_ there, and P2b fails it.

**From the implementer's record, in Chromium:** `white-space: nowrap` on the label fails the four wrapping rows, and the site's sheet as at `d7c9010ae` fails G5 twice.

## Scope

**Covered:** the diff `d7c9010ae..15c1b3a36`; `RD-142`'s three properties, R4 and R8; the token sets that the grouper reads; hyphenation in the three engines, by probe; the mutations of each property's mechanism, in the three engines; the site's rows, at the head and merged with #586; the documentation pages; whether a baseline changes; `verify` on the head.

**Not covered:** the visual rows beyond `verify`'s pass, which are CI's. Safari on macOS, which `safari.yml` runs outside the gate. The bar's own label rows beyond `tests/navigation`'s unmutated pass: the bar takes property 2 from the same sheet, and the mutations were run on the rail's file.

## Routing

- **The implementer:** `reviewer-1`, if it is fixed on this branch.
- **The coordinator:** whether `reviewer-1` is fixed before #590 is armed. If it isn't, it outlives the branch, and the architect registers it as an issue ([`findings.md`](../../../.agents/docs/findings.md#registering)).
