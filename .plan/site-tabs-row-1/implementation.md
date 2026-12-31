# The rows of the section bar's script (#1068)

The implementer's note on #1068 revision 0, read on 2026-12-24 in the development container, one engine at a time. The change is in `packages/site/tests/rows/components.node.test.ts` alone.

## What changed

- **The recorder's `stage` is `after` once the section bar's script has run,** which it reads from `history.state`, as the issue recommends. It read the first section before.
- **The rows require a frame with only a part of the script's text in the page.** The issue doesn't name this case. `history.state` alone doesn't meet property 3 in Firefox, which can draw a frame between the end of the script's text and its run. With no cut inside the text, that frame had all 2905 characters and `history.state` was `null`, in 20 of 24 loads. A row that accepts it passes on a page that never stalled. The recorder on `main` accepts it too. In Chromium, one row of six passed in the same way in one run without the cut, and its frame wasn't read. The row in print uses the same reading.

## Witnesses

The six rows of the loop, and the row in print, in Chromium, Firefox and WebKit. Each mutation was in a copy of the test file or of `tests/support/serve.ts`, and none is committed.

| The rows | The mutation | The six rows | The row in print |
| --- | --- | --- | --- |
| Repaired | None | Pass | Passes |
| Repaired | One more cut right after the script's end tag, with the pause of 1 s | Pass | Passes |
| Repaired | The rule that holds the tabs taken out of the page | Fail | Passes |
| Repaired | That rule replaced by the one before `repo:RD-202`, `.section-bar:not(:has(+ style + script))` | Fail | Passes |
| Repaired | The cut inside the script's text removed, three rounds | Fail, 18 of 18 | Fails |
| Before the repair | One more cut right after the script's end tag | Fail | Passes |

The last line was read in Chromium and Firefox. For WebKit, [the readings](checks/readings.txt) have it from the architect's copy of the row.
