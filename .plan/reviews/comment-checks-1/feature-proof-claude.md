# Feature proof of the growth report and the `comments` agent (#1298 unit 1, #1308)

**Verdict at `7d77a03b7`: the unit does what its plan's witnesses ask for, and the agent's witness 4 passes.** One finding is to settle before the merge: `reviewer-1` (tier B), the report leaves out two kinds of change that `RD-286` property 1 names. It needs a repair, or the architect narrows the property. `reviewer-2` and `reviewer-3` are tier C. `verify`'s `chromium` job was still running when this was written, and nothing is accepted before it passes.

**Read at** `7d77a03b7`, against the merge base `450461449`. **Contract:** [`repo:RD-286`](../../decisions/RD-286.md) as amended, properties 1, 2, 6 and 7, and the [plan](../../comment-checks-1/comment-checks-plan.md)'s unit 1. Its readings were tested as claims.

**Scope.** The whole diff, the 16 rows, 16 mutations, the command on five merged units, and 12 cases in fixture repositories. **Not covered:** unit 2 (properties 3 to 5), the agent's effort, which a launch doesn't show, the agent on a large unit, the implementer's and the architect's runs on Sonnet beyond their tables, and Windows beyond CI's job. The unit draws nothing, so it has no baselines proposal.

## Witness 4: Claude Code loads the definition

| Question | Reading |
| --- | --- |
| Is the agent offered? | Yes. This session started in the branch's worktree, and its list of agents has `comments` with the definition's description, and all tools except `Edit`, `Write`, `NotebookEdit` and `Agent`. |
| Did the launch work? | Yes, with `subagent_type: "comments"`, no `name`, no `model`, and only the base and the head as the prompt. |
| Which model? | `claude-opus-5-6`, in the launch's result and in the agent's transcript. The definition says `opus`. |
| Has the reply the growth report's lines? | Yes: `No JSDoc of an exported declaration or its member changed.` That is right, because the unit changes no source of `packages/`. |
| Did it follow the definition? | Yes. It read the two sections and not the whole files, ran the command, read the diff with the exclusions, and returned the parts that the definition names. It changed nothing in the tree. |
| The effort | Not read. |

It took 31 seconds and 44,414 tokens. **It read** `.scripts/checks/jsdoc-growth.ts`, `.scripts/checks/jsdoc-growth.node.test.ts` and `Justfile`, which are all the code files of the diff. It has one finding, confirmed below as `reviewer-2`. The unit rewrites and removes no comment, so no condition could be lost. The [reply](checks/comments-agent-reply.txt) is saved.

The pull request's description still says _"Not shown: that Claude Code loads the new definition"_. This reading shows it.

## Findings

#### reviewer-1 (B): the report leaves out two kinds of change that property 1 names

- **Current behavior.** The command reports nothing, and prints _"No JSDoc of an exported declaration or its member changed."_, in these cases ([reading](checks/edges.txt)):
  - **A declaration that only `export default name` exports.** Its JSDoc went from 10 words to 20 on the branch. `export { name }` is read, and `export default class` too.
  - **A JSDoc that the branch removes from a declaration that stays,** 30 words to none, and one that it adds to a declaration that had none.
- **Requirement.** Property 1: _"It reads the exported declarations and their members in the changed sources of `packages/`. For each one whose JSDoc differs from the merge base, it gives the words before and after"_. The plan leaves out only an unchanged JSDoc and a new declaration.
- **Why it is a problem.** `handoff.md` and the agent's definition both take this output as the list of the changed JSDocs, and the printed sentence is false in these cases. The implementer then doesn't read that JSDoc again as a whole.
- **How much it reaches.** Ten JSDocs in `packages/*/src` are on such a default export, among them `theme` and `motionEffects` of tproc and six rules of the oxlint plugin. None of them changed in the last 400 commits of `main` that touch `packages/`. The agent reads the diff too, so its review doesn't depend on the output alone. The report never fails a unit, so no gate is wrong.
- **Required property.** Each change that property 1 names is reported, or the property and the printed sentence say what is left out.

