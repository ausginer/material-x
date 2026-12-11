# #673's feature proof: `mx-snackbar`

The reviewer's feature proof of pull request #673 (`Fixes #669`). It reviews branch `material-x/snackbar-1` at **`c522fa789`**, from `main` `e73f5b60a`, against [`repo:RD-152`](../../decisions/RD-152.md) and the [plan](../../snackbar-1/snackbar-plan.md) as amended at `6a3abf9be`. The owner answered the plan's Q1 to Q4 with (a). The review began at `43733289d`, and took in the remediation `36ee708fb` and the merge of the baselines, `c522fa789`, at the coordinator's request. Readings at `43733289d` are kept beside the head's, with that commit in their names.

**Verdict: not accepted at `c522fa789`.** Three findings block or wait, and `verify` fails on the head.

- **`verify` 48529203648 failed on `c522fa789`,** in its `firefox` job only, on one row of the unit's (`reviewer-3`). `chromium` and `webkit` passed.
- **Three findings.**
  - `reviewer-3`, tier B, blocks: S16's RTL short-line row fails in Firefox, in CI and locally, on a start edge of 23.99997 px compared exactly with 24.
  - `reviewer-1`, tier B, blocks: the documentation page shows two of its snippets broken.
  - `reviewer-2`, tier A and plausible, is routed to the architect: in WebKit's tree, a closed snackbar keeps its slotted `mx-button` below the status node.
- The amendment at `6a3abf9be` is implemented at the head: S6's rows with a close button, S18's row of `show()` after `close()`, their witnesses, and the documentation's long action with a close button.
- The baselines V1 to V8 were approved by the `baselines` pass at proposal #674 and merged unchanged. They hold at `c522fa789`: the visual file's 8 rows pass in `verify`'s `chromium` job.
- One finding outside the unit is proposed to the architect: the formatter rewrites MDX text that follows a blank line in an `export`'s template literal (`reviewer-1`).

## Scope

- **Read:**
  - `RD-152` and the plan at `43733289d`, and their amendment at `6a3abf9be`;
  - `src/snackbar/` at `43733289d` and its change at `36ee708fb`: `snackbar.ts`, `snackbar.tpl.html`, `styles/tokens.ts`, `styles/main.css.ts`, `styles/main.styles.css` and `snackbar.mdx`; `useHasSlottedPolyfill`;
  - `tests/snackbar/`'s four files, and the rows that the unit adds to the suites that list elements;
  - the implementer's [report](../../snackbar-1/snackbar-report.md), with its remediation, its [witnesses' output](../../snackbar-1/checks/witnesses/output.txt) and its [script](../../snackbar-1/checks/witnesses/mutate.py).
- **Runs, in slot e, after `aube exec nx run-many -t build`:**
  - the affected files unmutated in Chromium: `tests/snackbar` (browser and spec), `axe`, `core/hidden`, `reduced-motion`, `traits-baseline` and `support/visual-contracts.node`. At `c522fa789`, 633 passed and 1 was skipped, the exit row for an engine that doesn't transition `overlay`. At `43733289d`, 628 passed and 1 was skipped;
  - 26 mutations at `c522fa789`, each in Chromium, Firefox and WebKit, one engine at a time ([`checks/mutations.txt`](checks/mutations.txt), [script](probes/mutations.py)). They are the implementer's 18 and 8 of the review's own. The 24 that apply at `43733289d` ran there too, and each was caught ([`checks/mutations-43733289d.txt`](checks/mutations-43733289d.txt));
  - each engine's own accessibility tree of the status region, in 8 states, at both commits ([`checks/snackbar-status.txt`](checks/snackbar-status.txt), [at `43733289d`](checks/snackbar-status-43733289d.txt), [probe](probes/snackbar-status.ts)). Beside it, a control without material-x in WebKit ([`checks/webkit-status-control.txt`](checks/webkit-status-control.txt), [probe](probes/webkit-status-control.ts));
  - `snackbar.mdx` compiled by Storybook's MDX compiler, and the formatter on a corrected copy ([`checks/docs-snippets.txt`](checks/docs-snippets.txt), [script](probes/mdx-snippets.mjs.txt)).
