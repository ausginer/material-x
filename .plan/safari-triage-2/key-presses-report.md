# The key presses of #904: the report

Implementation of [#904](https://github.com/ausginer/material-x/issues/904) r0, for the causes 3 to 5 of the [triage](safari-triage-report.md). The contract is [`repo:RD-12`](../decisions/RD-12.md), properties 5 and 10. Only tests change.

| Required property | Repair | Witness |
| --- | --- | --- |
| 1. The 8 rows type _bc_ after _Ada_ from any caret or selection | `keysToEndOf(value)` in `tests/support/frame-page.ts` presses <kbd>→</kbd> once for each character of the value, in the place of <kbd>End</kbd>. That ends after the last character from any caret or selection. The expected values are the same | Without these keys, the 8 rows fail in WebKit with Safari's values, and the files' other 45 rows pass |
| 2. The page's answer to <kbd>Tab</kbd> does nothing at any other key | The group's six listeners go through `onTab`, which answers <kbd>Tab</kbd> alone | With Option-Tab in WebKit, the group's 18 rows pass. When `onTab` answers every key, the finding's 4 fail |
| 3. Meta+Tab doesn't run in Safari | The row skips itself in Safari, and its comment names the key that WebdriverIO lacks | With Chromium in the place of Safari in the condition, that row alone is skipped. As committed, it runs in Chromium, Firefox and WebKit |

[`key-presses-witnesses.txt`](checks/key-presses-witnesses.txt) has the readings. With the repair, the three test files pass in the three engines, 142 rows each, with 2 skipped.

**One more row no longer presses <kbd>End</kbd>:** the text field emptied before its upgrade, in `entered-value.browser.test.ts`. It passes in Safari only because the focus selects the whole value there.

**One row is newly limited for Safari:** Meta+Tab, which needs a key named `Meta` in the driver.

## Not read

**Safari.** No run was started. The next scheduled run after the merge reads the 12 rows, and a failure there brings #904 back.
