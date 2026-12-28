# A held key in the FAB menu, and six Storybook references — implementation report

By the implementer, on the coordinator's tasks for [#1224](https://github.com/ausginer/material-x/issues/1224) r1 and [#1237](https://github.com/ausginer/material-x/issues/1237) r1, by the [ruling](feature-proof-ruling.md) on the feature proof of #1238. `main` is merged at `57a768c18`. **Status: implemented.**

## #1224: the held key

- **The rule** is in `packages/material-x/src/fab-menu/hooks/useOpenPart.ts`: the FAB cancels a repeat of <kbd>Enter</kbd> or <kbd>Space</kbd>, at its `keydown` and its `keypress`. It stands beside the FAB's `click` listener, because it is a rule of the FAB's press and not of an item's `click`.
- **`useItemClickFocus.ts`** has no record of keys and no listener for `focusin` any more. Its code is `main`'s, and only its JSDoc differs.

**The rows** are in `tests/fab-menu/fab-menu.browser.test.ts`, one or more for each witness of #1224 r1. [`repeat-witnesses.txt`](checks/repeat-witnesses.txt) has what fails without each part, the same in the three engines:

- With `main`'s two hooks, ten rows fail. The row on the held <kbd>Tab</kbd> passes there, and fails when the rule is for every key.
- With the first form of the unit, five rows fail: the two on an ordinary item and on the closed FAB, the one on the focus that comes back, and the two on a page that stops each `keydown`.
- **The row on a repeat before the tasks of an item's `click`** now sends a real repeat. Two rules cancel that repeat, so it fails only without both.
- **The row on the release of a held Space** now sends a real repeat, and fails without the listener for `keyup`.

**Two rows of the first form are removed,** because they no longer prove anything of their own: <kbd>Shift</kbd> pressed while <kbd>Enter</kbd> is held, and a plain new press after a removed item. The rows on a page that stops each `keydown` have a new press too.

**Two test commands,** `keyPress` and `keyRelease`, hold a key across calls, because `userEvent.keyboard` releases a held key before it presses it again. Only Playwright performs them, so the rows have the tag `playwright` and Safari skips them. That now includes the two older rows.

**Size** in Brotli bytes, with `main`'s two hooks and with the unit's: `fab-menu/fab-menu` 7790 and 7829, `complete` 68248 and 68238. No other row changes.

## #1237: the references

I compared each delta with the page in `m3-spec/`.

- **The four pages of property 1** link their own component, and don't change since the feature proof.
- **`extended-fab.mdx`** links _Extended FABs_. Its deltas are now differences from that page: the element is `mx-fab` with `extended`, it doesn't follow the scroll, and its smallest size is `regular`.
- **`icon-button.mdx`** doesn't list `width`, and has no list of deltas.

The line on the generated API metadata is no difference, so it is outside the deltas in both.

## Checks

The 50 behavior, accessibility, spec and Node files of the menu, the FAB and the FAB menu, and of every other suite that names one of them, one engine at a time:

| Engine   | Pass | Skipped | Expected fail | Fail |
| -------- | ---: | ------: | ------------: | ---: |
| Chromium | 4257 |       5 |             0 |    0 |
| Firefox  | 3969 |     293 |             0 |    0 |
| WebKit   | 3767 |     493 |             2 |    0 |

- Format, lint and typecheck of material-x pass on the changed files.
- The scan for legacy patterns names two lines of older rows, which aren't defects.

**Not run locally:** Safari, a screen reader, the visual rows, and the Storybook build. The last two are `verify`'s. The reviewer's cases B to V and the architect's N1 to N9 weren't run again on this form.

[`witnesses.txt`](checks/witnesses.txt) is the first form's record.
