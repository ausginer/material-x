# The Safari run's failures of 2026-12-14

Triage of [run 49402212210](https://github.com/ausginer/material-x/actions/runs/49402212210), reported in #210: `cbb7c627d`, Safari 27.2, macOS 26.7.3. 396 tests fail, 114 in `browser/material-x/safari` and 282 in `spec/material-x/safari`. One suite also fails as a whole, `reduced-motion-document.browser.test.ts`, and isn't a test. The architect read it on 2026-12-15 at `98a52abcc`.

**No new reading in real Safari was made.** The run that would settle the open points was prepared and not sent: see [What isn't established](#what-isnt-established). The causes rest on the run's log, on [WebKit's source](checks/webkit-source-27.2.txt) for Safari 27.2 and on Apple's release notes, and each says which.

## The causes

In order of consequence for a person who uses Safari. [`failures-by-cause.txt`](checks/failures-by-cause.txt) puts every test under its cause.

|  | Cause | Tests | Whose fault | Issue |
| --- | --- | --- | --- | --- |
| 1 | Safari before 27.3 has no close watchers, no `closedby` and no `hint` popover | 13 | Safari, repaired in 27.3 | [#787](https://github.com/ausginer/material-x/issues/787); five rows are `repo:RD-155` property 12's |
| 2 | A shrunk menu loses its scroll position | 3 | Product | [#365](https://github.com/ausginer/material-x/issues/365) |
| 3 | Foreign content in a menu keeps its colour when the menu turns vibrant | 1 | Not established | [#788](https://github.com/ausginer/material-x/issues/788) |
| 4 | A press focuses `mx-switch`, where it doesn't focus a native checkbox | 2 | Product or the row: a question | [#789](https://github.com/ausginer/material-x/issues/789) |
| 5 | Every canvas read throws `InvalidStateError` | 138 | The run's environment; why isn't established | [#790](https://github.com/ausginer/material-x/issues/790) |
| 6 | The test calls a command that needs Playwright | 176 | Tests | [#650](https://github.com/ausginer/material-x/issues/650), which came back |
| 7 | The test expects a click or Tab to focus a control that Safari doesn't focus | 25 | Tests | [#791](https://github.com/ausginer/material-x/issues/791) |
| 8 | The test's input doesn't arrive through `safaridriver` | 23 | Tests and driver; 8 rows not established | [#792](https://github.com/ausginer/material-x/issues/792) |
| 9 | The runner's scroll bars take 17 px of the width | 15 | The job's environment | [#793](https://github.com/ausginer/material-x/issues/793) |
|  | **Sum** | **396** |  |  |

### 1. Safari before 27.3

- **A click outside closes nothing.** `mx-dialog closedby="any"` (4 rows) and the docked `mx-search-view` (3 rows) stay open. Both give the native dialog `closedby`, which Safari 27.2 doesn't have.
- **Escape closes a menu and its dialog together** (1 row, the select). WebKit 27.2 cancels the active modal dialog and hides the topmost `auto` popover at the same key. The source has no condition on the element, so a native popover and `mx-menu` in a dialog are affected too. A person who closes a list with Escape loses the dialog.
- **Two tooltips can be open, and Escape or a press outside doesn't close one** (5 rows). `repo:RD-155` property 12 accepts this until 27.3.

Apple's notes for Safari 27.3, released 2026-12-14, list close watchers, `closedby` and `popover=hint`. So the current stable Safari, which is the one that material-x supports before 1.0.0, has none of these faults by its notes. The runner doesn't have it: the `macos-26` image of 2026-12-08 still carries 27.2. `repo:RD-151` read `closedby` in Playwright's WebKit, which has it under the version name 27.2, and so didn't see the gap. Playwright's WebKit isn't evidence for what released Safari supports.

### 2 to 4. Other behaviour in Safari

- **#365:** the three rows expect to fail in `webkit` only, so in Safari they count as failures. They are the first readings of that fault in real Safari.
- **Vibrant:** the row reads the colour in the task that sets the attribute. The log can't tell a late update from a colour that never comes.
- **The switch:** its host has `tabindex="0"`, which makes an element focusable by a press in WebKit. A native checkbox has none and isn't. No ring shows. [#789](https://github.com/ausginer/material-x/issues/789) asks which of the two is meant.

### 5. Canvas

Each of the 138 rows throws at `getImageData`, in `capture()` of `tests/browser.ts` or in `channels()` of `tests/focus-indicator.ts`. The second draws one pixel on a canvas of 1 by 1 with no component involved, and throws too. WebKit throws this error when it can't get a pixel buffer. No material-x row that reads a canvas has passed in the scheduled runs: the first came with `01ccdcb84` (2026-11-24, #231), and the next run failed on it.

### 6. #650 again

#656 limited 15 files on 2026-12-09. Eight files with the same fault came after it: the dialog's, the snackbar's and the tooltips' spec and motion files, and `reduced-motion-document`. Nothing in the gate reads Safari, so nothing stopped them. The four spec files reset forced colours in a top-level `afterEach`, so all of their 172 rows fail. **Those rows verify nothing in Safari, and what they would show is unknown.**

### 7. Focus

Safari on macOS focuses no button, link, range or checkbox on a press, and its Tab skips buttons. 20 rows click first and expect focus. Five press a plain Tab or Shift+Tab, where `repo:RD-12` property 10 says Option-Tab. The components do what native controls do here.

### 8. Input

- 8 rows: Vitest's generated selector doesn't tell the input chip's two buttons apart (`StrictSelectorError`).
- 6 rows: the driver refuses to click a host of `display: contents` or a covered element.
- 1 row: WebKit selects no text for a mouse drag from automation.
- 6 rows expect a native drag of a link, and 2 press Alt with an arrow. **Not established:** the log shows that the drag and the key had no effect, not whether the driver or the component is the cause.

### 9. Scroll bars

The window is 17 px narrower in the dialog's, the snackbar's and the search view's rows, and the slider's eight rows differ by the same 17 px. macOS shows scroll bars that take space when a mouse is attached. The other engines' test browsers show none. That the slider's rows have this cause is inferred from the number.

## What first went red

- **2026-11-17:** the last green run on `main`, at `8cf9781fa`.
- **2026-11-23:** 2 failures, at `92a386a17`. Both press a plain Tab in `sortable-list.browser.test.ts`, which `73f081dc4` (2026-11-21, #90) added. Cause 7.
- **2026-11-30:** 119 failures. Canvas reads, forced colours and focus on a click came with new tests.
- **Safari was 27.2 in every one of these runs,** so no update of Safari turned a row red.

## The ten commits since

None changes a cause, read from their diffs and not from a run. They add no call of a Playwright command, canvas read, Tab or `closedby`, and no existing row of the nine causes is changed to avoid its cause. `e148763e1` changes the menu's spec rows, none of which fails here.

## What isn't established

The architect prepared one dispatch of the Safari workflow. It needed a commit on this branch that replaced the recipe `test-safari`, changed test helpers, set the runner's scroll-bar preference and installed Safari's update. Claude Code's permission check refused that script before any of it ran, and it wasn't sent another way. These readings stay open:

| Open point | The reading that settles it |
| --- | --- |
| Why a canvas read throws | [The probe](probes/safari-triage.browser.test.ts.txt) in Safari: `willReadFrequently`, an `OffscreenCanvas`, the top-level page |
| Whether a link's native drag starts, and so whether `repo:RD-166` holds for a person | The probe: a plain `<a href>` and a `draggable` element, dragged by the same commands |
| Why Alt with an arrow does nothing in the select | The probe: the `key`, `code` and `altKey` that the page gets |
| Whether the vibrant colour comes late or never | The probe: the colour at once, after a frame and after 600 ms |
| Whether the slider's eight rows are the scroll bars' | The probe: the slider and a plain box in the same container |
| Whether 27.3 repairs cause 1 | The 13 rows on an image with Safari 27.3 |
| What the 172 masked spec rows show | A Safari run after #650's repair |

The probe passes in Playwright's WebKit and Chromium ([readings](checks/probe-webkit-chromium.txt)), where every one of these works. It hasn't run in Safari.
