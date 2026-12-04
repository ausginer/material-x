# A grouped button's two disabled sources (#404) — implementation report

The implementer's report for #404 at revision 1, on `material-x/button-disabled-sources-1` from `origin/main` `5b151e932`. The finding names no decision: its required properties are the plan. The coordinator added the owner's patch to the unit, with the architect's one adaptation.

## What was built

- **The owner's patch, as its own commit** (`7340c3a8e`): `useShadowDOM` and `useCore` return the shadow root, and `useButtonCore` returns `[root, target]`. It is applied as written. The split button's style and template changes aren't in it, and stay with the owner.
- **The architect's adaptation:** `useButtonCore<T extends HTMLElement = HTMLButtonElement>` and `ButtonCoreResult<T extends HTMLElement>`. So `mx-link-button` calls `useButtonCore<HTMLAnchorElement>`, and its target is typed as the anchor.
- **One writer reads both sources** (property 4). In `useButtonCore`, `updateDisabled` computes `host.disabled || isGroupDisabled`, toggles the `disabled` custom state and applies the target's treatment. The own attribute's `useAttributes` callback and the group context's `disabled` change both call it. The context callback only records the group's value first. `useButtonCore` no longer calls `useDisableable`, and no other code writes the state or the treatment.
- **The treatment is the target's:** `useButtonCore` takes `createDisabledTreatment(target)`, which returns the function that turns the treatment on and off. By default it toggles the target's `disabled` attribute, which disables a `<button>`. `mx-link-button` passes the anchor treatment: it calls `useLinkable` and returns `useDisableableLinkable`'s function.
- **`useDisableableLinkable` in `@ydinjs/core`** no longer reacts to the host's own `disabled`. It returns the function that applies its treatment: `aria-disabled="true"`, `tabindex="-1"` and no `href` while disabled, and the host's `href` and `tabindex` restored after. Its `href` callback and its click handler read the state that the function last set. A call with the state it already has does nothing. Its signature changes, which CONTRIBUTING §8 allows: `@ydinjs/core` isn't published.
- **`mx-list-link-item`** calls the returned function from its own `disabled` attribute, which is its only source. Its behaviour doesn't change.

## Rows

`packages/material-x/tests/button-group/button-group-disabled.browser.test.ts`, 50 rows, each in `mx-button-group` and in `mx-connected-button-group`. The sequences are the finding's: own on, group on, own off, group off; and group on, own on, group off, own off. A row reads after each step, and the element is disabled after the first three steps of either sequence.

- **Property 1,** as #404 r1's Amendment 1 names its witness: a link button with an `href` in a disabled group, in two shapes. In the first, the group has `disabled` before the link button connects, so the button reads it from the context's first delivery. In the second, the group gets `disabled` after the link button connects, through the context's emitter. For each shape, one row reads the anchor's `aria-disabled`, `tabindex` and `href`. Another dispatches a cancelable, bubbling, composed click on the anchor, and reads whether its default was prevented and whether it reached the group. A fifth row sets a new `href` on a link button connected in a disabled group, and reads that the anchor has none.
- **Property 2:** the link button's anchor after each step of both sequences.
- **Property 3:** the `disabled` custom state of all five elements, and the native button's `disabled` of the four whose target is a `<button>`, after each step of both sequences.

Property 4 has no rows of its own. Its witness is the rows of properties 2 and 3.

## Witnesses

In Chromium, except the mutations of #404 r1's rows.

- **Before the repair** ([reading](checks/before.txt)), with the rows over the owner's patch: 36 rows fail and 8 pass. #404 r1's six added rows, against the source before the repair ([reading](checks/before-r1.txt)), fail too: 42 fail and 8 pass. The rows connected in a disabled group and the changed `href` fail on the `href`, as the others do.
  - The link button's anchor in a disabled group keeps its `href`, has no `aria-disabled` or `tabindex`, and the click reaches the group with its default not prevented.
  - Its anchor sequences fail at the step where the group is the only source.
  - The `disabled` state fails both sequences for all five elements. It reads `true, true, false, false` in both orders: each writer sets it from its own source alone, so the third step removes it while the other source still disables the element.
  - The native button fails the own-first order for the four elements, `true, true, false, false`: removing the own attribute removes the native `disabled` while the group disables the button. The 8 passing rows are the four native buttons in the group-first order, where the context's write already reads the own attribute.
