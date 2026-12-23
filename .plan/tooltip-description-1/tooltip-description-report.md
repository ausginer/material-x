# The repair of #951: a control's description from the page, its component and a tooltip

It implements [`repo:RD-223`](../decisions/RD-223.md) on the merge of `main` at `55f1570bb`, which holds `ChildContext` ([`repo:RD-204`](../decisions/RD-204.md)).

## What changed

- **`descriptionContext`** (`src/core/utils/descriptionContext.ts`) is the link. The text fields and the select register in it, and a tooltip finds them in its default slot with `useChildren`. It gives its text to the first element, and an empty list to any other.
- **The tooltip** still writes `ariaDescribedByElements` on every other anchor. When a component of the link is defined after the tooltip wrote on its host, the tooltip removes that list and gives the text as a value.
- **The text fields** give the native field one of three descriptions. With an `aria-describedby` on the host, it is the host's elements. With a tooltip's text, it is the slots' containers and then that text. Otherwise it is the ids of the slots' containers, as before, because a serialized shadow root keeps ids and loses a list of elements.
- **The select** adds the tooltip's text to the list of its internals. Its structure is as it was.
- **The split button** gives its leading button the host's list, through `useARIAReferences`.

## Verification

- 51 new rows, in `tests/tooltip/tooltip-description.browser.test.ts` and `tests/button/split-button.browser.test.ts`. Without the repair, 49 of them fail ([readings](checks/rows-before-repair.txt)). The two that pass are the split button losing its description, and a select whose page names both texts.
- Four rows of `tests/text-field/text-field.browser.test.ts`, two for each field, read the page's element in the native field. They read the page's id as text before, which is the defect.
- In Chromium, the `browser` project has 5565 passed rows and no failure, and the `node` project 597 passed.
- Not run here: Firefox and WebKit, which CI runs, and the build of the documentation site. The six changed pages compile with Storybook's MDX compiler.

## Size

`complete` grows by 63 B of Brotli, from 56,550 B to 56,613 B. Each tooltip alone grows by about 460 B, because it now brings `useChildren` ([readings](checks/size.txt)).

## Limits

- Until a text field or a select is defined, a tooltip around it writes on its host, as on any element. The list is gone once the component is defined and connected.
- An `aria-describedby` that names no element is still the page's, and the control then has no description. The select did so before.
- An element that the page adds after the attribute that names it doesn't reach the field until the attribute or a slot changes, or the field connects again. The buttons have the same limit.
