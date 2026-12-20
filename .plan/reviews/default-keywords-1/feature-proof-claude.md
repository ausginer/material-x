# Every other component's default has a keyword — feature proof

**Files were read at:** `690f2bdea` (`material-x/default-keywords-1`, slot `i`, clean, equal to `origin`), the head of #889. **Diff reviewed:** `20120038e` to `690f2bdea`. **Requested by** the coordinator.

**Governing records:**

- #872 r2, read with `node .scripts/finding.ts 872`, which reports revision 2 as the current one.
- `repo:RD-194` properties 1 to 3 and 6, and `repo:RD-195` property 5 and property 3's last sentence, at `20120038e`. Between `20120038e` and the head, the only changes to either are the status sentences that name #889.
- The [plan](../../default-keywords-1/default-keywords-plan.md) at `806110930`, with the three names that the owner approved: `regular`, `none` and `fit-content`. The implementer's [note](../../default-keywords-1/default-keywords-note.md) and its `checks/`.

**Lens:** feature proof. Each claim below comes from my own reading or run, or from the CI run that I cite. The commands, outputs, mutations and probes are in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt). I changed nothing in the tree. Each mutation and probe was restored, and `git status` was clean after each one.

**Verdict: accepted, with one tier C finding routed to the architect (`reviewer-1`).** `verify` passes on the head in the three engines. #872's two properties and their witnesses hold, and so do `RD-194` properties 1 to 3 and 6 for each attribute that the finding lists, `RD-195` property 5 and property 3's last sentence, and the plan's ruling on `closedby`. The 19 mutations fail their rows in Chromium, Firefox and WebKit. `reviewer-1` holds the merge only if the architect reads `RD-194` property 3 as covering the extended FAB story's `extended` control.

## Scope

**Covered.**

- A reading of every enumerated attribute of `packages/material-x/src` (`@attribute(Str as ConverterOf<…>)`). They are the finding's attributes, the button family's `color`, `size` and `shape`, `mx-divider`'s `orientation`, and `mx-text-field`'s `type` and `inputmode`, as the plan's reading 1 says.
- For each element and attribute of the plan's _The keywords_: the type, the `@attr` line, the Playground story's control and render, and the code and selectors that read the attribute. I searched for `hasAttribute`, `getAttribute`, property reads, and attribute selectors on each attribute name, in source and in the built sheets.
- `DialogClosedBy`, its `@attr` line, `transfer` in `dialog.ts`, and the D5 rows.
- The eleven content entries of the plan's reading 8, `readControls`, `checkContent`, and the controls of the built pages.
- The rows file `tests/default-keywords.browser.test.ts`, against #872's property 1 and the plan's table of what a row reads.
- CI's `verify` run `50621559255` on the head: every job, and the affected files in the `firefox` and `webkit` jobs.
- Locally in Chromium: the affected files unmutated, and the site's rows on a fresh build.
- Locally in Chromium, Firefox and WebKit: 19 mutations, my probe of a keyword set after another value, and a probe of `:state(default)`.
- The size reading, rebuilt from the head and from the head with `20120038e`'s `FABCore.ts`, and the minified `complete` bundle of each.

**Not covered.**

- Format, lint and typecheck: I read them from CI's `static` job, which passes. I didn't run them again.
- Visual rows: CI's. The 27 visual files pass in the `chromium` job at the head.
- The `.mdx` pages' prose. The plan's _Rejected_ leaves it out of the unit, and #872 has no property for it. Each page still says what the absence selects, which stays true.

## Engines

**From CI** (`verify` `50621559255`, head `690f2bdea`, conclusion success). Every job passes. In the `firefox` job (277 files passed, 3 skipped) and in the `webkit` job (276 passed, 4 skipped), each of the 67 affected browser files passes, `tests/default-keywords.browser.test.ts` (26 rows) among them. The skipped files are `axe.browser.test.ts`, `closing-place.browser.test.ts`, the site's `back-forward-cache.node.test.ts` and, in WebKit, `forced-colors.spec.browser.test.ts`. None of them is an affected file.

**Locally, Chromium, unmutated.** The rows file: 26 passed. The behavior and spec files of `tests/` for the button family, cards, dialog, divider, FABs, menu, navigation, search, select, slider, snackbar and tabs, with the rows file: 68 files, 3276 passed, 7 skipped. The site's rows on a fresh build, which runs `checkContent` on each entry: 19 files, 669 passed. During part of these runs, another session's Firefox probe was running on the same host.

**Mutations repeated in the three engines.** I repeated all 19 of the implementer's mutations: the required property is the same for each element, and custom states, selectors, layout, popovers and the top layer are mechanisms that engines implement differently. The rows file also passes unmutated in Firefox and WebKit locally. Each mutation fails the same rows in each engine, and no other row:

| Mutation | Kind | Rows failed, in each engine |
| --- | --- | --- |
| `card/styles/default`: `:host(:state(filled))` gets another background | state | `mx-card variant` |
| `card/styles/interactive`: `:host(:state(filled)) .host` gets another background | state | `mx-button-card`, `mx-link-card` `variant` |
| `fab/styles/default`: `:host(:state(regular)) .host` gets another size | state | both FABs' `size` |
| `fab/styles/default`: `:host(:state(tertiary)) .host` gets another background | state | both FABs' `color`, with and without `tonal` (4) |
| `FABCore.ts`: `:state(extended)` for `Bool.from(newValue)`, as at `20120038e` | code | both FABs' `extended` |
| `menu/styles/default`: `:host(:state(standard))` gets another background | state | `mx-menu color`, `mx-select color` |
| `divider/styles/default`: `:host(:state(full-width))` gets a start padding | state | `mx-divider inset` |
| `slider/styles/default`: `:host(:state(xsmall)) .track` gets another block size | state | `mx-slider size` |
| `IconButtonCore.ts`: `default` writes the state `wide` | code | the three icon buttons' `width` |
| `TabsCore.ts`: `secondary = value !== null` | comparison | both tabs' `variant` |
| `TabsCore.ts`: `scrollable = value !== null` | comparison | both tabs' `layout` |
| `tabs/styles/bar/tokens.ts`: `:host([variant])` for the secondary set | selector | both tabs' `variant` |
| `tabs/styles/bar`: `:host([layout]) .bar` | selector | both tabs' `layout` |
| `navigation-bar.ts`: `value !== null` | comparison | `mx-navigation-bar layout` |
| `navigation/styles/bar`: `:host([layout])` | selector | `mx-navigation-bar layout` |
| `search-view.ts`: presence for `'docked'` in `place()` and in the `layout` callback | comparison | `mx-search-view layout` |
| `search/styles/view`: every `[layout='docked']` as `[layout]` | selector | `mx-search-view layout` |
| `dialog/styles`: every `[layout='full-screen']` as `[layout]` | selector | `mx-dialog layout` |
| `snackbar/styles`: `[layout='stretch']` as `[layout]` | selector | `mx-snackbar layout` |

These agree with the implementer's Chromium record, row for row. My mutations are my own edits of the same mechanisms, and each diff is in the checks. The site's mutation of `readControls` runs in Node and not in a browser. Repeated once, it fails #848's first row with _None_ in the control and in _Variants_, and one `mx-fab` without `extended`, as the note's reading has it.

**Read from the implementer's record and not repeated:** nothing. Every mutation of the note is repeated above.

## Property by property

| Property | Reading |
| --- | --- |
| #872 property 1, the reading of types, `@attr` lines and stories | Holds. Each type of the plan's table lists its keywords in the plan's order: `IconButtonWidth`, `CardVariant`, `FABSize`, `FABColor`, `FABExtended`, `MenuColor`, `TabsVariant`, `TabsLayout`, `DividerInset`, `DialogLayout`, `NavigationLayout`, `SearchViewLayout`, `SliderSize` and `SnackbarLayout`. The `@attr` line of each of the 18 elements names the same keywords and says _"Without the attribute, `<keyword>`"_. `extended`'s line says what `none`, `open` and `closed` draw. Each Playground story passes the chosen keyword as it is, with no story-local union and no `=== … ? undefined`, and its default arg is the default's keyword. Each control offers every keyword of its type, but the extended FAB story's `extended` control (`reviewer-1`). |
| #872 property 1, the rows | Holds. One row for each element and attribute, 26 in all. Each creates the element with the keyword and one without the attribute, reads what the plan's table names, and finds them equal. The note's departures read more than the table: the tab indicator's inline size, the bar's `overflow-x`, and the card's `::before`, `::after` and outline. Each row fails with its mutation in three engines (above). My probe also reads each element after the keyword replaces another value, against an element whose attribute is removed. All 26 are equal in the three engines, and each differs from the other value's look. |
| `RD-194` property 2, no second source | Holds. No code tests these attributes for presence. The comparisons are `=== 'secondary'`, `=== 'scrollable'`, `=== 'horizontal'`, `!== 'docked'` and `=== 'docked'`. The custom states that `switchState` writes for a default's keyword are `filled`, `regular`, `tertiary`, `standard`, `full-width`, `xsmall` and `default`, and no rule of the element that writes one reads it. In the built sheets, the only rules on a state named by a default's keyword are another element's own value: the button family's `xsmall` and `standard`, the FAB's `primary`, and the divider's `vertical` in the cards' `::slotted(mx-divider:not(:state(vertical)))`. The only attribute selector on such a keyword is the dialog's `[layout=full-screen]`, which is not a default. `useFABBehavior` writes `:state(extended)` for `open` and `closed` alone, so `none` draws as the absence. |
| `RD-194` property 6 and the plan's ruling on `closedby` | Holds. `DialogClosedBy` is `'closerequest' \| 'any'`. The `@attr` line names both, says what each closes on, and says that the absence selects `closerequest`. `none` is not in the type. `transfer` in `dialog.ts` is unchanged: `any` for `any`, `closerequest` for any other value. The D5 rows, _"without closedby"_ and _"with closedby="closerequest""_, pass unedited. The story passes `closedby` as it is, and `dialogs.ts` still has it in `omitted`. No row of property 1 is owed for it. |
| #872 property 2 and `RD-195` property 5 | Holds. Each of the eleven entries names the default's keyword in `defaults` and has no `absences` label for that attribute. `icon-buttons.ts` adds `width: 'default'` to its three. Both FAB entries name `size: 'regular'`, `color: 'tertiary'` and `extended: 'none'`. No playground markup writes a default's keyword on its subject. `checkContent` checks every attribute in `defaults`, `omitted` ones included, against the type, so the FAB page's `extended: 'none'` is checked. The site builds, and its 669 rows pass. In the built pages, the default's keyword is the choice whose value is `(absent)`, in the type's order, for example _Narrow_, _Default_ (`(absent)`), _Wide_ and _Xsmall_ (`(absent)`), _Small_ … |
| `RD-195` property 3's last sentence | Holds. `readControls` gives an attribute that both `defaults` and `alwaysPresent` name no choice for the default's keyword and none for its absence. Every other case is unchanged. The built extended FAB page offers `extended` as _Open_ and _Closed_, and #848's first row passes unedited and fails with the mutation above. The JSDoc of `readControls` and of `ContentEntry.alwaysPresent` says so. |
| Size reading | Reproduced. At the head, all 56 rows equal `checks/size-unit.json`. With `20120038e`'s `FABCore.ts` at the head, all 56 equal `checks/size-before.json`. The note's cause for `complete`'s −135 B is answered by the bundles (below). |