#### reviewer-2 (C): the JSDoc of `readChangedPaths` leaves out that the paths are the changed ones

Found by the `comments` agent, and confirmed in the code.

- **Current text,** `.scripts/checks/jsdoc-growth.ts` line 170: _"Each path that `to` has and `from` has too, with its path in `from`."_
- **Evidence.** The function runs `git diff --diff-filter=MR`, so a path that both commits have unchanged isn't in the map. `readJSDocGrowth` depends on that, in `changedBelow.get(oldPath) ?? oldPath`.
- **Why it is a problem.** By the text, that fallback is never needed, and a maintainer can remove it. The report then has no path for each file that no lower branch changed, which is every file of a branch that isn't in a stack. Only the function's name says "changed".
- **Required property.** The sentence is true of the map that the function returns.

#### reviewer-3 (C): five behaviors of the script have no row that fails without them

- **Evidence.** Each of these mutations leaves all 16 rows passing:
  - the history without `--first-parent`;
  - the path on `main` of a file that the lower branch of a stack renamed;
  - the names in `export { name }`;
  - the members inside a function's body, which the script leaves out;
  - a commit of `main` that deleted the file.
- **What works today.** The fixtures show that the first three and the last give the right result. The function's body was only read in the code.
- **Why it is a problem.** The plan asks for the first by name, _"on `main`'s first-parent history"_, and for a renamed file's history. `main` has no merge commit now, so the first makes no difference on this repository today.
- **Required property.** A change that breaks one of these fails a row, or the script doesn't have the behavior.

## The contract's properties

| Property | Reading |
| --- | --- |
| 1, the report | Holds, except `reviewer-1`. `169812a68` gives `ListButtonItem` 364 to 379 and `ListLinkItem` 379 to 394, each with a row of 7, as the plan's witness asks. `57a768c18`, `0788e76a6` and `8b448bba1` match the probe's reading. The last has one line more, for a member that the probe didn't read. |
| 1, 5 words or fewer | Holds at 5 and at 6. |
| 1, examples aren't counted, and a rename is followed | Hold. |
| 1, never fails because of a growth | Holds. The command exits with 0. |
| 2, the two points of reading | Hold in `handoff.md` and `comments.md`. No workflow and no other recipe runs the command. |
| 6, the agent | Holds. The definition has the four questions, Opus and `medium`, and is read-only. |
| 7, the reviewer launches it | Holds, by this review. |
| The status sentences | Right: implemented by #1308, except properties 3 to 5. |

**The records of the agent's witnesses 1 to 3 hold.** The definition's text is the one that the recorded Opus runs read: only the `model:` line changed after `3edecc904`. In the saved replies, the six runs of the architect and the one of the implementer each report the false claim, the lost condition and the list of variants, so 7 of 7 is right. Both Opus runs on the clean change report nothing.

**A limit of property 1, and no finding.** A JSDoc that grows by 5 words at a time never has a row: from 10 to 60 words in ten steps, the report gives none. The property says so on purpose.

## Mutations

All were run by the reviewer, and none was read from the implementer's record. The file is a Node test, so no browser engine applies and each ran once.

| Mutation | Rows that fail |
| --- | --- |
| None | none, 16 of 16 pass |
| Any decrease ends the row | the change of 5 words |
| A change of 5 words counts | the change of 5 words |
| The limit is 6 words | the change of 6 words |
| A cut doesn't end the row | the cut |
| The code of an example is counted | the example |
| The history without `--follow` | the renamed file |
| The row is read from the merge base | the lower branch |
| Declarations that aren't exported are read | the declaration that isn't exported |
| Only the last overload is counted | the overloads |
| The command exits with 1 on a growth | the command |
| No order by the row | the longest row first |
| The five of `reviewer-3` | none |

## CI and checks