- **Firefox and WebKit, unmutated:** from `verify` 48529203648 on `c522fa789`, which failed:
  - `chromium` 149092420726: 338 files passed; 11273 rows passed and 28 were skipped. Every affected file passes, `snackbar.visual.browser.test.ts`'s 8 rows included;
  - `firefox` 149092420787: 1 file failed, 235 passed and 1 was skipped; 1 row failed, 8788 passed, 1 is an expected fail and 390 were skipped. The failing file is `snackbar.spec.browser.test.ts`, with S16's RTL short-line row (`reviewer-3`). Every other affected file passes;
  - `webkit` 149092420676: 235 files passed and 2 were skipped; 8554 rows passed, 3 are expected fails and 623 were skipped. Every affected file passes;
  - in Firefox and WebKit, `axe.browser.test.ts` is skipped whole, as it was in `verify` 48517262201 on #670's head. The snackbar's skips there are the Chromium tree rows, the Chromium exit row and the forced-colors row in WebKit, which the plan names.
- **Not read:**
  - a screen reader's announcement in any engine. The trees are the evidence, as the plan says;
  - the size, which the implementer's [reading](../../snackbar-1/checks/size.txt) gives: 2742 B Brotli for the entry, and 522 B added to `complete`, under the plan's 4 KB. `verify`'s `measurements` job passed on the head;
  - the stories in a running Storybook. The MDX compiler's output is read instead;
  - the visual project, which is CI's.
- **Baselines:** the `baselines` pass inspected proposal #674, whose base is `material-x/snackbar-1` at `43733289d` and whose recorded commit is `e64461ab5`.
  - It approved all 8 images, V1 to V8, each against its row and `m3-spec/pages/components/snackbar.md`, the only Material 3 page it read. It found no defect.
  - On V8 it called the forced-colours edge a judgement that it couldn't make pixel by pixel. I viewed V8 and V7. V8 draws the container's edge, and S7's spec row holds it in Chromium and Firefox.
  - The owner merged #674 at `450813d54`. Its 8 images are identical to the recorded commit's, and no image changes between `450813d54` and `c522fa789`.
  - The baselines were recorded before the template change of `36ee708fb`, so CI's visual rows on `c522fa789` are what shows whether they still hold.

## The properties

**Every row of S1 to S20 that the amended plan names is present.** Each passes in Chromium locally and in `verify`'s `chromium` and `webkit` jobs. In the `firefox` job, every row passes except S16's RTL short-line row (`reviewer-3`).

**Mutations** ([`checks/mutations.txt`](checks/mutations.txt)). Each of the 26 was run at `c522fa789` in the three engines, so none is read only from the implementer's record. The implementer's 18 failed in Chromium as his record says. Each cell gives the rows that failed and how many.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the container's `--md-sys-color-primary` removed | S3, 8 | S3, 8 | S3, 8 |
| `--md-sys-color-on-surface-variant` removed | S4, 8 | S4, 8 | S4, 8 |
| `--md-sys-color-secondary` removed | S5, 2 | S5, 2 | S5, 2 |
| the text's block padding removed | S2, 2 | S2, 2 | S2, 2 |
| the long action's rule removed | S6, 4 | S6, 4 | S6, 4 |
| the close slot outside the actions' box, so the rule measures the action alone | S6, 2 | S6, 2 | S6, 2 |
| **the forced-colors edge removed** | S7, 1 | S7, 1 | skipped |
| the host a block | S8, 2 | S8, 2 | S8, 2 |
| `popover="auto"` | S9, 1 | S9, 1 | S9, 1 |
| **`show()` focuses the action** | S9, 1 | S9, 1 | S9, 1 |
| the snackbar's Escape removed | S10, 2 | S10, 2 | S10, 2 |
| its `preventDefault()` removed | S10, 2 | S10, 2 | S10, 2 |
| **`close()` on a closed snackbar fires `close`** | S10 and S18, 2 | 2 | 2 |
| the role on the popover, not the internals | S11, 3 | S11, 2 | S11, 2 |
| **the `close` slot before `action`** | S12, 2 | S12, 2 | S12, 2 |
| a `click` listener on `action` that closes | S13, 1 | S13, 1 | S13, 1 |
| **the entry's `@starting-style` removed** | S15, 3 | S15, 3 | S15, 3 |
| `overlay` removed from the exit | S15, 3 | S15, 1 | S15, 1 |
| the `60ch` limit removed | S16, 2 | S16, 3 | S16, 2 |
| **the container's end margin `0`, not `auto`** | S16 RTL, 1 | 1 | 1 |
| `layout="stretch"` drawn as the default | S17, 4 | S17, 4 | S17, 4 |
| the timer's restart at `show()` removed | S18, 2 | S18, 2 | S18, 2 |
| `show()` ends the earlier timer only on an open snackbar | S18, 1 | S18, 1 | S18, 1 |
| the restoring step removed | S19, 4 | S19, 4 | S19, 4 |
| **focus moving inside replaces the kept element** | S19, 1 | S19, 1 | S19, 1 |
| **`show()` closes the snackbar shown before** | S20, 1 | S20, 1 | S20, 1 |

