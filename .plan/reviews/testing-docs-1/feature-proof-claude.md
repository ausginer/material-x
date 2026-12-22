# The testing documents on tproc's selection and the axe-core checks (#929): review

**Files were read at:** `476dfa6b4` (`repo/testing-docs-1`, slot `i`, clean). **Diff reviewed:** `a016182f9...476dfa6b4`, three commits, in `.agents/docs/test-architecture.md` and the skills `test-component` and `test-visual-contract`. Written by the reviewer on 2026-12-22.

**Governing records:** the coordinator's task, and #198, #356 and #280, which the pull request closes. [`repo:RD-28`](../../decisions/RD-28.md) property 9, `repo:RF-110`, [`repo:RD-57`](../../decisions/RD-57.md) properties 1 to 3, and the [axe-core plan](../../axe-checks-1/axe-checks-plan.md), _Documentation_. [Technical English](../../../.agents/docs/technical-english.md).

**Lens:** the task asks that each statement that the change adds, or keeps in a changed paragraph, is true at this head, that nothing still needed was removed, and that the text follows technical English. The change is Markdown only, so no row or mutation applies, and no browser suite was run.

**Verdict: what the change says for #198, #356 and #280 is correct. The text isn't accepted as it stands, because of three tier C findings.** `reviewer-1` and `reviewer-2` are older statements that the changed lines keep and that aren't true. `reviewer-3` is an instruction that this pull request adds and that a new finding can't follow. Each repair is a small change of text. `verify` run [50993270970](https://github.com/ausginer/material-x/actions/runs/50993270970) on `476dfa6b4` was still running at the last reading. The push of this review starts a run on the new head, which cancels it, so `verify` is pending.

## Readings

1. **Token selection, `test-architecture.md`: true.**
   - `RENDERED_CONTEXT` (`packages/tproc/src/store/Store.ts`) names a tag for each of the 10 groups of `tokens/context.json`. `platform`, `audience` and `motion.scheme` differ from upstream's `defaultTag`, and the other seven equal it, `font: static` included.
   - `Store.select` takes the entry whose every tag the context has, returns nothing when none matches, and takes the first value of a token with no tree. `Store.node.test.ts` has a row for each.
   - `checkSelections` in `scripts/convert.ts` refuses a token with a tree and a number of matching entries other than one, in the legacy mode too.
   - A probe over the committed store: each of the 6451 tokens with a tree has exactly one entry for the rendered context. The 19 tokens with no tree have one value each, so no order decides there either.
2. **The two other sources: true.** `resolve.ts` takes `md.sys.color` from `theme.schemes.light`. `default/motion-effects.ts` is the only module of the packages' sources that gives `select` another context, and the split button takes `motionEffects['standard.fast-spatial']`.
3. **tproc's node tests: true.** `selection.node.test.ts` compares the base and emphasized type styles, and the system colors' references, with the fixtures of what material-web publishes.
4. **axe-core, both documents: true of `tests/axe.browser.test.ts`,** except `reviewer-3`. Read: Chromium only, the row for each tag that a runtime entry defines, the run on the row's fixture alone, `color-contrast` off, the two-way comparison by rule and target, `incomplete` not asserted, and the limits about `ElementInternals` and `mx-icon`. They agree with `RD-57` properties 1 to 3 and cover what the plan's _Documentation_ asks for.
5. **The skills' repairs: true.** The directory is `tests`. The names `store.select()`, `store.isTokenDeprecated()` and `store.tagGroups` exist, and `store/index.ts` loads the store in a top-level `await`. No `db.getValue` or tag profile is left in the agents' documents.
6. **The removals: nothing still needed is lost.** `packages/material-x/src` has no test file, and no test project includes `src`. The old sentence that limited contracts to one tag profile is replaced by the sentence on the rendered context.
7. **Format and links.** `oxfmt --check` passes on the three files, and `git diff --check` is clean. The new link's file and its heading, _Oracle hierarchy_, exist.