`verify` [run 52814828123](https://github.com/ausginer/material-x/actions/runs/52814828123) on `7d77a03b7`: `static`, `windows`, `docs`, `measurements` and `site-chromium` pass, and `chromium` was pending. The unit has no browser test, so no run in Chromium, Firefox or WebKit was owed or made. `oxfmt`, `oxlint` and `eslint` pass on the changed files, and `git diff --check` is clean.

## Recheck of the repair, at `c8c4ef40a`

**Verdict: accepted, with no new finding.** `reviewer-1`, `reviewer-2` and `reviewer-3` are closed, and `verify` passes on this head. Nothing blocks.

**Read at** `c8c4ef40a`, 2026-12-30, against `0ec1b7d30`. **Scope:** the change of `jsdoc-growth.ts` and its test file, against `RD-286` property 1, and the implementer's [readings](../../comment-checks-1/checks/repair-witnesses.txt), tested as claims. The [output](checks/recheck-c8c4ef40a.txt) has this review's readings.

| Finding | Reading |
| --- | --- |
| `reviewer-1` | Closed. Both kinds of change are reported: a declaration that `export default name` exports, and a JSDoc that the branch adds to or removes from a declaration that stays. A default export in place, and a call, construct or index signature, are read too. |
| `reviewer-2` | Closed. The JSDoc of `readChangedPaths` is true of the map, and says that a file that is the same in both isn't in it. |
| `reviewer-3` | Closed. Each of the five mutations now fails its own row. |

- **Property 1 over the real sources.** A fixture has the 630 sources of `packages/*/src`, and each JSDoc in them grows by 7 words, is removed, or is added. TypeScript's own exports of each module give 1,497 JSDocs that the property names, or could. The report has all but four. Those four are on parameters of one function, `useCheckableBehavior`, which are neither declarations nor members in the property's sense. The three changes give the same 1,489 names, because four names have two JSDocs each.
- **What was reported before still is.** On the last 60 commits of `main` that change these sources, both versions print 162 lines. Two lines differ, both in `c9cb511d6`: `Checkbox` has a row of 8 and not 6, and `Radio` of 5 and not 4. The new ones are right. An older version of each file has `export default Checkbox;` or `export default Radio;`, where the old script ended the row. So `reviewer-1` also made a row too short, which the first review didn't see.
- **A limit, and no finding:** `export default name satisfies T`, `as T` and `(name)` still aren't read. No source of `packages/` has one.

### The `comments` agent

It read `.scripts/checks/jsdoc-growth.ts` and `.scripts/checks/jsdoc-growth.node.test.ts`, whole at the head. Its growth report: `No JSDoc of an exported declaration or its member changed.` That is right, because the files aren't in `packages/`. It found no false claim and no lost condition, and the diff shows none either. It has two findings, which it calls weak ([reply](checks/recheck-comments-agent-reply.txt)). Both sentences are true, and neither is a finding of this review:

| Sentence | Why it isn't a finding |
| --- | --- |
| `readChangedPaths`: "A file that is the same in both, or that only one of them has, isn't in the map." | It is the repair of `reviewer-2`. It says why a caller can find no path, so a maintainer doesn't remove the fallback `?? oldPath`. |
| `readJSDocGrowth`: "A JSDoc that the branch adds to one or removes from one is such a difference." | It repeats what "No JSDoc is 0" says at `before` and `after`. It also settles the reading of _differs_ that `reviewer-1` was about. Taking it out would lose little, and it misleads nobody. |

### Mutations and checks

- **23 mutations, all run by the reviewer, and none read from the implementer's record.** Each fails at least one row: the implementer's ten, which include the five of `reviewer-3`, the eleven that failed a row in the first review, and two more. The unchanged script passes all 27 rows. The file is a Node test, so no browser engine applies and each ran once.
- **`verify` passes** on `c8c4ef40a`, `windows` and `chromium` included. `oxfmt`, `oxlint` and `eslint` pass on the two files, and `git diff --check` is clean.
- **Baselines:** the unit draws nothing, so there is no proposal.

### Not covered

- The agent's definition and the documents of the unit, which the repair doesn't change.
- Unit 2, properties 3 to 5.
- The agent's effort, which a launch doesn't show, as before.
