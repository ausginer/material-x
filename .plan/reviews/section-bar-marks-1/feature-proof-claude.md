# The section bar's style elements found by their ids (#1263): feature proof

**Files read at `9b0240ec2`,** the head of `repo/section-bar-marks-1` and of #1273, in slot o. Written by the reviewer on 2026-12-30, on the coordinator's task. **Change reviewed:** `413bec902..9b0240ec2`, whose last commit that changes more than records is `7e615fc1b`.

**Governing records:** #1263 revision 1, [`repo:RD-190`](../../decisions/RD-190.md) properties 1 to 4 and [`repo:RD-202`](../../decisions/RD-202.md) property 2, read at `9b0240ec2`, and the [plan](../../section-bar-marks-1/section-bar-marks-plan.md).

**Verdict: accepted at `9b0240ec2`, with no findings.** Both required properties of #1263 hold in Chromium, Firefox and WebKit. The change has no part in the author's failures in Firefox and WebKit.

## The required properties

| Property of #1263 | State | Evidence, in the three engines |
| --- | --- | --- |
| 1. Elements that something else adds change nothing of what the script does | holds | The three new rows pass. A probe with other added elements has 85 loads in each engine, none wrong |
| 1, its witnesses | hold | Each of the three rows fails when the script finds the hold's style by its position, and when it finds only the section's style so |
| 2. The rows of `RD-190`, `RD-200`, `RD-201` and `RD-202` pass unchanged | holds | None of them is edited: the helper `openWithScripts` has a new optional argument. They pass, except one row of #1075 once in Firefox, which the next section explains |

**The probe goes further than the rows.** It adds a span beside each element of the body, a script beside each style and script, a style with a rule of its own beside each style, script, tab and section, and it runs Dark Reader's own code. It reads each on Buttons, on a whole load and on one that stops inside the script's text among other places, and on App bars on a whole load. In no frame are the tabs drawn before the script has run, two sections shown, or `aria-current` on another tab than the shown section's ([readings](checks/readings.txt), [probe](probes/neighbors.ts.txt)).

**An address that names one of the new ids,** `#tabs-hold` or `#shown-section`, shows the first section, as the plan says, also when the page arrives in parts.

## The failures in Firefox and WebKit

**The change has no part in them.**

- **From the source:** on a page that nothing else changes, the two lookups by id give the same two elements as the lookups by position did. Each of the 32 built pages has each id once, on the elements in the old order. The rest of the script is unchanged.
- **The rows of #1075 pass once the machine's speed doesn't decide.** Their server pauses for 200 ms whether or not the browser has drawn. With each pause ending only after the page has drawn, the twelve rows pass twice in Firefox and twice in WebKit, on the repaired page and on the old one.
- **Those rows still see a real defect.** With the script's observer disabled, the three rows of `#accessibility-title` fail in both engines with `expected false to be true`, the message of the author's failures. On the repaired page they pass beside it, at a load of 55 to 70.
- **The two timeouts in WebKit** don't come back: both rows pass here in the run of the whole file, in 24 s and 70 s. They open every component page in turn.

## What was run

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `components.node.test.ts` and `rows/snapshot.node.test.ts`, whole, here | 330 passed, 2 failed | 327 passed, 2 skipped, 3 failed | 328 passed, 2 skipped, 2 failed |

- **Two of the failures in each engine are this review's own.** Its configuration reads the existing build and doesn't make the builds that must fail, and the rows at lines 2823 and 2954 read their output. In Firefox and WebKit, these two rows have no pass from this review.
- **The third in Firefox** is a row of #1075: `#tokens` in parts with the script served.
- **From CI:** [run 52621951055](https://github.com/ausginer/material-x/actions/runs/52621951055) on `6299f5e49` has the three affected files whole in Chromium on a fresh build, `tests/snapshot.node.test.ts` among them: 366 passed. The commit after it changes only records. No run of `verify` on this branch has Firefox or WebKit.
- **Mutations repeated in the three engines:** the hold's style by its position, and the section's style by its position. **Both together** were repeated in Chromium, and are read from the author's record in Firefox and WebKit.

## Read beside it, not findings

- **Pagefind now lists the two ids among a component page's anchors,** with an empty text, as it already lists the sections' ids. Its results inside a page come only from headings, or from anchors with a title, so no search result changes. On Buttons, the styles' text isn't in the index.
- **Home's rule `.recolor:not(:has(+ script + *))`,** which the plan reports, is outside #1263. The architect proposes it on its own.

## Not covered

- The Dark Reader extension as a browser installs it, and any other extension.
- The merge with #1270, by the task.
- A build of the site by this review: it read slot o's build of `7e615fc1b`'s sources.
- Format, lint and types, read from CI's `static` job on `6299f5e49`.
- The `baselines` pass doesn't apply, because no visual row changes.
