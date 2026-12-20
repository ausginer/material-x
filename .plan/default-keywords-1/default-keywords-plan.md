# Every other component's default has a keyword — plan

**Planned 2026-12-20 by the architect, on `material-x/default-keywords-1`,** for #872 r2, decisions at `20120038e`, requested by the coordinator. Read at `20120038e`, which is `origin/main` after #868. The finding's body is the contract, with [`repo:RD-194`](../decisions/RD-194.md) properties 1 to 3 and 6 and [`repo:RD-195`](../decisions/RD-195.md) property 5. This plan holds the readings, the keywords that `RD-194` property 1 leaves to it, the design and the work list, and restates no property and no witness. No decision is minted. The unit changes public types and `@attr` lines under `RD-194`, one line of `mx-fab`'s runtime, the stories, and the site's content entries and controls under `RD-195`. [#868's plan](../group-own-value-1/group-own-value-plan.md) did the same for the button family, and this plan follows its shape.

## Readings

All at `20120038e`, from the source, unless a reading names another place.

1. **The enumerated attributes are the finding's list and no other.** Every `@attribute(Str as ConverterOf<…>)` in `packages/material-x/src` is an attribute of _What happens_, one of the button family's `color`, `size` and `shape` (#802's, done by #868), `mx-divider`'s `orientation`, whose type names its default `horizontal`, or `mx-text-field`'s `type` and `inputmode`, which the field passes to its native `<input>` (`RD-194` property 6). `TextFieldType` names `text`, the native `type`'s default.
2. **Two ways from an attribute to its look.**
   - **A custom state of the value:** `switchState` writes a state named by the value, for `variant` of the three cards (`card.ts`, `InteractiveCardCore.ts`), `color` and `size` of the two FABs (`FABCore.ts`), `color` of `mx-menu`, `inset` of `mx-divider`, `size` of `mx-slider` and `width` of the three icon buttons (`IconButtonCore.ts`). `mx-select` writes its `color` on its `mx-menu` with `setAttribute`.
   - **A comparison with one value:** `TabsCore.ts` writes `tabs-secondary` and `tabs-scrollable` on each tab for `value === 'secondary'` and `value === 'scrollable'`, and the bar's sheets read `[variant='secondary']`, `:not([variant='secondary'])` and `[layout='scrollable']`. `mx-navigation-bar` gives `NavigationCore` `value === 'horizontal'`, and its sheets read `[layout='horizontal']` and `:not([layout='horizontal'])`. `mx-search-view` compares with `'docked'` in `place()` and in its `layout` callback, and its sheets read `[layout='docked']` and `:not([layout='docked'])`. `mx-dialog`'s sheets read `[layout='full-screen']`, and `mx-snackbar`'s `[layout='stretch']`; neither element's code reads `layout`.
3. **No style reads a default's state or value.** Each default's declarations are on `:host` with no scope: the cards' renderers take no variant for the filled set, `fab/styles/color/tokens.ts` scopes only `primary` and `secondary`, `fab/styles/size/tokens.ts` only `medium` and `large`, the tonal and extended sets leave `tertiary`, `tertiary-container` and `small` unscoped, `menu/styles/default/tokens.ts` renders the standard set on `:host`, `slider/styles/size/tokens.ts` renders `xsmall` unscoped, `button/styles/icon/tokens.ts` scopes only `wide` and `narrow`, and `divider/styles/default/main.styles.css` reads only `start`, `middle` and `vertical`. Each negated selector names a value other than the default: `:not(:state(outlined))` of the card, `:not([variant='secondary'])` and `:not(:state(tabs-secondary))` of the tabs, `:not([layout='horizontal'])` and `:not(:state(layout-horizontal))` of the navigation bar, `:not([layout='docked'])` of the search view. These are readings of the style sources; _Checks_ owes a reading of the built sheets.
4. **`extended` is the one attribute whose code a keyword would reach.** `useFABBehavior` writes `:state(extended)` for `Bool.from(newValue)`, which is true for any value, and `:state(open)` for `'open'`. A keyword for the plain FAB would draw a closed extended FAB.
5. **`mx-dialog`'s `closedby` is a native attribute's.** `useAttributes` transfers it to the native `<dialog>` as `'any'` for `any` and `'closerequest'` for any other value, as `repo:RD-151` property 8 says. `RD-151`'s amendment rejects `none`, which would stop Escape. The dialog plan's D5 rows read a dialog without `closedby` and one with `closedby="closerequest"`, and `DialogClosedBy` is `'any'` alone.
6. **Material's names.** From `m3-spec/` and tproc's store: the icon button's widths are _Narrow_, _Default_ and _Wide_ (`icon-buttons.md`, _Widths_ and _Configurations_). The cards are _Elevated_, _Filled_ and _Outlined_. The FAB page names its sizes _FAB_, _medium FAB_ and _large FAB_; its default's token set `md.comp.fab` is _FAB - Size - Regular_, _"For the default, regular FAB size."_, and `md.comp.fab.small` is _FAB - Size - Small_, _"For small FABs. Not used in expressive FABs."_ The extended FAB page names the same 56dp size _Small extended FAB_. The FAB's colours are _Primary_, _Secondary_ and _Tertiary_. The menu's colours are _Standard_ and _Vibrant_. The tabs are _Primary_ and _Secondary_, and _fixed_ and _scrollable_. The dividers are _Full width_ (_full-width_ in _Measurements_), _Inset_ and _Middle inset_. The dialogs are _Basic_ and _Full-screen_. The navigation bar's items are _Vertical (default)_ and _Horizontal_. The search layouts are _full-screen_ and _docked_. The slider's sizes are _XS (default)_ to _XL_, and its token sets `md.comp.slider.xsmall` to `.xlarge`. Material names neither the plain FAB as a state of the extended FAB nor the snackbar's layouts: `repo:RD-152` named `stretch` for what it looks like.
7. **The stories already name the defaults, and pass them as no attribute.** The Playground stories offer `default` (the three icon buttons' `width`), `filled` (card, interactive card), `tertiary` (the three FAB stories' `color`), `standard` (menu), `primary` and `fixed` (tabs), `full-width` (divider), `basic` and `closerequest` (dialog), `vertical` (navigation bar), `full-screen` (search), `xsmall` (slider) and `content` (snackbar), with story-local unions such as `CardVariant | 'filled'`. `fab.stories.tsx` and `extended-fab.stories.tsx` offer `medium` and `large` and pass `medium` as no attribute, so their Playground can't draw a medium FAB. `link-fab.stories.tsx` offers `small` for the size and `no` for `extended`.
8. **The site's entries.** In `packages/site/src/components/content/`, `absences` names _Filled_ (`cards.ts`), _Basic_ (`dialogs.ts`, which omits `closedby`), _Full width_ (`divider.ts`), _Tertiary_ (`extended-fab.ts` and `floating-action-button.ts`), _Default_ (`icon-buttons.ts`' `width`), _Standard_ (`menus.ts`, whose subject is `mx-select`), _Vertical_ (`navigation-bar.ts`), _Extra small_ (`sliders.ts`), _Default_ (`snackbar.ts`), and _Primary_ and _Fixed_ (`tabs.ts`). Neither FAB entry names `size`'s absence, so the control labels it _Default_. `extended-fab.ts` names `extended` in `alwaysPresent`, and `floating-action-button.ts` in `omitted`. `search.ts`'s subject is `mx-search-bar`, which has no enumerated attribute.
9. **`readControls` doesn't yet leave out a default's keyword whose absence isn't offered.** For an attribute in `defaults`, `declarations.ts` gives every literal, the default's with the value `null`, whether or not `alwaysPresent` names it. With a keyword for `extended`'s default named in `extended-fab.ts`, the extended FAB's control would offer it, which `RD-195` property 3's second item rules out and leaves to this unit. The first row of _"#848: the extended FAB offers only its open and closed forms"_ in `tests/rows/components.node.test.ts` reads that control as _Open_, _Closed_. `checkContent` in `content.ts` has every refusal of `RD-195` property 6.
10. **Units in flight on the site.** `repo/site-fab-directions-1` (#878) changes `extended-fab.ts`, `content.ts`, `pages.ts` and `components.node.test.ts`, and not `declarations.ts` (`git diff --stat` of the branch against `origin/main` at `20120038e`). `repo/site-tabs-1` (#852) wasn't on `origin` at the reading.
11. **The FAB page's token table is the small FAB's.** `floating-action-button.ts` names `md.comp.fab.small`, the set that reading 6 quotes as not used in expressive FABs, while the page's subject draws the regular size. It is outside #872, and the closing message proposes it as a finding.

## The keywords

`RD-194` property 1 takes Material's name, and has the plan choose where Material gives none. Each type lists its default first, but for sizes and widths, which go from the smallest, as `RD-195`'s _Why_ reads the button family's types.

| Elements | Attribute | Default's keyword | Type, in order | Name from |
| --- | --- | --- | --- | --- |
| `mx-icon-button`, `mx-link-icon-button`, `mx-switch-icon-button` | `width` | `default` | `narrow`, `default`, `wide` | Material's _Default_ width |
| `mx-card`, `mx-button-card`, `mx-link-card` | `variant` | `filled` | `filled`, `elevated`, `outlined` | Material |
| `mx-fab`, `mx-link-fab` | `size` | `regular` | `regular`, `medium`, `large` | Material's `md.comp.fab`, below |
| `mx-fab`, `mx-link-fab` | `color` | `tertiary` | `tertiary`, `primary`, `secondary` | Material |
| `mx-fab`, `mx-link-fab` | `extended` | `none` | `none`, `open`, `closed` | The plan's, below |
| `mx-menu`, `mx-select` | `color` | `standard` | `standard`, `vibrant` | Material |
| `mx-tabs`, `mx-link-tabs` | `variant` | `primary` | `primary`, `secondary` | Material |
| `mx-tabs`, `mx-link-tabs` | `layout` | `fixed` | `fixed`, `scrollable` | Material |
| `mx-divider` | `inset` | `full-width` | `full-width`, `start`, `middle` | Material |
| `mx-dialog` | `layout` | `basic` | `basic`, `full-screen` | Material |
| `mx-navigation-bar` | `layout` | `vertical` | `vertical`, `horizontal` | Material |
| `mx-search-view` | `layout` | `full-screen` | `full-screen`, `docked` | Material |
| `mx-slider` | `size` | `xsmall` | `xsmall`, `small`, `medium`, `large`, `xlarge` | Material's token sets, as the button family's `xsmall` |
| `mx-snackbar` | `layout` | `fit-content` | `fit-content`, `stretch` | The plan's, below |

- **`default` is Material's name for the width,** not one keyword for every default, which `RD-194` rejects: no other attribute's keyword is `default`.
- **`regular` for the FAB's size.** One attribute sizes the plain and the extended FAB, and Material gives the size two names (reading 6). The FAB's token set names it _Regular_, the default. `small` would read as Material's small FAB, a 40dp size that has its own token set and that Material no longer recommends; `regular` names no other size of either component. The extended FAB page's _Small_ maps to it one to one.
- **`none` for the FAB that isn't extended.** Material names no such state, because a FAB that isn't extended is the FAB. `none` says that the FAB has no extension, as `inputmode="none"` says that there is no keyboard.
- **`fit-content` for the snackbar's default.** Material names neither layout. `RD-152` named `stretch` for what it looks like, and its default is as wide as its content, with lines of at most 60 characters: CSS calls that width `fit-content`.

### `closedby`

**`RD-194` property 6 governs `mx-dialog`'s `closedby`,** which the dialog transfers to the native `<dialog>`'s (reading 5). Properties 1 to 3 don't apply to it, so #872's property 1 owes it no keyword and no row. Property 6 has it take the native attribute's keywords and defaults. It takes `any`, and the native default of a modal dialog, `closerequest`, which the element gives the dialog for its absence and for `closerequest` alike, and which the D5 rows read. `mx-text-field`'s `type` names its native default `text` (reading 1), and `DialogClosedBy` names only `any`. **The unit adds `closerequest` to `DialogClosedBy`,** first, and the `@attr` line names both and says that the absence selects `closerequest`. `none` stays out, by `RD-151`. The dialog's code doesn't change, and the content entry still omits `closedby`.

### `extended` on the site

The extended FAB's entry names `extended`'s default `none` in `defaults` and keeps it in `alwaysPresent`, and its control and its _Variants_ row offer _Open_ and _Closed_ alone: `RD-195` property 3's second item, and this unit's case of its last sentence. The FAB page's entry names `none` in `defaults` and keeps `extended` in `omitted`, so it has no control: #872's property 2 has every entry whose subject has the attribute name the keyword, and `checkContent` checks it against the type.

## Design

- **The types** of reading 1's attributes list the keywords of _The keywords_, in that order, and `DialogClosedBy` is `'closerequest' | 'any'`. `SliderSize` gains `'xsmall'`. The internal lists of the style sources, such as `DEFAULTS` in `fab/styles/extended/tokens.ts` and `SLIDER_SIZES` and its local type in `slider/styles/size/tokens.ts`, name token sets and don't change.
- **The `@attr` lines** of each element of _The keywords_ list the same keywords in the same order, and say that the attribute's absence selects the default's keyword, in place of _"Omit to use …"_ and _"Omit for …"_. `extended`'s line says what `none`, `open` and `closed` draw. Their words are the implementer's.
- **`useFABBehavior`** writes `:state(extended)` for `open` and `closed`, and for no other value, so that `none` draws as the absence. `:state(open)` stays as it is. The rest of the runtime doesn't change (readings 2 and 3).
- **The stories** of reading 7 offer each attribute's keywords from its type and pass the chosen one as it is, and their story-local unions and their `=== … ? undefined` go. The FAB stories offer `regular`, `medium` and `large`, which also lets them draw a medium FAB. `link-fab.stories.tsx` offers `none`, `open` and `closed`. `dialog.stories.tsx` passes `closedby` as it is. Each story's default arg is the default's keyword.
- **The entries** of reading 8 name each default's keyword in `defaults` and drop its label from `absences`, which then goes where it is empty: `cards.ts` `variant: 'filled'`, `dialogs.ts` `layout: 'basic'`, `divider.ts` `inset: 'full-width'`, both FAB entries `size: 'regular'`, `color: 'tertiary'` and `extended: 'none'`, `icon-buttons.ts` `width: 'default'` beside its three, `menus.ts` `color: 'standard'`, `navigation-bar.ts` `layout: 'vertical'`, `sliders.ts` `size: 'xsmall'`, `snackbar.ts` `layout: 'fit-content'`, and `tabs.ts` `variant: 'primary'` and `layout: 'fixed'`. No playground markup writes a default's keyword on its subject (`RD-195` property 2). The labels follow `RD-195` property 1, such as _Xsmall_ for _Extra small_ and _Full-width_ for _Full width_.
- **`readControls`** gives an attribute that both `defaults` and `alwaysPresent` name one choice for each literal of its type but the default's keyword, and no choice whose value is `null`. Every other case stays as it is. Its JSDoc and `ContentEntry`'s say so. `checkContent` gains no refusal.
- **The rows** of #872's property 1 go in `packages/material-x/tests/default-keywords.browser.test.ts`, whose header names #872, and the icon buttons' `width` in `tests/button/button-default-keywords.browser.test.ts` beside #802's, or in files per component, as the implementer chooses. Each titled with #872. What a row reads, for the element with the keyword and without the attribute:

| Elements | Attribute | A row reads |
| --- | --- | --- |
| The three icon buttons | `width` | The container's inline size and its inline padding |
| The three cards | `variant` | The container's background colour, box shadow and border |
| The two FABs | `size` | The container's block and inline size |
| The two FABs | `color` | The container's background colour and the icon's colour, with and without `tonal` |
| The two FABs | `extended` | The host's box and the label's `display` and `opacity`, with a label in the default slot |
| `mx-menu`, `mx-select` | `color` | The menu's container background colour, open; `mx-select`'s inner `mx-menu` |
| `mx-tabs`, `mx-link-tabs` | `variant` | The selected tab's indicator's block size and colour, and the label's colour |
| `mx-tabs`, `mx-link-tabs` | `layout` | Each tab's inline size in a bar wider than its labels |
| `mx-divider` | `inset` | The inline padding at the start and at the end |
| `mx-dialog` | `layout` | The open dialog's inline size, its corner radius and its inset from the window |
| `mx-navigation-bar` | `layout` | Each item's label position below or beside the icon, and the item's block size |
| `mx-search-view` | `layout` | The open view's box against the window, and the native dialog's `closedby` |
| `mx-slider` | `size` | The track's block size and the handle's block size |
| `mx-snackbar` | `layout` | The open snackbar's inline size with a short message, in a window wider than 60 characters |

## Rejected

- **`small` for the FAB's size,** the extended FAB page's name, and the name of the token set `md.comp.extended-fab.small`. A page that knows Material's small FAB would read `size="small"` as that FAB, and `md.comp.fab.small` is in tproc's store.
- **No keyword for `extended`,** because the plain FAB is another component, as `repo:RD-191` says of the site. `RD-194` property 1 has no such exception, and `RD-195` property 3 already says how a page offers the keyword. A page that changes a FAB's form binds one expression to `extended`.
- **`false` for `extended`.** A string that reads as a boolean in an attribute whose other values aren't `true`.
- **`content` for the snackbar,** as its story has it. It names no width, and `layout="content"` reads as a layout of the content.
- **No keyword in `closedby`'s type,** as property 6 allows. A binding couldn't write the state that the dialog draws without the attribute, though the element already takes and passes `closerequest`.
- **A build refusal of a playground that writes a default's keyword on its subject.** `RD-195` property 6 lists the build's refusals, and this isn't one. The review reads the entries.
- **The pages' prose.** Each `.mdx` page of reading 8's components says what the attribute's absence selects, which stays true, and each page's API table comes from the manifest, which the `@attr` lines write. #802 had a property for the button family's pages, and #872 has none.

## Not in scope

- `RD-194` property 7, `CONTRIBUTING.md`'s section on enumerated attributes, a documentation unit of its own.
- The FAB page's token table (reading 11).
- `mx-text-field`'s `type` and `inputmode` (reading 1).

## Work list

Two commits after `20120038e`, in this order:

1. **The keywords:** the types, the `@attr` lines, `useFABBehavior`, the stories, the rows of #872's property 1, and the size reading: under `CONTRIBUTING.md` Part II §15, the compositions that reach `fab/FABCore.ts`, which are `fab/fab`, `fab/link-fab` and `complete`, against `20120038e`, committed in this directory.
2. **The site:** the entries, `readControls` and its JSDoc, and `ContentEntry`'s JSDoc.

Then a note on the unit in this directory, with the readings of _Checks_; the pull request, whose description says `Closes #872`; and, in a commit of its own after the pull request opens (`documentation.md` §6), _"**Implemented** by #N"_ for #872's part after `RD-194`'s status sentence and after `RD-195`'s, and for property 3's last sentence after the status of `RD-195`'s amendment. When #878 merges first, the branch merges `origin/main` before the review, and `extended-fab.ts` keeps both sides' fields.

## Checks

- Each row of #872's property 1 fails with a mutation of its element's way from the attribute to its look (reading 2): for a custom state, a rule that gives `:host(:state(<keyword>))` a look other than the default's; for a comparison, a test of the attribute's presence in place of its value, such as `value !== null` in `TabsCore.ts`, or a selector such as `[layout]` in place of `[layout='full-screen']`. The rows of `extended` fail at `20120038e`'s `useFABBehavior` (reading 4). The note records each reading.
- The first row of #848's describe fails with a `readControls` that gives an attribute in both `defaults` and `alwaysPresent` its default's choice. The note records the reading.
- A reading of the built sheets of each element of _The keywords_: no rule matches `:state(<keyword>)` or `[<attribute>='<keyword>']` of a default's keyword, and no negated selector names one (reading 3). The note records it.
- Every existing row passes unedited: the material-x rows of each element of _The keywords_, the dialog's D5 rows among them, and the site's rows. The site builds, which runs `checkContent` on each entry.
- The package's typecheck, the stories included, the site's typecheck, and the format and lint of each changed file.
- No visual row changes what it draws (reading 3), so the pull request has no `record-baselines` label. If one does, the note says why, and the pull request takes the label.

## The review owes

- #872 r2, with `repo:RD-194` and `repo:RD-195`, at the reviewed commit.
- A reading of the types, the `@attr` lines and the stories of each element of _The keywords_, of `DialogClosedBy` and its `@attr` line, of the entries of reading 8, and of `readControls`.
- The mutations of _Checks_, run again, the size reading checked against the build, and `verify` passing on the head in the three engines.

## Ruling on the feature proof

**Ruled 2026-12-20 by the architect,** on the coordinator's task: finding `reviewer-1` of #889's [feature proof](../reviews/default-keywords-1/feature-proof-claude.md) at `690f2bdea`, and the observation on `:state(default)` in the implementer's [note](default-keywords-note.md). Read at `f40e74d7b`, with #872 r2 and `repo:RD-194`, `repo:RD-195` and `repo:RD-191` at `20120038e`. No decision is minted or amended. This section holds the two rulings and the work that the first one owes, and restates no property and no witness.

### `reviewer-1`: the extended FAB story's `extended` control

**`RD-194` property 3 applies to the extended FAB story as it is written, and the finding holds the merge.** The story's control for `extended` offers `open` and `closed`, and `FABExtended` is `'none' | 'open' | 'closed'`.

- **Property 3 makes no exception.** The exceptions of `RD-191` property 1 and `RD-195` property 3 belong to a content entry: each says what an entry and its page's control offer, and neither names a story. `RD-195`'s _Why_ separates the two: a story exercises the element's surface, the keyword included, and a page teaches the markup that a visitor copies.
- **`RD-191`'s reason is the page's.** The site has a page of its own for the plain FAB, so the extended FAB's page loses nothing when it leaves `none` out. In Storybook, the extended FAB story has the only control for `mx-fab`'s `extended`, because `fab.stories.tsx` has none. With the exception, no story of `mx-fab` would offer `none`, while `link-fab.stories.tsx` offers it for `mx-link-fab`.
- **With `none`, the Playground draws a plain FAB with its label in the default slot,** which `mx-fab`'s documentation excludes. That is what the element draws for that keyword, and `link-fab.stories.tsx`'s Playground already draws it for `mx-link-fab` at `f40e74d7b`.
- **The omission is the plan's.** _Design_ has the stories of reading 7 offer each attribute's keywords from its type, and reading 7 names `extended-fab.stories.tsx`. The sentence of _Design_ that names `none` for `link-fab.stories.tsx` alone left this story out.

**The branch owes, before the acceptance:**

- The Playground of `fab/extended-fab.stories.tsx` has an `extended` control that offers `none`, `open` and `closed`, in `FABExtended`'s order, and passes the chosen one to `mx-fab` as it is.
- Its default arg for `extended` stays `open`, as `link-fab.stories.tsx`'s does, because both stories' subject starts as the extended form and `RD-194` property 3 names no default arg. _Design_'s _"Each story's default arg is the default's keyword"_ doesn't apply to `extended` in either FAB story.
- The story's other exports and `ControlledFABExtended` don't change.
- The material-x typecheck, the stories included, and the format and lint of the changed file. The note says in one line what changed and why.
- A recheck limited to that change accepts the new head, and `verify` passes on it. The architect's acceptance of #872's closure follows at that head.

### The implementer's observation: `:state(default)`

**No finding, and no record other than this one.** lightningcss refuses `:state(default)`, and nothing in material-x is wrong.

- **The fault is lightningcss's.** At `f40e74d7b`, lightningcss 1.33.0's `transform` refuses `a:state(default)` and `a:state(inherit)` with `Unexpected token Ident(…)`, and accepts `a:state(wide)` ([the reading](checks/lightningcss-state-default.txt)). The editor's draft of Selectors Level 5, read 2026-12-20, gives the argument as `:state( <ident> )`, and `default` is an `<ident>`. lightningcss reads it as a `<custom-ident>`, which excludes the CSS-wide keywords and `default`. The feature proof read Chromium, Firefox and WebKit accepting and matching the selector.
- **Nothing of material-x depends on it.** No package sheet reads a default's state (reading 3), `RD-194` property 5 names no custom state, and `mx-icon-button`'s documentation names none. A page selects the default width by its attribute or by its absence.
- **A later unit** that styles the icon buttons' default width writes it on `:host`, as `button/styles/icon/tokens.ts` does now, and not on `:state(default)`, while the build compiles its sheets with that lightningcss. Reporting the fault to lightningcss is the owner's choice.

### The merge with `main` at `fcb150092`

**Added 2026-12-20 by the architect,** when the coordinator asked again for the acceptance at `7dad77350`. No `verify` run exists for `97f417b07`, `3aff2869f` or `7dad77350`: #878 and #885 merged into `main` as `fcb150092` and `a5cdfe4f3`, and `git merge-tree` of `fcb150092` with `7dad77350` conflicts in `packages/site/src/components/content/floating-action-button.ts`, so GitHub doesn't run the pull request's `verify`. `content.ts` and `extended-fab.ts` merge without a conflict. The acceptance waits for the merge, a recheck of it, and `verify` passing on the head.

- **`floating-action-button.ts`** keeps the branch's `defaults`, with `size: 'regular'`, `color: 'tertiary'` and `extended: 'none'`, and no `absences`, and keeps `main`'s `tokenSets`, `['md.comp.fab']`, from #885.
- **`extended-fab.ts`** keeps both sides' fields, as _Work list_ says.
- **Reading 11 is closed** by #885. _Open_ in the note no longer lists it.
- The site's rows pass on the merged tree, and the site builds, which runs `checkContent` on each entry.

## Revisions

- **2026-12-20** — written.
- **2026-12-20** — _Ruling on the feature proof_: `reviewer-1` and the observation on `:state(default)`.
- **2026-12-20** — _The merge with `main` at `fcb150092`_.