The review's own mutations are in bold. Some counts differ between engines, each for a reason:

- The forced-colors edge is skipped in WebKit, which Playwright doesn't emulate, as the plan's S7 says.
- The role mutation fails one row more in Chromium: its tree row, which runs only there.
- The `overlay` mutation fails the exit row only in Chromium. That row runs only where the engine transitions `overlay`, as the plan says. In Firefox and WebKit, the mutation still fails the reduced-motion row, which reads the computed transitions.
- The `60ch` mutation fails one row more in Firefox: the RTL short line's row, which fails there unmutated too (`reviewer-3`). The end-margin mutation is still caught in Firefox by that row: it reads 1047.37 px from the start edge, not the unmutated 23.99997.

No mutation survived in an engine where its row runs.

**The timer after `close()`** (property 10).

- **The deviation.** At `43733289d`, the property said that the timer stops when the snackbar closes, and `close()` doesn't stop it.
- **The amendment.** As amended at `6a3abf9be`, the property states what a page sees, and the implementation meets it. `show()` clears the earlier timer before it reads `timeout`. A timer that runs on calls `close()` on a closed snackbar, which returns before it fires anything.
- **The rows.** In each engine, the guard's mutation is caught by S18's _"one close on close() at 1000 ms, and none at 4000 ms"_. The amendment's row of `show()` after `close()` catches a `show()` that ends the earlier timer only on an open snackbar.

**The pressed state layers** (S3, S4). The pressed rows compare the press wave's colour and not its opacity. The reason is that `mx-button` and `mx-icon-button` draw a pointer press at the hover opacity. The amendment accepts this, and #675, a finding against the buttons, owes the opacity. The review didn't measure the buttons' opacity.

**The long action with a close button** (property 8 as amended). At `c522fa789`, the action and close slots are one flex item, `.actions`, beside the text, whose flex basis is half the container less its paddings and the action's trailing space. So the two wrap below the text together, the close button after the action. S6's new rows hold it in the three engines. They fail when the close slot is moved out of `.actions`, which is the structure at `43733289d`.

**The status region in each engine** (property 3, S11, S14; [`checks/snackbar-status.txt`](checks/snackbar-status.txt)). The probe reads each engine's own tree: Chromium's through CDP, Firefox's through `nsIAccessible`, and WebKit's through its inspector's `DOM.getAccessibilityPropertiesForNode`. The readings are the same at both commits.

| State | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| closed, never opened | `status`, polite, nothing below | `statusbar` (`xml-roles` `status`), polite, nothing below | `status`, polite, nothing below |
| open | the text and the _Undo_ button below | the text leaf and the _Undo_ button below | the `mx-button`, the text's slot and the _Undo_ button below. The protocol shows no text leaves |
| open, the text changed | _Photo deleted_ below | _Photo deleted_ below | as open. The protocol shows no text |
| open, `hidden` | ignored | no `status` node | ignored |
| closed after opening | nothing below | nothing below | **the slotted `mx-button`, a `group`, below** (`reviewer-2`) |

## Findings

### reviewer-3: S16's RTL short-line row fails in Firefox

- **Tier B, blocks.** The property holds, and the row that the repository relies on to show it fails, so `verify` fails on the head.
- **Current behaviour.** In Firefox, _"mx-snackbar default layout, rtl (S16) > should be 24px from the start and bottom edges, and as wide as its one short line"_ fails. It received `[23.999969482421875, 24, 128.63333129882812]` where it expected `[24, 24, ≈128.6]`.
  - The row compares the start edge's distance, `innerWidth - box.right`, exactly with 24.
  - It compares the width within 1px.
  - In RTL, Firefox lays the container out 24px from the right edge less 1/32768 px.
- **Why it is a problem.** Nothing is accepted or proposed for merging until `verify` passes on its head.
- **Evidence.**
  - CI: `verify` 48529203648, job `firefox` 149092420787.
  - Locally: the file's S16 rows in Firefox at `c522fa789`, three runs, failing each time with the same value. It also fails at `43733289d`, where the `60ch` and end-margin mutations show it in Firefox ([`checks/mutations-43733289d.txt`](checks/mutations-43733289d.txt)).
