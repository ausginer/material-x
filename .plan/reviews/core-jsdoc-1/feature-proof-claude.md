# Feature proof: the JSDoc of `@ydinjs/core` says what each thing is for, and two sentences can mislead a caller

- **Reviewed:** `40d34272b`, on `core/jsdoc-1`, pull request #1362, against its merge base `123f97c75`.
- **Contract:** [`repo:RD-260`](../../decisions/RD-260.md) properties 1 to 6 and 9, and [`documentation.md` §5](../../../.agents/docs/documentation.md#5-source-comments). The implementer's record is [`core-jsdoc.md`](../../core-jsdoc-1/core-jsdoc.md).
- **Verdict:** no condition that a caller has to meet is lost, and the built code is the same. Two sentences can mislead a caller, `reviewer-1` and `reviewer-2`, both tier B. The other five findings are tier C. `verify` passes on this head.

## What was read

| Property | Reading |
| --- | --- |
| 1, the order | Met. Each of the rewritten JSDoc says first what the thing is for and when one needs it, then has its example, then the conditions. |
| 2, the place | Not met in `reviewer-1` to `reviewer-5`. No condition is lost: the section below has the comparison. |
| 3, who owes an example | Met. `useClickActivation`, `useImplicitSubmission` and `useValidatable` have none, and each is one call with the arguments of its signature. |
| 4, a new fact goes to its place | Met. |
| 5, the form | Met. `static`, which has the rule `ydin/jsdoc-form` and the check of the examples, passes on this head. |
| 6, which JSDoc | Met. |
| 9, the task for core | Met, except three files, which #1363 has. The status of `repo:RD-260` names the exception. |

- **Only comments change in core.** Each of the 14 sources is the same text without its JSDoc, and compiles to the same JavaScript without comments.
- **The examples do what the text says.** Each line of each example is in the implementer's probe, except the imports, by a script. Its 12 rows pass in Firefox, WebKit and Chromium, one engine at a time ([readings](checks/readings.txt)).
- **The other tests of these sources didn't run locally,** because no code changed.
- **Mutations:** none for core, because no code changed. For the site, the expression without its new part counts `comment-party` in the fixture, so the row of HM2 catches it. This is a run of the expression on the fixture's file, in Node, and not of the whole row. The expression doesn't depend on an engine.
- **Baselines:** the unit changes nothing that is drawn, so there is no proposal to inspect.
- **Not covered:** the JSDoc that the record leaves as it was, and the hover reading, which is the implementer's.

## The old text's facts

The [list](checks/old-facts.txt) was made from the old text of the 14 files before the new text or the record's table was opened. Each of its entries is in the new text, or in a JSDoc that didn't change, or is one of those that the record lets go. The facts that went, C8, C14, C25, C33, C41, C47, C59, C72, C83, C88 and C110, change nothing that a caller does. One fact kept its words and lost its limit when it moved: `reviewer-1`.

The new conditions are true: `compose`'s by [the plugin's document](../../../.agents/docs/trait-flattener-plugin.md), and those of `useFormActivation`, `ControlledElement`, `useDisableableLinkable` and `ActiveDescendant` by the code.

## The site's expression

**It leaves out no real import today.** Over the 453 built files of the other packages, the old expression finds 1315 imports and the new one 1308. The seven that it leaves out are the seven `import('…')` in the fences of core's examples.

**It can leave one out later.** A line that starts with a block comment and then has code, such as `/* lazy */ const a = import('x')`, is taken for a comment, and so is a line of code that starts with `*`, such as a generator method's. Home would then show too low a number when nothing else imports that package. HM2's row of the real builds reads the imports with a parser, so it would fail then. No built file has such a line, so this isn't a finding. The record names one limit, a comment after code, which counts too much. This one counts too little, and the record doesn't name it.

## The rows that failed under load

