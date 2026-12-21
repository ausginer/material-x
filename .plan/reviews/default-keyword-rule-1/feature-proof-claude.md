# #886 (Closes #873), the contributing guide's section on enumerated attributes: feature proof

**Files read at `d1476974f`**, the head of `repo/default-keyword-rule-1` and of #886, in slot d. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** `repo:RD-194` on `main`, property 7, which asks for a section of `CONTRIBUTING.md` Part I that states properties 1 to 6 as source conventions, in a documentation unit of its own. Issue #873 is the queue item for that step. [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status) governs the status sentence, and [`technical-english.md`](../../../.agents/docs/technical-english.md) the wording.

**Verdict: not accepted at `d1476974f`.** One finding, reviewer-1, which the branch repairs. reviewer-2 is a nit and doesn't hold the acceptance.

- The section's six rules state properties 1 to 6 faithfully, and add no requirement that the decision doesn't hold.
- The change record's new row states property 2 as an unconditional rule, and the rule is false for the case that the decision names: a value with a second source (reviewer-1).
- RD-194's status sentence is correct under `documentation.md` §6.
- `verify` passed on this head.

## Scope

- **Read:** the unit's two commits, `5890ad549..d1476974f`, which change `CONTRIBUTING.md` (a section _Enumerated attributes_ in Part I and one row of the change record) and `.plan/decisions/RD-194.md` (its status sentence). Also RD-194 on `origin/main`, #873's text, the pull request's description, `CONTRIBUTING.md`'s Part I and change record at this head, and the source that the section's examples name.
- **Compared** each rule of the section with the property that it states, sentence by sentence (table below).
- **Checked the examples at this head:** `ButtonCore.ts` lines 40 to 42 type `ButtonColor` with `filled` and `tonal`, `ButtonSize` with `small` and `ButtonShape` with `round`. `button.ts` line 45 ends `mx-button`'s `color` line with _Without the attribute, `filled`_. `text-field.ts` lines 34 and 37 are the `@attr` lines of `type` and `inputmode`.
- **Markdown checks:** `aube exec oxfmt --check CONTRIBUTING.md .plan/decisions/RD-194.md` passes. `git diff --check origin/main...d1476974f` prints nothing. The unit adds no link or anchor. No linter is configured for Markdown, so lint doesn't apply.
- **From CI:** `verify` run [50619023941](https://github.com/ausginer/material-x/actions/runs/50619023941) on `d1476974f`, event `pull_request`: `scope`, `records` and `verify` passed, and the engine, `static`, `docs` and `measurements` jobs were skipped by scope.
- **Engines and mutations:** none owed. The unit changes no source, test or row, so no engine runs and no mutation applies.
- **Baselines:** no proposal is owed. The pull request has no `record-baselines` label and the unit changes nothing that a visual row draws. Nothing was inspected.
- **Not covered:** whether the components other than the button family follow the rule today. That is #872's work, and the section states a convention, not the current state.

## What had to hold

| RD-194 | The section's rule | Reading |
| --- | --- | --- |
| Definitions | Opening paragraph | **Faithful.** _A material-x component_ stands for the decision's definition of _a component_. The paragraph ends with its `Record:` line, as _Component listeners_ opens with its own. |
| 1 | First | **Faithful.** Its last sentence, _So a page can write every state…_, is a consequence that the decision's title and its second _Why_ bullet state, with two of the three HTML examples and the same binding. It adds no requirement. |
| 2 | Second | **Faithful.** The citation of `RD-126` property 5 is left out. The record line names RD-194, which carries it. |
| 3 | Third | **Faithful.** The decision's one sentence is two, and the example of `mx-button`'s `color` line is new. The example is true at this head. |
| 4 | Fourth | **Faithful.** _Part II §1.1 and §1.2_ names the decision's `CONTRIBUTING.md` Part II §1.1 and §1.2 within the same document. |
| 5 | Fifth | **Faithful.** The reference to #802, a pull request, is left out. The rule doesn't depend on it. |
| 6 | Sixth | **Faithful in substance.** _Properties 1 to 3_ is _the three rules above about keywords, the default and the documentation_. See reviewer-2. |
| 7 | The section and the unit | **Holds.** The section is in Part I, and the unit changes `CONTRIBUTING.md` and RD-194's status sentence only. |
| Status sentence | RD-194's first paragraph | **Holds.** _**Implemented** by #886 for property 7_ follows the earlier sentences, which stay as written, and names the part. Its commit, at 11:26:14Z, comes after the pull request opened, at 11:26:00Z, and changes only a record, with `[noci]`. |

**Read, no finding:**

- The section uses _behaviour_ and _colour_, as the decision does. The guide already uses both British and American spellings, such as _behaviour_ in Part II §0 and _behavior_ in _Component listeners_, so the section adds no new inconsistency.
- The row's date, its _Section_ cell `Part I, Enumerated attributes` and its closing sentence and `Record:` line follow the rows of 2026-12-08 and 2026-12-15.

## Findings

### reviewer-1 — tier C — the change record's row states the default keyword's rule without its condition

- **Finding:** the new row says that each state has a keyword, the default included, _and that keyword selects the same state as the attribute's absence_. The row makes no exception.
- **Current contract:** RD-194 property 2, and the section's second rule, say that the default's keyword selects the default state, and that the keyword selects the same state as the attribute's absence only when the value has no other source. Where the value has a second source, such as a button's `color` in a button group, the attribute's absence lets the group's value apply, and the keyword doesn't.
- **Why it is a problem:** for a value that has a second source, the row's rule is false. That case is the reason the decision exists: #802 found that a page couldn't give one button in a group the default look. A reader who reads the row, which states what the section added, learns the opposite of property 2 for that case. The section governs, so no source changes because of it, which is why the tier is C. But the unit's purpose is to state the decision faithfully, and the row is part of the unit.
- **Evidence:** `CONTRIBUTING.md` at `d1476974f`, the last row of the change record, against line 150 (the section's second rule) and RD-194 property 2. By property 2, which #868 implements for the button family, a button without `color` in `mx-button-group color="tonal"` takes the group's tonal colour, and a button with `color="filled"` there is filled. So the keyword and the absence select different states.
- **Required property:** the row states nothing about the default's keyword that the section's second rule and property 2 contradict.

### reviewer-2 — tier C, nit — _the three rules above_ follows five rules

- **Finding:** the sixth rule says _the three rules above about keywords, the default and the documentation don't apply to it_. The list has five rules above it, and none of them is numbered.
- **Why it is a problem:** a reader who counts can take _the three rules above_ as the three rules just before it: the documentation rule, the rule on values that aren't keywords, and the rule on custom states. The qualifier names the right three, but the fourth rule is also about keywords and about a default, the invalid value default. [`technical-english.md`](../../../.agents/docs/technical-english.md#use-direct-english) asks for an explicit reference where more than one object could fit. RD-194 property 6 says _properties 1 to 3_, which isn't ambiguous.
- **Evidence:** `CONTRIBUTING.md` line 154 at `d1476974f`.
- **Required property:** the sixth rule names the rules it exempts so that only the first three can be meant.

## Next

The implementer repairs reviewer-1 on the branch, and reviewer-2 at their choice. A recheck reads the row, and the sixth rule if it changes. The owner merges #886 after the recheck accepts it.
