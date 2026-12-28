# A held key in the FAB menu, and four Storybook references — implementation report

By the implementer, on the coordinator's task for [#1224](https://github.com/ausginer/material-x/issues/1224) r0 and [#1237](https://github.com/ausginer/material-x/issues/1237) r0, from `main` at `f22b69630`. **Status: implemented.**

## Unfinished: the work of the ruling, paused 2026-12-28

The [ruling](feature-proof-ruling.md) replaces the first form with a simpler rule. The sections after this one still describe the first form.

**Done:**

- `main` at `57a768c18` is merged, in `6fba94dd6`. The one conflict was in `RD-196.md`. Both sides stay: `main`'s note that #1170 is on hold, and after it the fifth amendment.
- The rule is in `f4f243367`, in `hooks/useOpenPart.ts`, beside the FAB's `click` listener, because it is a rule of the FAB's press. `useItemClickFocus.ts` has its code from before the unit again, with a changed JSDoc.
- The rows of #1224 r1 are written, and the two older rows send real repeats. Two rows of the first form are removed, because they no longer prove anything of their own: <kbd>Shift</kbd> pressed while <kbd>Enter</kbd> is held, and a plain new press after a removed item.
- `icon-button.mdx` and `extended-fab.mdx` are changed for #1237 r1, properties 2 and 3.
- In Chromium, `fab-menu.browser.test.ts` passes with 214 rows, and each new witness fails without its part ([readings](checks/repeat-witnesses.txt)). Format, lint and typecheck pass.

**Next:**

1. The same mutations in Firefox and WebKit.
2. The menu, FAB, FAB menu and shared suites in the three engines, one at a time.
3. The size, and the scan for legacy patterns.
4. This report rewritten for the new form, the status of `RD-196`'s fifth amendment, and the title and description of #1238, which still describe the first form.
5. A last pushed commit without `[noci]`, for the full `verify`.

**Not verified:** anything of the new form in Firefox and WebKit, the suites after the merge, and that Storybook builds with the two changed pages.

## #1224: the held key

The focus still moves to the FAB at an item's `click`, and goes back two tasks later. The form without that move, from #1189, isn't used. The change is in `packages/material-x/src/fab-menu/hooks/useItemClickFocus.ts` alone:

- **When the item doesn't take the focus back,** the hook starts a set of the keys that are pressed at the FAB from then on. A key that isn't in the set does nothing there. So a key that has been held since the `click` does nothing, however long it is held, and also when another key is pressed meanwhile. `Escape` acts, as before.
- **A new press acts,** as it did.
- **The rule ends when the focus comes to the FAB again.** Without that, a held `Tab` that reaches the FAB later would stop there.

No other promise of `repo:RD-196` changes. After an item's `click` that closes the FAB menu, a held key acts at the FAB, as property 7.2 says.

**The rows** are in `tests/fab-menu/fab-menu.browser.test.ts`: a held <kbd>Enter</kbd> with an item that the listener removes, hides, makes `inert`, or removes in a `setTimeout` of 0; <kbd>Enter</kbd> held while <kbd>Shift</kbd> is pressed; a held <kbd>Space</kbd>; a new press of <kbd>Enter</kbd> and of <kbd>Space</kbd>; and a held <kbd>Tab</kbd>. [`witnesses.txt`](checks/witnesses.txt) has what fails without each part.

**Two new test commands,** `keyPress` and `keyRelease`, hold a key across calls. `userEvent.keyboard('{Enter>}')` releases a key that is down before it presses it again, so a second call is a new press and not a repeat. Only Playwright performs the commands, so the rows have the tag `playwright` and Safari skips them.

**Size** in Brotli bytes, without and with the change: `fab-menu/fab-menu` 7795 and 7842, `complete` 68043 and 68184.

## #1237: the references

Each of the four pages links the overview and the guidelines of its own component: _Button groups_ for the two groups, _Buttons_ for the switch button, _Icon buttons_ for the switch icon button. I compared each delta with that component's page in `m3-spec/`:

- **Removed:** the width of the switch icon button, because _Icon buttons_ has the three widths too, and the button group's sentence on segmented presentation.
- **Reworded** as a difference from the page: the groups' `value`, the controlled `checked`, and the attributes and events.
- **Moved** out of the deltas in the two groups: the line on the generated API metadata, which is no difference.

No `.mdx` file under `packages/material-x/src/` contains `m3.material.io/components/segmented-buttons`.

## Checks

- `tests/fab-menu` in Chromium, Firefox and WebKit: 655 pass and 8 are skipped.
- Format and lint on the changed files, and the root typecheck, pass.
- The scan for legacy patterns names two lines of older rows, which aren't defects.

**Not run:** Safari, a screen reader, the other suites, and the Storybook build. No local tool compiled the `.mdx` pages on their own.

## For the architect

- **`repo:RD-196` property 7.2** still names the case as a known limit until #1224 is repaired. This unit doesn't change the decision's text.
- **Two older rows don't send the repeat that they name.** _"a repeat of the key"_ and the row on the release of a held Space use `userEvent.keyboard`, so they send a release and a new press. They hold what they assert, and this unit leaves them.
- **`button/icon-button.mdx` lists `width` as a delta** from _Icon buttons_, which has it. #1237 names four other pages.
