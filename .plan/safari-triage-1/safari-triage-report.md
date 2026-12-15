# The Safari run's failures of 2026-12-14

Triage of [run 49402212210](https://github.com/ausginer/material-x/actions/runs/49402212210), reported in #210: `cbb7c627d`, Safari 27.2, macOS 26.7.3. 396 tests fail, 114 in `browser/material-x/safari` and 282 in `spec/material-x/safari`. One suite also fails as a whole, `reduced-motion-document.browser.test.ts`, and isn't a test. The architect read it on 2026-12-15 at `98a52abcc`, first from the log and [WebKit's source](checks/webkit-source-27.2.txt), then in real Safari.

**Two of the causes reach a person in the current Safari or an older one:** #365, and what Safari got only in 27.3 (#787). Everything else is in the tests, the harness or the job.

## The causes

In order of consequence for a person who uses Safari. [`failures-by-cause.txt`](checks/failures-by-cause.txt) puts every test under its cause, and [`safari-runs.txt`](checks/safari-runs.txt) has the readings in real Safari.

|  | Cause | Tests | Whose fault | The repair, tried in Safari | Issue |
| --- | --- | --- | --- | --- | --- |
| 1 | A shrunk menu loses its scroll position | 3 | Product | `repo:RD-178` property 2: 5 runs of 5 pass on 27.3 | [#365](https://github.com/ausginer/material-x/issues/365) |
| 2 | Safari before 27.3 has no close watchers, no `closedby` and no `hint` popover | 13 | Safari | Safari 27.3: all pass, with no change of ours | [#787](https://github.com/ausginer/material-x/issues/787) |
| 3 | A press focuses `mx-switch`, where it doesn't focus a native checkbox | 2 | Tests, by the owner's answer | Compare with a native checkbox that has a `tabindex`: passes | [#789](https://github.com/ausginer/material-x/issues/789) |
| 4 | The row reads the colour in a closed menu, which WebKit doesn't update | 1 | Tests | Read an open menu: passes | [#788](https://github.com/ausginer/material-x/issues/788) |
| 5 | Every canvas read throws `InvalidStateError` | 138 | The runner's Safari 27.2, and for 10 rows also the driver's picture | `willReadFrequently`, and a frame that contains its paint: passes | [#790](https://github.com/ausginer/material-x/issues/790) |
| 6 | The test calls a command that needs Playwright | 176 | Tests | Reset only under Playwright, and limit 9 rows | [#650](https://github.com/ausginer/material-x/issues/650) |
| 7 | The test expects a click or Tab to focus a control that Safari doesn't focus | 25 | Tests | Focus by the keyboard, or compare with the native control: passes | [#791](https://github.com/ausginer/material-x/issues/791) |
| 8 | The test's input doesn't arrive through `safaridriver` | 23 | Tests and driver | 14 rows click another way and pass, 9 are limited | [#792](https://github.com/ausginer/material-x/issues/792) |
| 9 | The runner's scroll bars take 17 px of the width | 15 | The job | The macOS setting, with Safari ended after it: passes | [#793](https://github.com/ausginer/material-x/issues/793) |
|  | **Sum** | **396** |  |  |  |

## What the runs show

Six runs on the `macos-26` runner read Safari, with temporary commits on this branch that are taken out again. The repairs are kept as [a patch](probes/trial-repairs.patch.txt). They show that a repair works and aren't the repair: a unit writes its own.

| State | `spec/material-x/safari` | `browser/material-x/safari` |
| --- | --- | --- |
| The scheduled run, Safari 27.2 | 282 failed, 3441 passed | 114 failed, 3567 passed |
| With the trial repairs, Safari 27.2 ([49572733883](https://github.com/ausginer/material-x/actions/runs/49572733883)) | 4 failed, 3714 passed | 13 failed, 3718 passed |
| With every trial repair, Safari 27.3 ([49599144274](https://github.com/ausginer/material-x/actions/runs/49599144274)) | 1 failed, 3717 passed | 0 failed, 3711 passed |

- **On 27.2,** the 13 rows are cause 2's, and the 4 are the hover of the snackbar's buttons (below).
- **18 rows are newly limited,** by `repo:RD-12` property 5: 9 that set reduced motion or forced colours, and 9 of cause 8.
- **On 27.3,** the 1 is a row of the rich tooltip that failed once ([below](#what-isnt-established)). The three rows of #365 pass with the CSS of `repo:RD-178` property 2, which isn't on `main`.
- **In the passed counts is one test of a probe** in the `browser` column of the second and the third line.

### What the masked rows hid

The 172 spec rows of cause 6 and the 138 rows of cause 5 failed before they read anything. With those repaired:

- **Scroll bars, 18 rows** of `snackbar.spec` and `dialog.spec`: cause 9.
- **The sortable list's focus indicator, 10 rows.** It is drawn whole. The driver's picture of an element includes what overflows it, here the list's live region at the window's corner, so the rows looked at the wrong place. This is in #790.
- **The snackbar's hover, 4 rows.** WebDriver delivers no pointer move below what Safari's window shows. The setup makes the window high enough for the test frame, but each `page.viewport` call sets the window's size again and loses that height: 668 px of 720 are visible, and the buttons are at 672. With the window made higher again after each call ([trial](probes/safari-window.browser.ts.txt)), the 4 rows pass. This is [#796](https://github.com/ausginer/material-x/issues/796).
- **No fault of a component.**

### New with Safari 27.3

One row fails on 27.3 only: the dialog that stays open on Escape when the page prevents `cancel`. Its script opens the dialog without a user's press. Such a dialog closes on Escape whatever the page does, and a native `<dialog>` does the same. Opened by a press, both stay open on the first Escape. The row is at fault, and #787 has it.

## The causes in detail

### 1. The menu's scroll position

The three rows expect to fail in `webkit` only, so in Safari they count as failures. They are the first readings of #365 in real Safari, and the fault is there on 27.3 too. With the CSS of `repo:RD-178` property 2, the whole select file passes 5 times of 5.

### 2. Safari before 27.3

- **A click outside closes nothing.** `mx-dialog closedby="any"` (4 rows) and the docked `mx-search-view` (3 rows) stay open.
- **Escape closes a menu and its dialog together** (1 row, the select). `mx-menu` and a native popover in a dialog do the same. A person who closes a list with Escape loses the dialog.
- **Two tooltips can be open, and Escape or a press outside doesn't close one** (5 rows). `repo:RD-155` property 12 accepts this.

Safari 27.3 came out on 2026-12-14 and is the version that material-x supports before 1.0.0. By the owner's answer, older versions get documentation and no code. The `macos-26` image of 2026-12-08 still carries 27.2, so the weekly run stays red on these 13 rows until the image is updated. `repo:RD-151` read `closedby` in Playwright's WebKit, which has it under the version name 27.2. Playwright's WebKit isn't evidence for what released Safari supports.

### 3. The switch

Its host has `tabindex="0"`, which makes an element focusable by a press in WebKit, a native checkbox included. No ring shows.

### 4. The vibrant menu

WebKit 27.2 keeps the old computed colour of slotted content in a box of `display: none`. An open menu has the right colour at once, so a person sees no fault.

### 5. Canvas

Safari 27.2 on the runner can't read back a canvas of the default kind, nor an `OffscreenCanvas`, in a test's frame or in the top-level page. A context with `willReadFrequently` works. On 27.3 all of them work. No material-x row that reads a canvas had ever passed in the scheduled runs: the first came with `01ccdcb84` (2026-11-24, #231).

### 6. #650 again

#656 limited 15 files on 2026-12-09. Eight files with the same fault came after it, and nothing in the gate reads Safari. `RD-12` property 4 wants a command without a counterpart to throw, so the repair is a condition on the rows and the resets. The patch's silent reset in `input-commands.node.ts` served the trial only.

### 7. Focus

Safari on macOS focuses no button, link, range or checkbox on a press, and its Tab skips buttons. 20 rows click first and expect focus. Five press a plain Tab or Shift+Tab, where `repo:RD-12` property 10 says Option-Tab. The components do what native controls do.

### 8. Input

- 8 rows: Vitest's generated selector doesn't tell the input chip's two buttons apart.
- 6 rows: the driver refuses to click a host of `display: contents`. A press at the element's centre works for these 14.
- 1 row: WebKit selects no text for a mouse drag from automation, in plain text either.
- 6 rows: the driver starts no native drag, of a plain link or of a `draggable` element either.
- 2 rows: the driver names an arrow key pressed with Alt by a control character. A synthetic key with the right name opens the select.

### 9. Scroll bars

macOS shows scroll bars that take space when a mouse is attached. `defaults write -g AppleShowScrollBars -string WhenScrolling` works only once `cfprefsd` and Safari are ended. Before that it reads back as set and changes nothing.

## What first went red

- **2026-11-17:** the last green run on `main`, at `8cf9781fa`.
- **2026-11-23:** 2 failures, at `92a386a17`. Both press a plain Tab in `sortable-list.browser.test.ts`, which `73f081dc4` (2026-11-21, #90) added. Cause 7.
- **2026-11-30:** 119 failures. Canvas reads, forced colours and focus on a click came with new tests.
- **Safari was 27.2 in every one of these runs,** so no update of Safari turned a row red.

## The ten commits since

None changes a cause. This is read from their diffs, and the runs above, at `98a52abcc` with the trials, agree.

## What isn't established

- **Input by a person's hand:** whether a press on a link ends when its native drag starts (`repo:RD-166` property 2), and Alt with an arrow in the select. No automation in Safari gives either.
- **One failure of the rich tooltip's hover.** _"should draw the hovered state layer and label in the action’s colours"_ in `rtl` read no state layer once, in the run with every repair. The row then passed 30 times of 30 on 27.3, in [run 49605566105](https://github.com/ausginer/material-x/actions/runs/49605566105): 10 without the repair of the window, 10 with it, and 10 with it and two frames after the pointer's move. The cause isn't known, and nothing ties it to that repair.
- **Safari 27.3 as the runner's image will have it.** The runs installed Apple's update on an image with 27.2.
