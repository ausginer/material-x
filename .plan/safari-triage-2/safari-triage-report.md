# The Safari run's failures of 2026-12-21

Triage of [run 50800932436](https://github.com/ausginer/material-x/actions/runs/50800932436), reported in #899: `2174350cd`, Safari 27.2, macOS 26.7.3. 29 tests of `browser/material-x/safari` fail, and the other six Safari projects pass. The architect read it on 2026-12-21, from the log, from [WebKit's source](checks/webkit-source-27.2.txt) and with [probes](probes/local-probes.txt) in Playwright's three engines. No Safari run was started.

**One of the causes is new and reaches a person:** #903, the height of a docked search view on a zoomed page. 13 of the 16 rows that had no known cause fail through the tests' own key presses, and 2 belong to #787.

## The causes

In order of consequence for a person who uses Safari. [`failures-by-cause.txt`](checks/failures-by-cause.txt) puts every test under its cause, with its error.

|  | Cause | Tests | Whose fault | Does a person meet it? | Issue |
| --- | --- | --- | --- | --- | --- |
| 1 | WebKit multiplies a plain number in a `calc()` by the zoom | 1 | WebKit, in 27.2 | Yes, on a zoomed page | [#903](https://github.com/ausginer/material-x/issues/903) |
| 2 | Safari before 27.3 has no close watchers, no `closedby` and no `hint` popover | 13 + 2 | Safari | Yes, as #787 says. The 2 new rows add little, [below](#2-safari-before-273) | [#787](https://github.com/ausginer/material-x/issues/787) |
| 3 | <kbd>End</kbd> moves no caret on macOS | 8 | Tests | No | [#904](https://github.com/ausginer/material-x/issues/904) |
| 4 | The page's listener answers the `keydown` of <kbd>Option</kbd>, before <kbd>Tab</kbd> | 4 | Tests | No | [#904](https://github.com/ausginer/material-x/issues/904) |
| 5 | The driver has no key named `Meta` | 1 | Tests and driver | No | [#904](https://github.com/ausginer/material-x/issues/904) |
|  | **Sum** | **29** |  |  |  |

**The 13 rows of #787 are the same 13,** by name and by the first line of each error, as in [the earlier triage](../safari-triage-1/checks/failures-by-cause.txt).

## The causes in detail

### 1. The search view's height under a zoom

- **The row** sets a CSS `zoom` of 1.5 on the root element and opens a docked view with 30 results. The view is 720px tall, and two thirds of the window are 480px.
- **The view's height** is `calc(min(200%, (100% - <the top>) * 3) / 3)`. WebKit 27.2 applies the zoom when it evaluates a calculation, and multiplies the plain numbers too. The division by 3 is then a multiplication by one half: 200% of 720px, times one half, is 720px.
- **The probe agrees.** With each number times 1.5, Playwright's WebKit gives a view from 12px to 732px in a window of 720px.
- **⌘+ does the same, by the source.** The browser's zoom is where the zoom of every element starts. This isn't read in Safari, and the driver can't zoom.
- **No other declaration of material-x is affected.** Of the 182 that calculate, 31 multiply or divide and have a percentage, or a variable that may hold one. In each but this one, a number multiplies a plain sum, and WebKit folds it into the sum before it applies the zoom.
- **WebKit's main has the repair since 2026-09-15.** Whether Safari 27.3 has it isn't known.

#903 asks the owner whether the view avoids the fault with a shorter declaration or waits for 27.3. The architect recommends the declaration.

### 2. Safari before 27.3

Two rows that are newer than #787's list have its cause:

- **The dialog on a repeated Escape (#835).** The row presses Escape until the dialog closes against a page that prevents each `cancel`. Without close watchers, Safari 27.2 makes each `cancel` cancelable, so the dialog never closes and the row runs into its time limit of 15 s. A person meets it only where a page refuses every Escape, and a native `<dialog>` does the same. In Safari 27.3 the second Escape closed it (#835).
- **The tooltip whose anchor loses the returned focus (#799).** Without `hint`, the tooltip stays open when another popover opens, so it is open before the row's own step. A person sees the tooltip for up to 1.5 s more beside the popover, which `repo:RD-155` property 12 accepts. With a manual popover, Playwright's WebKit fails the row in the same two values. The row hasn't been read on 27.3.

#787 now names 15 rows, and `repo:RD-151` property 13 records that a page can refuse every Escape there.

### 3. End in a text field

The rows focus a prerendered field by script, press <kbd>End</kbd> and type _bc_. On macOS, <kbd>End</kbd> scrolls and moves no caret. WebKit's first focus by script selects the whole value of an `<input>`, and puts the caret at the start of a `<textarea>`. So the native field holds _bc_ or _bcAda_ before the upgrade, and the element keeps exactly that. **What #778 promises holds:** no text that a person typed is lost. Without the press of <kbd>End</kbd>, the same 8 rows fail in Playwright's WebKit with the same values, and the files' other 45 rows pass.

### 4. Option before Tab

Safari's rows press Option-Tab (`repo:RD-12` property 10). In 4 rows the page's listener moves focus out of the menu at every `keydown`, so it does at that of <kbd>Option</kbd>. <kbd>Tab</kbd> is then pressed outside the menu, which rightly stays open. With Option-Tab, the same 4 rows of the group's 18 fail in Playwright's WebKit, and all 18 pass when the listeners answer <kbd>Tab</kbd> alone.

### 5. Meta+Tab

WebdriverIO names the key `Command`, so `{Meta>}` throws. ⌘-Tab switches applications on macOS and doesn't reach a page. #871 wants the case for Firefox, whose job reads it.

## What the run reads for the first time

- **The 9 rows of #806 without a reading in Safari** pass.
- **Of the 63 rows that `main` brought to #806,** 61 pass. The other two are the rows of #903 and #799 above.
- **#365's 4 rows** pass, since #805 repaired them.
- **The job took 37 minutes,** under the 40 at which its comment asks for a higher limit.

## What stays red

Until the runner's image has Safari 27.3, the weekly run fails #787's 15 rows. It also fails #903's row, unless the owner chooses the declaration. The 13 rows of #904 no longer fail once it is repaired.

## Safari runs

**None is owed.** Both of the owner's two stay. #904's repair has witnesses in Playwright's WebKit, and the next scheduled run reads it. One question would need a run, with a temporary step that installs Safari 27.3: whether 27.3 passes the row of #903, and with it the two new rows of #787. It isn't recommended. With #903's option (a) the answer changes nothing, and with (b) the image gives it.

## What isn't established

- **Safari 27.3:** no run on it has read the rows of #903 and #799, and GitHub has no source of its build.
- **⌘+ in Safari,** and Safari on iOS.
- **That <kbd>End</kbd> moves no caret in Safari** is inferred from macOS's key bindings and from the values.
