# #624, each element declares the private properties that it reads: feature proof

**Files read at `0a520e9c0`**, the head of `material-x/private-props-declared-1` and of #624, in slot b. Core and the assets plugin were rebuilt there first. Diff reviewed: `b1a443cb2...0a520e9c0`, all of it, and the merge's one conflict hunk. #624 merges cleanly with `main`.

Written by the reviewer on 2026-12-08.

**Governing records:** #217 at r1, its current revision. The prompt pinned none, and #217 r1 names no decision beyond `repo:RD-20`'s floor. The unit has no record of its own beyond #624's description, which the prompt names.

**Verdict: the implementation meets #217 r1, with no findings; acceptance waits on the baselines inspection.** The proposal that exists, #625, was recorded at `474c1c5f8`, before the merge of `main`. No proposal is recorded at the head ([Baselines](#baselines)).

- **`verify` run [48165273999](https://github.com/ausginer/material-x/actions/runs/48165273999) passed** on the head. In its `firefox` and `webkit` jobs, `tests/private-properties.browser.test.ts` passed its 49 rows, and so did every other material-x file. Its `chromium` job ran the visual project, and every visual row passed against `main`'s baselines.
- **Properties 1 to 6 hold** as the body states them. Each mutation that removes a mechanism fails its rows in Chromium, Firefox and WebKit alike ([Mutations](#mutations)).

## Scope

- **Read:**
  - `tests/private-properties.browser.test.ts` whole.
  - The 28 sheets' `@layer { :host { … } }` blocks, the card's and the interactive card's removed resets, and the list item's merge hunk.
  - Where the package adopts sheets: `useShadowDOM`, and the ripple, notched outline and `ariaNotify` controllers.
  - `verify`'s jobs on the head, and CI's size report on #624.
  - Baselines proposal #625 and the split button's baseline at `614c22266`, `474c1c5f8`, `main` and the head.
- **Ran** in slot b, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.sh)):
  - In Chromium, unmutated: material-x's browser and spec projects whole, 119 files. 6587 passed and 13 skipped.
  - Three mutations in the three engines.
- **Not read:** the visual rows, which stay CI's. Safari.

## Properties

### Property 1: each element declares what it reads

- **The declarations.** Each of the 28 sheets ends with an anonymous `@layer` whose `:host` rule declares the private properties that the sheet reads and that the host doesn't always declare. The value is `0` for `--_level` and `initial` for every other property.
- **When sheets are adopted.** `useShadowDOM` adopts each element's sheets in its constructor, and the three controllers push theirs there too, so the check, which reads a constructed element, sees each sheet.
- **The exceptions,** each with its reason in the check:
  - the list items' `--_drag-duration` and `--_drag-easing`, which the body names;
  - `mx-menu-item`'s and `mx-option`'s `--_menu-item-*`, which `mx-menu` declares on its host;
  - `mx-navigation-item`'s 37 tokens, which the bar and the rail declare on their hosts.

  The last two cover elements that came after `92a386a17`. The body's _Not read_ leaves those to the check, and property 1 allows exceptions that the check lists with a reason.

### Property 2: a declaration changes nothing else

- **How it works.** A layered declaration loses to every unlayered declaration of the element's own sheets, whatever its state, variant or adoption order. A group's `::slotted` rule and an inline style come from outer contexts and win anyway. So the unit relies on no adoption order, as #624 says.
- **Mutation _unlayered_** takes the 28 `:host` rules out of their layers and leaves them at the same place. The private-properties check still passes. 99 existing rows fail in each engine, all of them corner rows: 52 in the split button's spec, 30 in the button group's RTL spec, 12 in the button group's spec and 5 in the button's spec. So the layer is what keeps property 2.

### Property 3: the check finds every element

- **How it finds them.** The check wraps `customElements.define` while it imports every runtime entrypoint in `files.json`, so it has no list to edit. It reads every rule of every adopted sheet, inside anonymous layers too. It counts as declared only a `:host` rule outside a condition. Its message names the element and the properties, and states the rule.
- **Mutation _checkbox-decl_** removes `--_container-color: initial` from the checkbox's sheet. In each engine, the check fails for `mx-checkbox`, and so do the checkbox's three container rows.
- **Mutation _no-layer-blocks_** removes the 28 layer blocks. The check fails for 33 elements in each engine.

### Property 4: rendering outside a container doesn't change

The unit edits no existing test file. The browser and spec projects pass in Chromium locally, and in the three engines in `verify`'s jobs. The visual rows pass in its `chromium` job.

### Property 5: no leak in a container

There are seven rows:

- `mx-button` in a lifted list item;
- an unchecked `mx-checkbox` in a list item, a text field and a top app bar;
- `mx-text-field` in a text field and in a disabled one;
- `mx-list` in a disabled text field.

Each compares what the content draws in the container with what it draws alone. Under _no-layer-blocks_ all seven fail in each engine. Under _checkbox-decl_ the checkbox's three fail.

### Property 6: the cards' resets go

`mx-card`'s slot and the interactive card's slot no longer declare `--_level` and `--_container-color`. The interactive card's sheet now declares its own reads in a layer. The cards' rows pass.

### The merge of `main`

The list item's sheet keeps `main`'s `.actions` rule (#628, `repo:RD-146`) and the unit's layer, in that order. An anonymous layer loses to the unlayered `.actions` rule wherever it stands. The check passes for the three list items with no new exception. The list's rows pass in each engine.

## Mutations

Repeated in the three engines ([transcript](checks/mutations.txt)):

| Mutation | Removes | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| _checkbox-decl_ | the checkbox's `--_container-color` declaration | 4 fail | 4 fail | 4 fail |
| _no-layer-blocks_ | the 28 declarations' blocks | 40 fail | 40 fail | 40 fail |
| _unlayered_ | the layer around each declaration | 99 fail | 99 fail | 99 fail |

#624's own witnesses were in Chromium: the checkbox's declaration removed, and the sheets as at `614c22266`. The mutations above repeat them in the three engines.

## Size

CI's report on #624, head against `b1a443cb2`: `complete` +397 B Brotli, the largest row `select/select` +183 B, then `slider/slider` +102 B and `text-field/text-field` +101 B. `box-quad`, `core` and every `drag` row are unchanged. material-x has no row limit in force, and #217 sets no size bound. So no gate needs the owner.

## Baselines

- **#625** proposes one image, `split-button-sizes-chromium-linux.png`, recorded at `474c1c5f8`, the commit before the merge of `main`.
- **The merge changed what that row draws from.** `main` had changed `split-button.ts`, `ButtonCore.ts`, `useCore.ts` and `tests/button/split-button.visual.browser.test.ts`, and added `tests/button/split-button-sizes.ts`.
- **The head is `0a520e9c0`,** which changed more than records. So #625 is recorded neither at the reviewed head nor at the last commit before it that changed more than records.
- **No proposal exists at the head, and its inspection is pending.** The unit changes what at least one visual row draws, as #625 shows, so a proposal recorded at the head is owed before the unit is accepted. #625's image doesn't stand for the head.

## Next

Record the baselines at `0a520e9c0`, then route that proposal's inspection to a reviewer. Nothing in the implementation needs remediation.
