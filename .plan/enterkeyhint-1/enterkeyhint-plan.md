# `enterkeyhint` on the text fields — plan

**Written 2026-12-26 by the architect, on `material-x/enterkeyhint-1`,** for #1148, from `main` at `46b437bc2`. The decision is [`repo:RD-253`](../decisions/RD-253.md), and this plan copies none of its properties. Size: small. One architect session does the whole unit.

## What a page's author sees

- `<mx-text-field enterkeyhint="search">` and `<mx-multiline-text-field enterkeyhint="send">` change the Enter key of an on-screen keyboard, as on a native field. Until now the attribute did nothing there.
- The field looks and behaves as before.

## The approach

**It applies what the package already has:**

- **The transfer of `inputmode`** in `packages/material-x/src/text-field/TextFieldCore.ts`: `useAttributes` with `transfer`, in the core that both elements share.
- **A name that no trait gives, in the class's own `observedAttributes`,** as `mx-select` and `mx-dialog` have for `aria-*` names (`RD-207` property 1). This stands in place of `inputmode`'s accessor.

**No accessor and no type is added.** The native `enterKeyHint` reflects the attribute ([HTML](https://html.spec.whatwg.org/multipage/interaction.html#input-modalities:-the-enterkeyhint-attribute)), in each engine that has it. TypeScript's `HTMLElement` has it, and React's `HTMLAttributes`, which the package's JSX types extend, have it with the seven keywords.

## Rows

| # | Property | Witness | Fails with |
| --- | --- | --- | --- |
| E1 | `RD-253` 1 | For each element: the native field has the host's `enterkeyhint` after it is set and after a change, and has none after its removal | No transfer, or the name left out of `observedAttributes` |
| E2 | `RD-253` 2 | For each element: `enterKeyHint` set on the host is the native field's. The row runs where `HTMLElement` has the property, and is skipped elsewhere, as in the gate's WebKit | The same |
| E3 | `RD-253` 4 | The manifest lists the attribute of each element by name, with its keywords and its description | The `@attr` line left out |

- **The snapshot of the elements' shapes** (`traits-baseline`) changes by the new name in `observedAttributes` of the two elements, and by nothing else.
- **The site** draws a variant for each keyword of an attribute, unless the component's entry leaves the attribute out. The entry of the text fields leaves it out, as it does `inputmode`, and the site's row on their Variants reads it.
- **Property 3 has no row,** because no code of the package is behind it. A reading in Chromium goes into the report: Enter in a multiline field with `send` adds a line.
- **React's `enterKeyHint`** is read once in Chromium, for the report.

## Documentation

- The `@attr` lines of both elements.
- A section on the key in `text-field.mdx` and in `multiline-text-field.mdx`, with a short example of a page that sets `next`, and one that sets `send`. Both examples leave an Enter that belongs to an input method alone, with the check that the site's search has: `isComposing`, and the key code 229 for Safari on macOS.
- **The text holds with and without #1144,** which is open and changes the same page: it says that Enter does what it always does in the field, and leaves the submission to #1144's text.

## Open pull requests on the same files

#1144 and #1146 change `text-field.ts`, and #1144 changes `text-field.mdx`, in other places. #1138 changes only the hook for the field's description. This unit writes American spelling, which #1146 will check.

## Amendment after the feature proof

**2026-12-26, by the architect,** on the [feature proof](../reviews/enterkeyhint-1/feature-proof-claude.md)'s four findings, which are all accepted. The approach doesn't change.

- **E2 has a condition** (`reviewer-1`). It reads the property itself and not the engine's name, so the row runs again when WebKit's Linux build gets the property. A row that passes there without testing anything would hide the gap. E1 has no condition, so the transfer is held in every engine.
- **The examples check the key code too** (`reviewer-2`). `isComposing` alone misses Safari on macOS, which ends the composition before the key. `keyCode` is deprecated, and nothing else on the event tells the two keys apart.
- **The multiline page drops its sentence on Chrome for Android** (`reviewer-3`), as `RD-253` property 4 now says.
- **The decision's status leaves property 5 to the pickers** (`reviewer-4`).

## Not covered

- **No phone.** The key's look and the browsers' moves are read from their sources. The owner looks at the key when the pickers' dialogs have it, and the date pickers' plan has that in his check.
- `.agents/docs/accessibility.md` lists the attributes that the text fields pass on, and doesn't name this one. Project documentation has its own pull request, so this unit reports it.
