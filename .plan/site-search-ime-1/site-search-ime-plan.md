# The site's search and the Enter of an input method (#1095)

Architect, 2026-12-25, on `repo/site-search-ime-1`, from `main` at `8bbc48fc7`. The contract is [#1095](https://github.com/ausginer/material-x/issues/1095) r0, which has the properties and their witnesses. The unit changes no decision and mints none.

The coordinator's prompt gives this unit whole to one architect session, if the plan meets the two conditions of [agent-workflow.md](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit). It does:

- **The existing solution** is `@ydinjs/drag`'s: the listener of a key declines the key when the event says that it belongs to a composition. It is `command` in `packages/drag/src/sortable/behavior.ts`, with `event.isComposing`, and its row _"should run no command during an IME composition"_ in `packages/drag/tests/keyboard.browser.test.ts`, with a composition through CDP.
- **One package:** the site.

## Approach

**The `keydown` listener of `connectResults` also declines an Enter that has `isComposing` or `keyCode` 229.** Nothing else of the search changes: the results are still drawn during a composition, and the listener still doesn't prevent the key.

**Why `keyCode` too, which drag doesn't read.** Drag's commands are the arrows, which don't end a composition. Enter ends it, and Safari on macOS fires `compositionend` before that `keydown`, so `isComposing` is already `false` there. The value 229 is then the only field that tells this Enter from another. WebKit turned the standard order on in April 2026 and off again on 2026-06-15 ([bug 317127](https://bugs.webkit.org/show_bug.cgi?id=317127)), so bug 165004, which reads as fixed, isn't. This is one more field in the same check, and no new mechanism.

**`keyCode` is deprecated,** so the lint rule for deprecated members can report it. The code is right as it is, so the rule is then disabled for that expression with the reason, as [handoff.md](../../.agents/docs/handoff.md#a-lint-error-that-the-autofix-leaves) says.

**Rejected.**

- **`isComposing` alone.** Safari would still leave the page.
- **`keyCode === 13` in place of `key === 'Enter'`.** It is shorter and right for real input methods. But a composition through CDP gives Enter with `isComposing: true` and `keyCode` 13 ([readings](checks/composition.txt)), so the only row with a real composition would fail, and the standard field would go unread.
- **A listener of `compositionend` with a time limit.** It is state and a guess at a duration, for what one field of the event says.
- **A `<form>` around the field, whose submission the browser holds back during a composition.** The field is in the shadow tree of `mx-search-view`, which has no form.

## Rows

In `packages/site/tests/rows/search.node.test.ts`, under _"G10: Enter follows the first result"_, the two rows that #1095 asks for.

**How a row knows that the page stays.** A wait for a navigation that must not come proves little on a busy machine. The Navigation API's `navigate` event is fired in the same task as `location.assign()` in the three engines ([readings](checks/composition.txt)). So a row cancels and records each `navigate`, and reads the record after the key, with no wait. The Enter after the composition is the row's own control: the same record then has the first result.

**Verification.** Each row fails on the listener of `8bbc48fc7`, and the second row fails with `isComposing` alone. The [readings](checks/rows.txt) are in Chromium, and CI runs the second row in Firefox and WebKit too.

## Beside it

- **#1096, registered with this unit and not repaired by it:** `mx-search-view` takes ArrowDown during a composition, and the Enter listener that `search.mdx` shows has the site's defect. Both are in `material-x`, whose search view #1083 is changing, so they are a unit of their own, best after #1083.
- **#1083** changes no file of this unit at its plan's head.

## Evidence

- [`checks/composition.txt`](checks/composition.txt), from [`probes/composition.ts.txt`](probes/composition.ts.txt).
