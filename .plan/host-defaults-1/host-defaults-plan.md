# Host styles are defaults: no `!important` against the page, and a restore file for a universal reset

**For #369, by the architect, on `material-x/divider-2`,** at `2445bebb8`, which includes `main`. The decision is [`repo:RD-78`](../decisions/RD-78.md). It supersedes parts of [`RD-70`](../decisions/RD-70.md) and [`RD-53`](../decisions/RD-53.md), and the notes at their ends quote those parts. The rule is in [`CONTRIBUTING.md` §CSS](../../CONTRIBUTING.md#css), written with this plan. The plan and its implementation share this branch and one pull request (`RD-32`).

**Status:** the whole work list is ready for the implementer. The owner answered [Q1](#q1--the-restore-files-name) (b), [Q2](#q2--the-readmes-words) (a) and [Q3](#q3--the-lists-important-against-drags-inline-styles) (a) on 2026-11-30 (`RD-78`'s note of that date). Q3's reading is outside this unit. The [architect's note of 2026-11-30](#d4-and-r1-after-the-feature-proof) removes D4 and widens R1, on the feature proof's `reviewer-2` and `reviewer-3`.

## Evidence

| Reading | What it establishes |
| --- | --- |
| [`divider-1/checks/revert-layer.txt`](../divider-1/checks/revert-layer.txt) (explainer) | `all: revert-layer` in the reset's own layer gives back a `:host` rule, in `@layer base` and unlayered. It doesn't in a later layer, or unlayered over a layered reset. A page's unlayered margin applies over it |
| [`checks/restore.txt`](checks/restore.txt) ([probe](probes/restore.mjs)) | The file's rule on `:where(<tags>)`, `::before` and `::after` gives back a `:host` rule, a `:host::after` rule and a parent's `::slotted()` rule. It works imported with `layer(base)` and unlayered. It fails before the reset, unlayered too, and in a later layer. A page's rule on the element, in the layer before the restore or unlayered, wins |
| [`divider-1/checks/hr-contents-*.txt`](../divider-1/checks/hr-contents-background.txt), [`at-property.txt`](../divider-1/checks/at-property.txt) (explainer) | The set-aside alternative, a `display: contents` host with a shadow `hr` |
| `packages/drag/src/lift.ts`, `UA_PROPS`, `LIFTED_PROPS` and the lift's writes | What the list's three `!important` declarations outrank: the lift's inline `transition: none`, and the computed `color` and `background-color` that it copies inline |

Each reading is the same in Chromium 158, Firefox 159 and WebKit 27.2.

## Rows

The rows name no engine. The implementer runs them, the witnesses included, in Chromium, and CI runs the other two ([rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)). _The reset_ is the one each file already writes. _With the restore_ means the reset in `@layer base`, then the restore file in `layer(base)`, unless the row says unlayered. How a row loads the file, as text or by URL, is the implementer's choice. The row reads the file that the package publishes, not a copy.

### The divider, `divider.spec.browser.test.ts`

| # | Row | Today's row it replaces | Witness |
| --- | --- | --- | --- |
| D1 | A page's `padding` on a divider replaces its inset, for each inset | _should keep a %s line under a page's padding on the divider_ | Fails with `!important` back on the inset padding |
| D2 | Under a page's `* { box-sizing: border-box }`, a `start` divider with `inline-size: 200px` has a 200px box and a 184px line | _should keep a start line's page size under a page's border-box reset_ | Fails with `box-sizing: content-box !important` back |
| D3 | With the restore, each inset's line is the line without a reset, in `@layer base` and unlayered | _should keep a %s line under a universal reset_ | Fails with `mx-divider` removed from the file |
| D4 | **Removed** ([note](#d4-and-r1-after-the-feature-proof)). _should keep the line thickness under a universal reset_ is deleted, with no row in its place | — | — |
| D5 | In `mx-card`, a page's `margin-inline-start` on a horizontal direct child applies, and the line starts there | _should ignore the page's margin-inline-start on the divider_ | Fails with `!important` back on the card's `::slotted` rule |
| D6 | With the restore, a horizontal direct child of `mx-card` reaches the card's edges, for each inset | _should measure a %s inset from the card's edges under a universal reset_ | Fails with `mx-divider` removed from the file. The card's `::slotted` rule applies to the divider's element |

Every other divider row passes unedited, the card-contract rows and the page-margin rows among them.

### The card, `card.spec.browser.test.ts`

| # | Row | Today's row it replaces | Witness |
| --- | --- | --- | --- |
| C1 | A page's `padding` on the card is the content's inset | _should keep the inset under a page's padding on the card_ | Fails with `!important` back on the padding |
| C2 | With the restore, the content's inset is the card's padding, for each variant | _should keep the inset under a page's universal reset_ | Fails with `mx-card` removed from the file |
| C3 | With the restore, the outlined card's outline is the token's | _should keep the outline under a page's universal reset_ | The same |
| C4 | A page's `outline-offset` on an outlined card applies | _should keep the outline's offset under a page's outline-offset_ | Fails with `!important` back on `outline-offset` |
| C5 | A page's `outline` on an outlined card that isn't focused applies | New | Fails with `!important` back on `outline` |
| C6 | A page's `* { box-sizing: content-box !important }` makes a card with `inline-size: 200px` 200px plus its padding | _should include the padding in its size under a page's box-sizing_ | Fails with `box-sizing: border-box !important` back |

The rows _should let the page's focus indicator replace the outline_ and _should let the browser's focus indicator replace the outline_ pass unedited.

### The restore file, a new file in `tests/` (browser) and a node row

| # | Row | Witness |
| --- | --- | --- |
| R1 | The file's selectors are exactly `:where(<tags>)`, `:where(<tags>)::before` and `:where(<tags>)::after`, and each `<tags>` is exactly the tags that the runtime entries of `files.json` define: a missing tag fails, so does an extra one, and so does a selector whose pseudo-element is missing or another (node) | Fails with one tag removed, with `mx-nothing` added, and with `::before` removed from its selector |
| R2 | With the restore, `mx-checkbox`'s container, its `::after`, has the border width it has without a reset, which the reset alone sets to 0 | Fails with the `::after` selector removed from the file |
| R3 | With the restore, a page rule in the same layer that names the element, before the restore, still applies: `mx-card { padding: 8px }` | Fails with `:where()` replaced by the plain tag list |
| R4 | A restore before the reset in the same layer leaves the reset in force. The row states the order that the README asks for | No witness owed: it reads the cascade, not the package's code |

**The published file.** `publint` passes with the new `exports` entry, and the tarball that it lints holds the file at its path. Report both.

## Work

1. **`divider/styles/default/main.styles.css`:** no `!important`. Remove `box-sizing: content-box` and `padding: 0` from `:host`. The vertical rules keep `padding-inline: 0`, which undoes the horizontal inset's padding. The first comment says that the host's styles are defaults: a page rule on the divider overrides them, a page's `padding` replaces the insets, and a page's universal reset is undone by the restore file (`RD-78`). It keeps the sentence that names the card's stylesheet. The flex comment loses _"These declarations aren't `!important`, so"_ and keeps what follows.
2. **`divider.ts`:** `useCore(this, [], { role: 'none' }, [defaultStyles])`, and `innards` stays for `useAttributes`. In the JSDoc, _"Its inline margin doesn't apply there."_ becomes _"A page's inline margin on it replaces the margin that pulls it to the card's edges."_. Add after the inset sentence: _"The insets are the divider's padding, so a page's `padding` on the divider replaces them."_. The `@attr inset` text is unchanged.
3. **`divider.mdx`:** in line 76's paragraph, _"Its inline margin doesn't apply there, and its block margin does."_ becomes _"A page's margin on it applies there, and its inline margin replaces the margin that pulls it to the card's edges."_. In line 58's paragraph, add the padding sentence of item 2.
4. **`card/styles/default/main.styles.css` and `card/styles/outlined/main.styles.css`:** no `!important`. The comments that begin _"A page rule such as a universal reset beats `:host`, but not its `!important` declarations"_ go. The outlined one keeps its sentence about `:focus-visible`. The `::slotted` comment ends at the contract and loses its last sentence. **`card.ts` JSDoc and `card.mdx`:** _"A `padding` that the page sets on the card doesn't apply."_ becomes _"A page's `padding` on the card replaces them."_. _"Its inline margin doesn't apply."_ becomes _"A page's inline margin on it replaces the margin that pulls it to the card's edges."_. _"On an outlined card, an `outline` that the page sets applies only while the card matches `:focus-visible`."_ becomes _"A page's `outline` on an outlined card replaces the card's."_. Search `src/` for _"doesn't apply"_, _"universal reset"_ and _"`!important`"_, and report each remaining hit that this list doesn't name.
5. **The restore file, `@ydinjs/material-x/preflight-restore.css` (Q1 (b)):** one CSS file in source, published at the package root as `preflight-restore.css`. It is named in `package.json`'s `files`, with its own `exports` subpath, and holds the one rule of `RD-78` property 3 with a comment that says what it undoes and where the page places it. The implementer chooses whether the tag list is hand-written or generated at build, as long as R1 holds. A hand-written list with R1 needs no build step and is the default.
6. **The README (Q2 (a)):** a section after _Usage Notes_, with the draft of Q2 as written.
7. **The rows above,** with each witness read and reported as the mutation, the row that failed and the engine.
8. **`RD-78`'s status sentence:** _"**Implemented** by #N"_, in a commit after the pull request opens. `RD-70`'s and `RD-53`'s notes of 2026-11-30 get the same.
9. **Checks:** `handoff.md`'s `.ts`, `.css` and Markdown checks. The divider's, the card's, the checkbox's and the new rows in Chromium, and material-x without the visual project in Chromium. `publint`, `docs-build` and `docs-smoke`. The size gate, with `divider/divider`, `card/card` and `complete` before and after. **No visual baseline changes,** because no story has a reset: stop and return if one does.

**No feature proof is required for the restore file's cascade:** the readings cover it in the three engines. A feature proof reads the rows, the witnesses, the published file and the documentation against this plan.

**Size:** _medium_. One branch, one pull request, `Closes #369`.

## Questions for the owner

### Q1 — The restore file's name

The package exports no `.css` today, so this is a new kind of public file. It declares no layer, and the page imports it into its reset's layer.

- **(a) `@ydinjs/material-x/reset-restore.css`. Recommended.** It says what it does whatever the reset, and the README names Tailwind's preflight as the usual one.
- (b) `@ydinjs/material-x/preflight-restore.css`. It uses Tailwind's word, which Tailwind users search for, and it reads oddly next to a reset that isn't Tailwind's.
- (c) `@ydinjs/material-x/tailwind.css`. It is short, and it suggests that the file is Tailwind's or for Tailwind only.

**Answered 2026-11-30 by the owner: (b),** `@ydinjs/material-x/preflight-restore.css`. He found `reset-restore.css` hard to read.

### Q2 — The README's words

The architect's draft, with Q1's name:

> ## Page styles and resets
>
> A component's own styles are defaults. A page's rule on a component's element, such as `mx-card { padding: 8px; }`, overrides them, as it overrides a native element's.
>
> A universal reset is such a rule. Tailwind's preflight, for example, sets `margin`, `padding`, `border` and `box-sizing` on every element and on its `::before` and `::after`, and so on the components' elements too. A card loses its padding, a divider its insets and a checkbox its outline. To give the components their own styles back, import the package's restore file after the reset, in the reset's layer:
>
> ```css
> @import 'tailwindcss';
> @import '@ydinjs/material-x/preflight-restore.css' layer(base);
> ```
>
> With a reset that isn't in a layer, import the file after it, without `layer()`. A rule of your own that names a component's element, such as `mx-card { … }`, still applies with the restore.

- **(a) The draft as written. Recommended.**
- (b) The owner's own words or changes.

**Answered 2026-11-30 by the owner: (a),** with Q1's name. Until the answer, the draft's import named `reset-restore.css`.

### Q3 — The list's `!important` against drag's inline styles

`mx-list-item`'s `:host(:popover-open)` transition and `mx-sortable-list`'s dragged-item colors are `!important` against the inline styles that `@ydinjs/drag`'s lift writes. Those are its `transition: none`, and the `color` and `background-color` that it copies from the computed style so that the user agent's `[popover]` style doesn't change the visual. `RD-78` doesn't cover them, because no page rule is involved.

- **(a) Register a reading,** separate from #369: can the lift leave those properties to the visual's own styles, or let the visual opt out of them, so that the list needs no `!important`? **Recommended,** because these `!important` declarations are a sign of the modelling problem that the owner names. Size _not known yet_.
- (b) Leave them. They are the only way a stylesheet outranks an inline style, and the inline styles are the library's own.

**Answered 2026-11-30 by the owner: (a).** The reading first finds out whether the lift's inline styles override the user agent's `[popover]` style, so that, for example, `all: unset` would be enough in place of `!important`, or whether they amount to another preflight. The coordinator creates its issue. #369 leaves the three declarations as they are.

## D4 and R1 after the feature proof

**Dated 2026-11-30 by the architect,** on the [feature proof](../reviews/host-defaults-1/feature-proof-claude.md)'s `reviewer-2` and `reviewer-3`, read at `fb0b9280c` and relayed by the coordinator. `RD-78`'s properties are unchanged, so this note mints no id.

- **D4 is removed.**
  - **Why:** a horizontal line's thickness is the host's `block-size`, and the host has no block padding. No universal reset reaches either: the row's reset sets `margin`, `padding` and `border`, and Tailwind's preflight sets `height` only on `img`, `video` and `hr`. So under the reset alone the thickness is already the token's. `RD-78` property 2 doesn't list it among what a reset breaks.
  - **What the row could witness:** the file's rule failing to reach the divider, which is D3's witness. A reset written to reach `block-size` would be one that no page writes, and it would read the same `all` declaration as D3.
  - **What keeps the thickness:** the rows _should give the horizontal line the tokenized thickness_ and _should give the vertical line the tokenized thickness_, unedited.
- **R1 reads each selector's pseudo-element,** as well as its tag list.
  - **Why:** `RD-78` property 3 names the three selectors. R1 compared only the three lists, so a file with `::before` removed passed every check. On `main`, `mx-option` draws its state layer as `:host::before`, and the merge brings it into the file.
  - **No browser row reads `::before`.** Under the rows' reset and Tailwind's preflight, `mx-option`'s state layer has `inset: 0` and no margin, padding or border of its own, so the reset changes nothing that it draws. `revert-layer` on a pseudo-element is the mechanism that R2 reads on `::after`.
- **What this note changed:** D4 read _"With the restore, the line's thickness is the token's"_, replacing _should keep the line thickness under a universal reset_, with the witness _"The same"_ as D3. R1 read _"The file names exactly the tags that the runtime entries of `files.json` define: a missing tag fails, and so does an extra one (node)"_, with the witness _"Fails with one tag removed, and with `mx-nothing` added"_.
