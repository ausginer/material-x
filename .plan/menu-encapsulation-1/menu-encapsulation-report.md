# #553 r2: `mx-menu` listens only on its host, and reads no ancestor

This is the implementer's report for #553 r2 and [`repo:RD-147`](../decisions/RD-147.md), on `material-x/menu-encapsulation-1`. The decision is at `c2eb3a44b`, and `origin/main` at `17249c986` is merged.

## The repair

- **`src/menu/menu.ts`:**
  - **Click.** The window's capturing `click` listener is gone, and so are its `AbortController`, the `beforetoggle` handling that added it, and the `disconnected` hook that ended it. The menu's `click` listener is on its host, in the bubbling phase, through `useEvents`. When the `click`'s path holds one of the menu's items, the menu closes a task later, unless a listener cancelled the `click` (property 2).
  - **Focus.** `isInFlatTree` is gone. `focusout` with a `relatedTarget` marks the menu as leaving. A `focusin` that reaches the host clears the mark, because focus that moves into the menu's flat tree fires `focusin` at the host in the same focus update. A task later, a menu still marked leaving closes. A `focusout` with no `relatedTarget` leaves the menu open (property 3).
- **Documentation (property 4).** The JSDoc of `mx-menu` and `mx-menu-item` (_Activation_, and the item's `click`) and `menu.mdx`'s activation paragraph now say three things:
  - an item's `click` that reaches the menu closes it, unless the `click` is cancelled;
  - a `click` stopped before it reaches the menu closes nothing;
  - the page closes the menu with `hidePopover()` when it needs to.

  The source comment no longer says _"whatever stopped its propagation"_.

## Witnesses

`packages/material-x/tests/menu/menu.browser.test.ts` has these rows:

- **Property 1:** _"should add none to the window or the document while it opens and an item is pressed"_. It replaces the four rows of _"mx-menu listener on the window"_ (MN-D3), which read the window listener that `RD-147` removes.
- **Property 2:** #429 fp-2's two rows are inverted. A listener on the item that stops the `click`, and a capturing listener on the document that stops it, now leave the menu open. The other activation rows are unedited.
- **Property 3:** two new rows move focus from an item to a button inside a `div` that isn't an item, and the menu stays open:
  - _"…to a descendant of slotted content"_, with the `div` in the menu itself;
  - _"…to a descendant of foreign content"_, with the `div` slotted through a composing element's slot.

  The rows for focus that leaves the menu (`Tab`) and for focus between foreign content are unedited.

These files pass in each engine: `tests/menu` and `tests/select` in Chromium (206, 1 skipped), Firefox (179, 28 skipped) and WebKit (174, 30 skipped). WebKit's 3 expected failures are `select.browser.test.ts`'s `itFailsInWebKit`. The whole Chromium browser suite passes 3224 rows, with 12 skipped. Format, lint and typecheck pass on the changed files.

**Mutations** ([`checks/mutations.txt`](checks/mutations.txt)):

- `menu.ts` from `origin/main` fails the three rows of properties 1 and 2. The two focus rows pass there, because the ancestor walk also kept the menu open.
- With no `focusin` listener, every move of focus closes the menu, and 13 rows fail, the two new focus rows among them.

No row sees which nodes a script reads. The review reads `menu.ts` for property 3's last sentence: it has no ancestor walk, and focus is read from `focusout`'s `relatedTarget` and the host's `focusin`.

## Size

These are Brotli bytes from `just size-reading`, on the branch's tree, and on the same tree with `menu.ts` from `origin/main`:

| Row             | Before | After | Delta |
| --------------- | ------ | ----- | ----- |
| `menu/menu`     | 4607   | 4465  | −142  |
| `select/select` | 9116   | 9015  | −101  |
| `complete`      | 44449  | 44439 | −10   |

## Not read

Safari. Focus that moves into an `iframe` or a closed shadow root that is slotted in the menu: there, `relatedTarget` and `focusin` behave as for any element.
