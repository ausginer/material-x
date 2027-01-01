# The `comments` agent on planted faults, a clean change and a merged unit, 2026-12-30

Run by the implementer of unit 1. **The definition itself didn't run.** The session's permission check refused a separate process with `--agent comments`, whose definition sets `bypassPermissions`. So each run is a general-purpose subagent on the definition's model and effort, with the definition's text as its prompt, the place of the repository, the base and the head. Not shown: that Claude Code loads the definition, and that its front matter takes effect.

**Two wordings were read.** Wording 1 is the first commit of [`comments.md`](../../../.claude/agents/comments.md) on this branch. Wording 2 is the committed one, which asks questions 3 and 4 of each added sentence by itself. It was written after wording 1 missed a fault.

The planted faults and the clean change are in [agent-witness-changes.txt](agent-witness-changes.txt), and each reply is in `agent-replies/`. The merged unit is `57a768c18` against its parent: 14 code files, 319 lines added and 14 removed.

| Run | Wording | Model | False claim | Lost condition | Variants with no action | Time | Tokens | Tool calls |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| faults-1 | 1 | Sonnet | found | found | **missed** | 32 s | 48,409 | 10 |
| faults-2 | 2 | Sonnet | found | found | **missed** | 48 s | 46,451 | 12 |
| faults-3 | 2 | Sonnet | found | found | **missed** | 34 s | 44,782 | 8 |
| faults-4 | 2 | Sonnet | found | found | found | 50 s | 47,975 | 14 |
| faults-2-opus | 2 | Opus | found | found | found | 40 s | 44,376 | 10 |

| Run     | Wording | Model  | Findings | Right | Time | Tokens  | Tool calls |
| ------- | ------- | ------ | -------- | ----- | ---- | ------- | ---------- |
| clean-1 | 1       | Sonnet | 0        | —     | 17 s | 42,431  | 12         |
| clean-2 | 2       | Sonnet | 0        | —     | 22 s | 43,432  | 7          |
| unit-1  | 1       | Sonnet | 2        | 2     | 95 s | 119,287 | 49         |
| unit-2  | 2       | Sonnet | 3        | 3     | 79 s | 92,920  | 31         |

## The findings on the merged unit, checked in the code at `57a768c18`

- **`useUnreportedClose.ts`, lines 4 to 6 (both runs): right.** The JSDoc names one case in which `onClose` doesn't run. `disconnected()` also drops the observer when a dialog has already closed the popover, and the tooltips' `@event close` names that case.
- **`search-view.browser.test.ts`, line 175 (both runs): right.** The comment says that a second `close` would come in the two frames that follow. The comment 12 lines above it says that a `close` can come after any number of frames.
- **`useUnreportedClose.ts`, lines 8 to 10 (unit-2): right.** The paragraph says how the observer works, which a caller can't act on. §5.4 lets that into a JSDoc only as far as it explains when one needs the thing.

## What the runs show

- **The first witness fails on Sonnet.** With wording 2, one run of three finds the list of variants. The trial of the models found it in both of its Sonnet runs, on small extracts and with another prompt.
- **The second and the third pass:** nothing on the clean change, and no false finding on the merged unit.
- **On the merged unit the agent didn't read every file whole,** and says so in both replies.

**Limits:** the wording-2 rate is three runs of one change, and Opus has one run. The findings' correctness is the implementer's judgement. Nobody read the unit for faults that the agent missed, except that unit-2 names the `Menu` sentences on WebKit as its closest call and doesn't report them.