`site-chromium` of [run 53086755186](https://github.com/ausginer/material-x/actions/runs/53086755186), on `40d34272b`, passes: 30 files and 1359 rows. The 12 rows of FN3, the one of RM11, and the 27 and the 2 rows of the two blocks of PL-7 all pass, and so do the 5 of HM2. So the four failures were the machine's load.

## The `comments` agent

It read the 14 sources of core, `dependencies.ts` and the fixture's `element.mjs` at the head, and for its claims `useAttributes.ts` and parts of the plugin's `annotation.ts`. The [readings](checks/readings.txt) have the lines of its growth report. It returned five findings. Four are confirmed in the code and are in `reviewer-1`, `reviewer-2` and `reviewer-5`.

**One isn't taken:** that `nested` lists four changes after which `onChange` runs, and the caller does the same in each. The list is what the function follows, so a caller reads from it which other changes he has to follow himself, as `RovingTabStopUpdate` asks of him.

## Findings

### `reviewer-1` (tier B): `RovingTabStopUpdate` promises a `tabindex` back that `applyTabStop` doesn't give

- **Finding:** _"An element that is no longer an item then gets back the `tabindex` attribute that it had before the hook first wrote on it, or none"_ (`useRovingTabindex.ts`, lines 80 and 81) has no limit. The old text in `useRovingTabindex` said this of the default, and said after it that the hook writes no `tabindex` with `options.applyTabStop`.
- **Current behavior:** by default, the element that leaves gets its `tabindex="5"` back. With `applyTabStop`, it keeps the `0` that the function applied ([readings](checks/readings.txt)).
- **Why it is a problem:** an editor shows this JSDoc alone. A component with `applyTabStop` that trusts it doesn't undo what it applied, and the element that left stays a second stop of the Tab key. The JSDoc of `applyTabStop` says the right thing.
- **Required property:** the sentence, read alone, is true of both ways to apply the tab stop.

### `reviewer-2` (tier B): `AttributeClaimer` says that it leaves a removed attribute alone, and the next `set` writes it again

- **Finding:** the class says that an own value stays until _"anyone else writes or removes that attribute. After that, the instance leaves the attribute as it is"_ (`AttributeClaimer.ts`, lines 23 to 25). The next sentence of the old text limited this: after a removal, a later `set` writes the attribute again. That sentence is now only at `set`, line 63.
- **Current behavior:** the owner removes `role`, and the next `set({ role: 'button' })` writes it again ([readings](checks/readings.txt)).
- **Why it is a problem:** the class's text and `set`'s contradict each other. A caller who reads the class takes the owner's removal as final and calls `set` again, which undoes it. The fact isn't lost, because `set` has it.
- **Required property:** the class's text is true after a removal too.

### `reviewer-3` (tier C): three JSDoc have a condition on one parameter in the list, and not in its `@param`

- **Finding:** §5.4 says: _"A condition on one parameter is in its `@param`."_ These are in the list, and the `@param` doesn't have them:
  - `useFormActivation`, line 49: leave the `command` and `commandForElement` of `target` alone.
  - `useDisableableLinkable`, lines 70 to 75: write no `href`, `tabindex` or `role` on the anchor, which is `target`, while it is disabled, and leave its `aria-disabled` alone.
  - `useCSSProps`, line 85: the variables, which are `props`, don't depend on the host's state.
- **Why it is a problem:** an editor shows a `@param` while the caller writes that argument. In the trial, `startTogether` had the same fault, and point 4 of [the owner's list](../../jsdoc-rule-1/jsdoc-rule-plan.md#the-owners-list) had it repaired.

### `reviewer-4` (tier C): `useDisableableLinkable` doesn't say what happens when `useLinkable` isn't called first

- **Finding:** _"It calls {@link useLinkable} first"_ (`linkable.ts`, line 67) gives no consequence. §5.4 asks for it unless it is plain. The old text had none either.
- **Current behavior:** in the other order, a host that is disabled and then gets an `href` gives it to the anchor, which can take focus again while it is announced as disabled ([readings](checks/readings.txt)).
- **Why it is a problem:** nothing fails when the order is wrong, so a caller can't see why it matters.

### `reviewer-5` (tier C): three sentences give a case and nothing for the reader to do

Property 2 keeps an edge case only when the reader can act on it. In each of these, the sentence before it already has the rule:

- `AttributeClaimer.ts`, line 25: someone else's write counts _"also in the same task, and also when the element itself makes it in reaction to the instance's write"_. The caller does the same in both.
- `useARIA.ts`, line 76: _"Each connect also copies the host's `aria-*` attributes again."_ The next item already sends the caller to `setOwnARIA`.
- `useImplicitSubmission.ts`, line 32: _"Enter with Shift submits, and Enter with Control submits in Firefox alone, as in a native text field."_ The component does nothing for either.

### `reviewer-6` (tier C): two sentences of the roving tab stop are hard to read

- **Finding:** `RovingTabStopUpdate` starts with _"Has {@link useRovingTabindex} choose the tab stop again"_, and `@returns` of `useRovingTabindex` says _"The function that has the tab stop chosen again"_ (`useRovingTabindex.ts`, lines 72 and 389).
- **Why it is a problem:** the second reads first as a function that _has the tab stop_. Both are the first thing that an editor shows for the function that every caller has to call. [Technical English](../../../.agents/docs/technical-english.md) asks for active verbs.

### `reviewer-7` (tier C): the pull request says that only comments change

- **Finding:** the description of #1362 says _"Only comments change"_. Since `40d34272b`, the unit also changes an expression in `packages/site/src/home/dependencies.ts` and a fixture of the site's tests. The record says it right.
- **Why it is a problem:** the description tells a reader of the merged change that no program changed.