- **Required property.** S16's rows pass in each engine when the container is 24px from the start and bottom edges as that engine lays it out, and fail when it isn't, as with the end-margin mutation.

### reviewer-1: the documentation shows the placement and shortcut snippets broken

- **Tier B, blocks.** A correct integrator who copies the two snippets gets CSS with an invalid comment and a shortcut that is a single comment line.
- **Current behaviour.** In `snackbar.mdx` at `c522fa789`, as at `43733289d`, line 63 holds the end of `placeSnippet` and all of `shortcutSnippet` on one line. Storybook's MDX compiler gives the page two broken snippets:
  - `placeSnippet`'s second rule is `/_ Moves it above a navigation bar. _/ #archived::part(impl) { inset-block-end: calc(80px + 24px); }`. `/_ … _/` isn't a CSS comment, so the rule's selector is invalid and the page's example of moving the snackbar up does nothing;
  - `shortcutSnippet` is one line that starts with `//`, so the whole Alt+G example is a comment.
- **Why it is a problem.** The plan's documentation list requires both snippets: the page's shortcut to the action, and the placement through `::part(impl)`. Material asks the web for the shortcut, and `RD-152` property 6 leaves it to the page, so the page's example is how a consumer learns it.
- **Evidence.** [`checks/docs-snippets.txt`](checks/docs-snippets.txt) gives the compiled values, and the formatter's diff on a copy whose two snippets are written out on their own lines. `oxfmt -c .oxfmtrc.json` turns that copy into line 63 as it is at the head:
  - `placeSnippet` holds a blank line, and the formatter reads the text after it as Markdown;
  - it turns `/* … */` into the emphasis `/_ … _/`, and joins the lines;
  - `timeoutSnippet`, whose blank line is followed by HTML, keeps its lines.
- **Required property.** The page shows each snippet of the plan's list as valid code, line by line, after `just fmt`.
- **Outside the unit, proposed to the architect.** `handoff.md` makes the repository's formatter the one authority on formatting, and it rewrites MDX text that follows a blank line inside an `export`'s template literal.
  - No check caught it: `verify`'s `static` and `docs` jobs passed on the unit's heads, because the rewritten text is still a valid template literal.
  - Tier B: an instrument that the repository relies on rewrites documentation code.

### reviewer-2: in WebKit's tree, a closed snackbar keeps its slotted `mx-button` below the status node

- **Tier A, plausible.** WebKit's inspector reports it. What VoiceOver reads wasn't read. Routed to the architect.
- **Current behaviour.** After the snackbar has opened and closed, WebKit's inspector reports the slotted `<mx-button slot="action">` below the `status` node. It has the role `group`, it isn't ignored, and nothing is below it.
  - The popover is `display: none`, and `open` is false.
  - It stays after 3 s, without the exit transition, and after a second opening and closing.
  - Before the first opening, nothing is below the node.
  - Chromium and Firefox report nothing below the node after closing.
- **Why it is a problem.** `RD-152` property 3 says that the host _"stays in the accessibility tree while the snackbar is closed, with nothing below it"_, and the plan's S11 asks the feature proof to read Firefox's and WebKit's trees.
- **Evidence.** [`checks/snackbar-status.txt`](checks/snackbar-status.txt) has the WebKit rows. The control ([`checks/webkit-status-control.txt`](checks/webkit-status-control.txt)) has the snackbar's structure without material-x: a host whose internals carry `status`, a fixed box of no size, and a manual popover in its shadow tree.
  - The control leaves nothing below the node after closing, with a native `<button>` as the action and with a custom element that delegates focus as the action.
  - That holds with each of: the container's background; its opacity transition; its shadow and radius; its `display` and `overlay` transitions; and slots with boxes.
  - So the state follows from something of `mx-button`'s, or from WebKit's handling of it. The review didn't isolate which.
- **Required property.** In WebKit, a closed snackbar's status region has nothing below it, after an opening as before it. Otherwise the architect rules how property 3 is read where an engine's tree keeps a slotted element of a closed popover.

## Routed

- **`reviewer-1`'s formatter defect,** outside the unit, as a proposed finding.
- **`reviewer-2`,** for a ruling on property 3 in WebKit.
- **The implementer's two points,** which the architect answered at `6a3abf9be`, registering #675. The review reads them only as far as acceptance, and both stand as amended.
