# Checks for comments and JSDoc

**Status: decided, with no question open. #1308 implements unit 1, and #1333 unit 2.** `RD-286` has the status of each part. Written by the architect on 2026-12-30 for [#1298](https://github.com/ausginer/material-x/issues/1298), on `repo/comment-checks-1`, from `repo/jsdoc-rule-1` at `70ac34279`. [`repo:RD-286`](../decisions/RD-286.md) has the decision and its reasons, and this plan has the work and the witnesses.

## The units and their order

| Unit | What | Branch | Waits for |
| --- | --- | --- | --- |
| 1 | The growth report, the `comments` agent and their documents (`RD-286` properties 1, 2, 6, 7) | `repo/comment-checks-1` | #1297 to merge before its pull request does, as a [stack](../../.agents/docs/agent-workflow.md#stacks) |
| 2 | The three checks and their repairs (properties 3 to 5) | `repo/comment-checks-2` | Unit 1, and the trial on the spring (#1168), whose example it completes |
| — | The JSDoc of core (#1295) | its own | Unit 2 |

- **Unit 1 is first** because it works on every unit from then on, and because no check can find a sentence that is true and useless.
- **Unit 2 before #1295,** which differs from the Explainer's order. #1295 writes many examples, and each one needs the form that unit 2 fixes. Unit 2 is small. If it is delayed, #1295 can start after unit 1, and unit 2 then adds the types to its examples.
- **The owner merges both,** because both change `.agents/docs/`, and unit 1 also changes `.claude/`. Neither changes a workflow: the `static` job already runs `lint`, `typecheck` and `typecheck-declarations`.

## Unit 1

### The growth report

**The approach:** a script in `.scripts/checks/`, with a root recipe such as `just jsdoc-growth [<base>]`. The base is `origin/main` by default, and a stack's upper unit gives its lower branch. The row of growths is read on `main`'s first-parent history from the branch's merge base with `main`, so a branch's own commits don't count. TypeScript's parser finds the declarations. It reads only the changed files, so it needs no cache.

The [probe](probes/growth.mjs.txt) shows that this is enough, and its [reading](checks/growth.txt) is what the output has to contain. Two things that the probe leaves to the implementer:

- a declaration with overloads has several JSDocs under one name;
- a fact that moves from a class to a member shows as a cut of one and a growth of the other. That is right, and the report needs no special case.

**The witnesses,** as rows of the `repo` project on a scratch repository:

1. A JSDoc that grew three times on `main` and grows again on the branch is reported with a row of 3 and the words at its start.
2. A cut between the growths starts the row again. A change of 5 words or fewer doesn't.
3. A longer example alone is no growth.
4. A member's JSDoc is reported under its own name.
5. A renamed file keeps its history.
6. A declaration whose JSDoc the branch doesn't change isn't reported, and neither is a new one.
7. The command exits with 0 when it reports growth.

And once by hand on real history: for `169812a68` against its parent, `ListButtonItem` and `ListLinkItem` each with a row of 7. The number of words can differ from the reading by how a word is split.

### The `comments` agent

The wording is the implementer's, and `baselines.md` is the pattern for the form. The definition has:

- **The front matter:** `name: comments`, a description of one line that says that a review launches it, `model: opus`, `effort: medium`, and the `disallowedTools` and `permissionMode` of `baselines`.
- **Its question:** would a careful maintainer keep each of these sentences, for the person who reads it? It names the fault: with each fix, somebody adds one more sentence about one more rare case, until a reader can't find what the thing is for.
- **What it reads first:** `documentation.md` §5 and _Comments and JSDoc_ in `CONTRIBUTING.md`. It gets no copy of the rules, because a copy drifts.
- **Its input:** the base and the head. It reads the diff of the code files between them, and the whole file of each changed comment. A changed sentence is judged in the JSDoc that it is in. It leaves out Markdown and `.plan/`.
- **The report first:** it runs the growth command, and starts with the JSDoc that grew most often in a row.
- **The four questions** of `RD-286` property 6. For the first, it names the line of code that it read.
- **What isn't a finding:** a growth alone, the length, a matter of taste in the wording, a fault in the code, and a sentence from before the unit that the unit didn't make false. A change with no problem is a normal result.
- **What it returns:** the base and the head, the files that it read, the growth report's lines, and for each finding the sentence, quoted with its place, the question that it fails and the evidence. It writes no file, changes nothing and decides nothing. A lost condition is quoted from the base.
- **No paragraphs on cross-session messages,** because it is never a session of its own.

### The other documents

- **`reviewer.md`:** a paragraph after the one on JSDoc, with property 7. It launches the agent by `subagent_type`, with no `name` and no `model`, as it does `baselines`. The paragraph on JSDoc stays: the reviewer still judges the order of the whole text, what the first paragraph says and whether an example is owed, and still lists the conditions of a rewrite. He makes that list before he reads the agent's reply. The review's report says what the agent read, and has the growth report's lines.
- **`handoff.md`,** beside the scan for legacy patterns: property 2's first half.
- **`agent-workflow.md`:** a row in the table of roles, and the agent in the sentence on how a unit is accepted.
- **`documentation.md` §7:** the row _A JSDoc is built as §5.4 says_ names the `comments` agent and the growth report as a hint, beside the feature proof and `cleanup`. Unit 2 adds its checks to it. §9 has an entry.

### The agent's witnesses

A new process reads the changed definitions, as `agent-workflow.md` says.

1. **It finds what the trial's agent found.** On a scratch branch, the implementer makes changes to `spring.ts` like the [trial's](checks/model-trial-changes.txt) c and e: one false claim, one lost condition, and one list of variants with no action. The agent gets only the base and the head. It reports the three.
2. **It is quiet on a clean change:** one with only a spelling or a wording that keeps the meaning.
3. **It works at a real size.** It reads one merged unit whole, such as `57a768c18`. The implementer checks each finding against the code, and records how many were right, the time and the tokens. The owner sees those numbers in the return, because the cost of a large unit isn't known.

Each reply is saved beside this plan. If the first or the second fails, the wording changes first. A second failure comes back as a question on the model.

**The answer on the model, 2026-12-30.** The first witness failed twice on Sonnet ([readings](checks/agent-witnesses.md)), and its rate isn't accepted as a pass. The architect's [runs](checks/agent-model.md) show that the cause is the model and not the wording: a stricter wording leaves Sonnet at 3 of 7, and Opus finds the fault in 7 of 7 with the committed one. So the committed wording stays, and the owner chose Opus at `medium` on the same day (`RD-286` Q1). The first two witnesses pass on the recorded runs of Opus, which read the committed wording. They aren't run again when only the `model:` line changes.

**What the implementer couldn't check is a witness for the review of #1308.** The unit changes comments in code, so its feature proof owes the agent anyway. The reviewer's session starts anew in a worktree at the branch's head, because a session reads the definitions when it starts.

4. **Claude Code loads the definition, and the reviewer launches it.** The reviewer launches `subagent_type: "comments"` with only the base and the head. His report says whether the launch worked, which model it named, and that the reply has the growth report's lines. A launch that fails, or one that names another model than the definition does, is a finding on the unit. The effort isn't shown by a launch, so it stays unread.

## Unit 2

The [readings](checks/unit-2.md) have its witnesses, its mutations and the time that the checks take.

### The examples

**The approach:** a script in `.scripts/checks/` with a recipe of its own, which the root `typecheck` runs after the packages' checks. Those build what the modules import. Without the builds, an import has no type and a wrong example can pass. The script gives TypeScript's API one virtual module for each block, beside the block's source, which imports that source's exports. A `js` block is in a second program without the strict settings. It is a script of a page and imports nothing, so the module's default export is in scope only for the types on the fence's line. The [probe](probes/examples.mjs.txt) does this for all packages in 3 to 5 seconds. An error names the source file and the line of the example.

**The type of an undeclared name** is on the fence's line. For the trial's second example, that is ` ```ts given pressed: Spring, left: Spring, right: Spring `. TypeDoc and VS Code show nothing of it ([reading](checks/examples.txt)). No other editor was read.

**The witnesses:** a block with a misspelled member, one with a misspelled name, one with an undeclared name and a `js` block with a misspelled member each fail, with the place. The same blocks without the fault pass, and the `js` block then uses a result of `getElementById` with no check for `null`. An `html`, a `css` and a `text` block aren't read. Every run reads all the blocks, so a changed export that breaks an example in a file that the unit didn't touch fails too, and one row shows it.

### The lint rule

One rule with three reports, on for every `.ts` and `.tsx` file but the declarations, as `ydin/bind-overload` is. `RD-209` governs it: it is on from this unit, and it has a row on code that it reports and on code that it accepts for each form. The accepted code includes an `@` inside a word or in inline code, such as `a@b` and `` `@bind` ``, an `@` in a comment that isn't a JSDoc, and a constructor with no JSDoc at all.

### The numbers in the declarations

A script after the type check in `typecheck-declarations`, whose recipe has just built every package that writes declarations. It reads only comments, so a color or a string of the code isn't a report. It knows a qualified address of any scope, the bare identifiers of the families in `entry.ts`, and an issue's `#N`. **The witnesses:** a declaration with each of the three forms fails, and one with a color such as `#000000` and one with a plain `UTF-8` pass.

`documentation.md` §7's first row says that each package's node suite has this check. None has. The unit corrects the row.

### The repairs

| Place | What fails | The repair |
| --- | --- | --- |
| `Spring`, core | the constructor, and the example's `button` | the trial repairs the constructor, and this unit adds the type |
| `Typeahead`, `AttributeClaimer`, `ActiveDescendant`, core | the constructor | a sentence of its own and a link to the class (§5.4). The rest of their JSDoc is #1295's |
| `bind`, macros | the tag, and the `@` in the code | the example goes. The text already says how to use it, and the README has the example |
| `ref`, tproc | the tag | a fenced block in the text |
| `declaration-doc.ts`, traits plugin | the `@`, and the block, which isn't code to compile | the implementer's choice. It is a module's comment that no editor shows on a use |
| `format.ts`, mutator | the block has `[...]` | valid code or another language |
| `Select`, material-x | the example's `select`, and `event.target.value` | a type on the fence's line, `any` if no better one works |
| `focus-forwarding.ts`, material-x; `schema.ts`, tproc | a decision's number in the `.d.ts` | the number goes. The reason stays where a reader can act on it |

The [reading](checks/lint-and-declarations.txt) has the lines. The probe of the examples left out `packages/mutator` and `packages/site`, so the unit can find a block more there.

**The documents:** `documentation.md` §5.4 says how an example gives the type of a name, and what language a block has that isn't meant to compile. §7 has the checks, and §9 an entry. `handoff.md` says that a changed example owes its recipe, because a package's own `typecheck` doesn't read it.

## The evidence

- The Explainer's trial of the models: [results](checks/model-trial.md), [prompt](checks/model-trial-prompt.md) and [changes](checks/model-trial-changes.txt). Its limits: two runs of each model, five of six changes from one file, two of the faults planted, and a prompt that names the fault.
- His reading of the growth on the whole history: [output](checks/explainer-grow.txt) and [script](probes/explainer-grow.mjs.txt). It counts every growth, and not those in a row, it counts the code of examples, and it doesn't follow a rename. So its numbers differ from the report's.
- The architect's readings and probes, linked where they are used.

## Left out

- **The growth of comments inside functions.** The agent reads them, and the report doesn't count them.
- **A run of the examples.** A type check doesn't show that an example does what its text says. The review does.
- **A report on the pull request.** `RD-286` says why.
- **The JSDoc that is long today.** #1295 and #1296 have core and drag, and `RD-260` property 9 says when the others change.