- **After the repair** ([reading](checks/after.txt)): the 44 rows pass. With #404 r1's rows, the 50 pass.
- **The feature proof's M5 and M6 against #404 r1's rows** ([probe](probes/mutate.ts), [reading](checks/mutations-r1.txt)), in Chromium, Firefox and WebKit, one engine at a time. Custom element timing differs by engine, so this reading runs in the three. Each fails committed link-button rows in each engine, and the other rows pass:
  - **M5,** the `href` callback reads the host's own attribute: the two rows that change the `href` fail, 2 of 50.
  - **M6,** the context's first delivery skips `disabled`: the four rows of a link button connected in a disabled group fail, and so do the two `href` rows, whose link button connects in a disabled group too: 6 of 50.
- **Whole suites:** `@ydinjs/core`, 477 passed. `@ydinjs/material-x`'s browser, spec and node projects: 3458 passed, 2 expected fail, 2 skipped. `core`'s `linkable.browser.test.ts` calls the returned function from the host's own attribute in its existing rows, and adds a row that disables the anchor through the function with no `disabled` attribute.
- **Firefox and WebKit** are CI's: `verify` on the pushed head.

## Size

Brotli, `node .scripts/size-reading.ts` ([reading](checks/size.txt)), at `origin/main` `5b151e932`, at the owner's patch `7340c3a8e`, and with the repair.

| Row                         |  Main | Patch | Repair | Total |
| --------------------------- | ----: | ----: | -----: | ----: |
| `button/button`             |  4916 |  4933 |   4931 |   +15 |
| `button/icon-button`        |  5221 |  5222 |   5194 |   −27 |
| `button/link-button`        |  4899 |  4905 |   4877 |   −22 |
| `button/switch-button`      |  5467 |  5489 |   5475 |    +8 |
| `button/switch-icon-button` |  5886 |  5897 |   5882 |    −4 |
| `button/split-button`       |  7717 |  7711 |   7735 |   +18 |
| `list/list-link-item`       |  5163 |  5195 |   5202 |   +39 |
| `text-field/text-field`     |  8536 |  8550 |   8565 |   +29 |
| `complete`                  | 33157 | 33153 |  33176 |   +19 |

- **The patch** moves most rows by a few bytes, up to `+43` for `text-field/multiline-text-field` and `+42` for `list/list-button-item`. `useShadowDOM` and `useCore`, which every component calls, now return the root. The reading lists every row.
- **The repair** shrinks the icon, link and switch buttons by 14 to 28 bytes: `useDisableable` and its `transfer` callback leave the button core. `list-link-item` grows by 7 bytes, for its own `useAttributes` call. `split-button` grows by 24 and `text-field` by 15, though neither calls the changed code directly. No row in `core` or `drag` moves, and no material-x row has a limit.

## Read beyond the finding

- **A button moved out of a disabled group stays disabled, which is #413.** The material-x `useContext` wrapper runs its effect only when a provider answers, and nothing resets the group's value on disconnect. A probe in Chromium, a `mx-button` moved from a disabled `mx-button-group` to `document.body`, read the `disabled` state and the native `disabled` as `true, true`. On `main`, the button is also disabled right after the move, but setting and removing its own `disabled` re-enables it. That happens only through the two writers overwriting each other, which this unit removes. With the repair, the group's value stays, so the button stays disabled after that sequence too. The feature proof found the change (`reviewer-1`). #404's properties cover a button inside a group, and #413 is a separate unit.
- **`mx-split-button`'s parts,** whose group is in the split button's shadow root, take the group's `disabled` through the same writer. No row of this unit reads them, as the finding's _Not read_ says.