## Baselines

No baselines proposal exists at the head: #889 has no `record-baselines` label. The plan and the note say that no visual row changes what it draws, and the built sheets and the mutation readings agree. CI's visual rows pass at the head. So I launched no `baselines` pass, and no inspection is owed or pending.

## Findings

### reviewer-1

**The extended FAB story's `extended` control offers `open` and `closed`, and not `none`.**

- **Tier:** C. No consumer sees a different element. The `@attr` line names `none`, and `link-fab.stories.tsx` offers it.
- **Current behaviour:** `fab/extended-fab.stories.tsx`'s Playground control for `extended` has `options: ['open', 'closed']`, the same as before the unit. Its `color` and `size` controls offer every keyword of their types. `fab.stories.tsx` has no `extended` control. `link-fab.stories.tsx` offers `none`, `open` and `closed`.
- **Why it is a problem:** `RD-194` property 3 says that _"a story's control for the attribute offers its keywords"_, and `FABExtended` is `'none' \| 'open' \| 'closed'` now. The plan's _Design_ says that the stories of reading 7 _"offer each attribute's keywords from its type"_, and `extended-fab.stories.tsx` is one of them. The plan names `none` only for `link-fab.stories.tsx`. `RD-191` and `RD-195` property 3 leave `extended`'s default out of the extended FAB's site page, because the plain FAB that it draws is another component. Neither decision talks about stories.
- **Evidence:** `fab/extended-fab.stories.tsx` lines 88 to 91 at `690f2bdea`.
- **Required property:** the extended FAB story's `extended` control offers every keyword of `FABExtended`, or a ruling says that `RD-191`'s exception also applies to that story.
- **Routed to** the architect. This is a question of how far `RD-194` property 3 reaches. If the architect reads it literally, the change is one control before merge. If the exception carries, nothing changes.

## Observations, not findings

- **`complete`'s −135 B Brotli.** The minified `complete` bundle, built with rolldown as the size preset builds it, differs in one statement only: the `extended` callback. The bundle grows by 15 bytes, from 349126 to 349141, and its Brotli output shrinks from 55545 to 55410 bytes. No code is removed. The decrease comes from Brotli's encoding of the new text, not from smaller code. One likely cause: the callback's minified parameters changed from `(t,n)` to `(e,t)`, the same as those of the `color` and `size` callbacks next to it. That is an inference, not a measurement.
- **`:state(default)`.** In Chromium, Firefox and WebKit, `CSS.supports('selector(:state(default))')` is true, a sheet keeps a rule on `mx-icon-button:state(default)`, and an icon button with `width="default"` matches `:state(default)`. Only lightningcss refuses the selector, as the note says. No style or contract depends on it (`RD-194` property 5). The note proposes it to the architect as an observation.
- **The icon buttons' story order.** The `width` controls of the three icon button stories offer `default`, `wide`, `narrow` (or `default`, `narrow`, `wide`), not the type's order. `RD-194` property 3 asks for no order, and the site's control follows the type.
- The plan's reading 11, the FAB page's token table, remains open with #885, as the note says.
