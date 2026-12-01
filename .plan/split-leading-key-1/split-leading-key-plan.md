# The split button's disabled event rows observe the part's native button — plan

**Planned 2026-12-01 by the architect, on `material-x/split-leading-key-1`,** for #393, requested by the coordinator. Read at `origin/main` `b065504db`. The finding's body is the contract. This plan holds the readings and the work list, and restates no property or witness. No decision is minted: the repair changes one test file, and no public surface or package contract.

## Readings

[`probes/disabled-host-click.browser.test.ts.txt`](probes/disabled-host-click.browser.test.ts.txt) ([reading](checks/disabled-host-click.txt)) records which listeners a `click` reaches. It covers a minimal form-associated element with an enabled `<button>` in its shadow root, and the same element without `formAssociated`. It also covers `mx-split-button` with `disabled`, as it is, and in M3's state: the host `disabled`, with the `disabled` attribute removed from its group and leading member, which leaves the leading native button enabled. Each case was run alone on an empty page, in Chromium, Firefox and WebKit.

1. **A disabled form-associated host stops a click that user input makes.** The click is dispatched at the enabled `<button>` and its shadow root, and stops before the host. Neither the host nor the document gets it.
   - **A pointer's click** stops in Chromium, Firefox and WebKit.
   - **A click made by Enter or Space** stops in Firefox and WebKit. Chromium dispatches it to the host and the document.
   - **A script's click,** `click()` or `dispatchEvent`, reaches the host and the document in the three engines.
   - **Without `formAssociated`,** a `disabled` attribute stops nothing.
2. **This is what keeps the keys' clicks from the host under M3.** The leading native button isn't disabled, so it takes focus and Enter and Space activate it. In each engine the click reaches the native button, the leading member and the group. In Firefox and WebKit it stops at the disabled split button. In Chromium it reaches the host, twice, which is the row's failure.
3. **The pointer row has the same cause.** In M3's state, a pointer click on the leading part reaches the native button, the leading member and the group, and stops at the host, in the three engines. So _should fire no event for a click on the leading button_ passes under M3 everywhere. The finding's second _Not read_ question is answered by this.
4. **So in Firefox and WebKit, the host-level property holds without the transfer.** No event reaches a consumer's listener on the host from a key, whether the leading button is disabled or not. In Chromium it holds only with the transfer. The rows observe the host alone, so they can't tell the transfer apart where the platform already stops the click.
5. **The native button tells in every engine.** As the split button is, a key or a pointer on the leading part dispatches no `click` at the leading native button in the three engines. The button is disabled, so `focus()` doesn't take and the keys dispatch nothing, and the pointer's click lands on the group in Chromium and Firefox and on the page in WebKit. In M3's state, a key and a pointer each dispatch one at the native button in the three engines. A listener on the native button is first in the path, before any form-associated host. So the native button is where the rows can observe, and the group isn't, because a pointer reaches it with the transfer.

## Design

- **SL-1, where the rows observe.** In each `disabled` block, the four rows _should fire no event for a click on the %s button_ and _should fire no event for a key on the %s button_ also record `click` at the part's native button, the one that `getNativeButton(splitButton, part)` returns. They expect no event there, and none at the host, as now. The host's events stay, because they are what a consumer sees. Whether the helper takes the part, or the rows add the listener, is the implementer's choice.
- **SL-2, the comment.** Above the rows, a comment states why the native button is observed. A disabled form-associated host stops a click from user input before itself: a pointer's in the three engines, and a key's in Firefox and WebKit. So the host's events alone don't show whether the part's native button is disabled. It names #393.

## Rejected

- **A comment alone, with the rows unchanged.** The finding's property allows it, but the native button is observable in every engine, so a row that can tell is cheaper than a row that explains why it can't.
- **Observing focus instead of events.** `focus()` taking the leading button also tells M3 apart, and _should leave no tab stop_ already reads focus. The rows are about events, and the native button's `click` is the event that the host's listeners would otherwise see.
- **Making the host stop a key's click in Chromium.** Chromium's behavior is the platform's. The transfer, which these rows witness, is what keeps the host free of the click there.

## Not in scope

- Whether Chromium's dispatch of a key's click through a disabled form-associated host conforms to HTML. The spec says that a disabled form control prevents click events queued on the user interaction task source from being dispatched on it. No engine bug is filed.
- Other components' rows that observe a disabled host. Only `split-button.browser.test.ts` has the _fire no event_ rows. A component whose own native control is the disabled one isn't affected, because no click is dispatched at all.

## Work list

1. SL-1 and SL-2 in `packages/material-x/tests/button/split-button.browser.test.ts`.
2. The witness that #393 names, run in Chromium, Firefox and WebKit, with its reading committed in this directory. The other rows of the file pass unedited.
3. A note on the unit in this directory, and `Closes #393` in the pull request.

## Checks

The file's rows in Chromium, Firefox and WebKit, unmutated and under M3. Format, lint and typecheck of the changed file. No source or visual row changes, so no size reading and no `record-baselines`.