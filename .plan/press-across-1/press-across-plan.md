# A press across two parts of an input chip or a split button: the plan

**By the architect, 2026-12-22, on `material-x/press-across-1`, from `main` at `e7c875747`,** for #945. The decision is [`repo:RD-227`](../decisions/RD-227.md), and the witnesses are in #945. One branch and one pull request, which closes #945. The repair starts after unit 4 of #900 is on `main`, and merges `main` into this branch first.

## The work

1. **One place in `src/core/utils/`** that remembers in which part a press started and ended, and gives away the click of a press across two parts. `mx-input-chip` and `mx-split-button` both call it in their constructors. A form that meets RD-227's properties in the three engines is at the end of the [readings](checks/ruling.txt). It isn't a required text. Its points that matter:
   - **The two elements name different parts.** The chip names its remove button alone, and the split button both of its buttons.
   - **Its click listener on the host runs before the chip's own,** which takes every other `click` aimed at the host for the primary button.
   - **It takes only a click that the browser fired and that a press made,** by `isTrusted` and `detail`, as RD-220's does.
   - **What it remembers ends with the press's click.** The form doesn't do this. In the three engines it saw neither the start nor the end of a press on a disabled button, so in a component that is disabled after a press across two parts, it would use that press's answer for the next one.
2. **The list items share the part that gives the click away,** `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`: the stop, the cancel and the parent's copy. Which clicks they give away doesn't change, and the rows of `tests/list` pass unedited.
3. **The documentation,** as RD-227 property 6 has it: the JSDoc of the two elements, `input-chip.mdx` in its item on semantics, and `split-button.mdx` in its section on accessibility, or beside its text on `click` and `secondaryaction` if it has none. The JSDoc of the shared function has the limit on a capture listener from before the upgrade.
4. **The rows** of #945, in `tests/chip/chip.browser.test.ts` and `tests/button/split-button.browser.test.ts`. The present rows pass unedited: in the form, those of the chips, the split button and the list pass in Chromium.
5. **Mutations,** each alone, each failing a row: the click not stopped; no click for the parent; the browser's click not cancelled; the split button's empty space not a part; the split button's empty space given away for a press that starts and ends there; a script's click taken for a press's; the memory not ended with the click.
6. **The record:** a report in this directory, and the status sentences of RD-227 and of the amendments of RD-154 and RD-203, with the pull request's number.

## Other branches

- **#900's unit 4** (`material-x/child-context-1` at `9306a242b`) changes the two elements' modules on other lines than this repair: the chip's receiver, its focus state and its template. It doesn't touch the chip's click listener or the split button's.
- **#951's repair** (`material-x/tooltip-description-1` at `1f9afb1c3`, `repo:RD-223`) changes how the split button gets a description, and no press. The two repairs both add lines to the split button's constructor, so the second to merge may have a small conflict there. Neither waits for the other.

## Baselines

None is expected to change: nothing here draws.

## Size of the work

One new module of about 50 lines, one call in each of the two elements, a few lines less in the list items, about twelve rows and four documentation texts.

## Not read

Touch and pen input, and Safari itself.