## Findings

### `reviewer-1` — the roadmap still lists finished work as remaining (tier C)

- **Finding.** _Implementation roadmap_ introduces its list with _"Remaining sequence"_. Its new item 4 is _"Apply the shared convention to checkbox and radio, then migrate other components by family"_, and its new item 2 is _"Pilot findings from `button/spec-consistency.md` into executable tproc-backed assertions"_.
- **Current behavior.**
  - Checkbox and radio each have a behavior, a spec and a visual test file, and `tests/core/elements/checkbox-radio.spec.browser.test.ts` holds their shared contract. The other component directories under `packages/material-x/tests` have spec files too, except `icon` and `shape`.
  - `button/spec-consistency.md` found one deviation, the disabled elevated button's shadow. `button.color.spec.browser.test.ts` asserts it, in _"should flatten to the level-0 shadow when disabled"_.
- **Why it is a problem.** A contributor who reads the list plans work that is done. The pull request removes the old item 1 for this reason and renumbers these two. Both are older than this change.
- **Required property.** Each item under _"Remaining sequence"_ is work that remains at the head.

### `reviewer-2` — _"tproc is Node-only"_ isn't true of its motion table (tier C)

- **Finding.** The changed paragraph of `test-visual-contract`, _The bridge_, says _"tproc is Node-only (its token store loads in a top-level `await`). Browser tests reach it through a Vitest Browser command, **not** by importing the store."_
- **Current behavior.** `@ydinjs/tproc/default/motion-effects.js` is built with its values as literals and reads no store. 15 browser test files of material-x import it directly, 8 of them spec files, such as `tests/menu/menu.spec.browser.test.ts` and `tests/switch/switch.spec.browser.test.ts`. The same skill names that module as the oracle for a motion value.
- **Why it is a problem.** The reason in the parentheses applies to the store and to what reads it, and the sentence says it of the whole package. An author can conclude that a motion value also needs a command, or that the existing imports break the rule. The words _"tproc is Node-only"_ are older than this change, which rewrote the reason after them.
- **Required property.** The paragraph limits _Node-only_ to what loads the store, and doesn't contradict the direct import of the motion table.

### `reviewer-3` — the owner of a new known violation is called a record entry, and a new finding isn't one (tier C)

- **Finding.** `test-component` tells an author to give `owner` as _"the address of the record entry that owns it"_. `test-architecture.md` says _"the record entry that owns it"_.
- **Contract.** [`findings.md`](../../../.agents/docs/findings.md): every new finding is an issue with the address `#N`, and the registers' findings are frozen, with no entry added. That is later than `RD-57` property 3, which says _"the entry that owns it"_.
- **Why it is a problem.** The usual reason to add a line is a new defect, whose owner is an issue. The instruction names only the form that such a defect can't have. An author may look for a register entry to add, or cite an unrelated decision.
- **Evidence.** The five rows with violations name `repo:RD-58`, `repo:RD-72`, `repo:RD-151`, `repo:RD-154` and `repo:RF-94`, so the text is true of today's list. The test file's header and its `owner` comment use the same words. They are outside this diff.
- **Required property.** The instruction covers an owner that is a finding on GitHub as well as one that is a record entry.

## Not findings

- _"reads the springs of both motion schemes so"_ in `test-architecture.md` uses _so_ for _in this way_, which a reader with English as a second language can misread. It is a preference.
- Comments in `packages/material-x/tests/support/visual-contracts.node.ts` and its test still speak of tproc's _DB_. They are outside this change.

## Scope

**Covered.** Each changed line and the rest of its paragraph, against the source, the tests and the records above. The other agents' documents, only for what is left of the old selection rule and the old names.

**Not covered.** The unchanged paragraphs of the three files. The behavior of axe-core and of the browsers was read from the test file's header and the plan, and not run. `verify`'s result is pending.
