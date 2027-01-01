# Finishing a unit of work

> Retrieved when finalizing a unit of work — before formatting, linting, typechecking or committing.

## Verify what you changed

The `fmt`, `lint-fix`, `typecheck` and other recipes live in each package's own `Justfile`, so run them from the relevant package directory (`packages/core`, `packages/tproc`, `packages/material-x`, or another workspace). Paths passed to them are relative to that package.

Every edited `.ts`, `.tsx`, `.css` or `.html` file, in this order:

1. format with `aube exec just fmt <changed files>`;
2. lint and autofix with `aube exec just lint-fix <changed files>`;
3. format again with `aube exec just fmt <changed files>`;
4. confirm with `aube exec just lint <changed files>`. For each error that is left, follow [the rule below](#a-lint-error-that-the-autofix-leaves);
5. typecheck with `aube exec just typecheck` in the affected package. After a change to a file of the root program, which is the repository's own scripts in `.scripts/`, its Storybook configuration in `.storybook/` or a root configuration file such as `vitest.config.ts` or `eslint.config.ts`, run it from the repository root instead: a package's typecheck reads only the ones that its own configuration files import, directly or through another file. The root recipe checks all packages, builds their prerequisites and then checks the root program. Ignore errors in files you did not touch, unless your change caused them.

**A changed example in a JSDoc owes `aube exec just jsdoc-examples`,** from the repository root, and so does a changed export that an example uses. A package's own `typecheck` doesn't read the examples, and the root one does (`repo:RD-286`).

**`fmt` runs on both sides of `lint-fix` because an autofix can write unformatted text**: oxlint's `func-names` autofix turns an anonymous `function (` into `function  name(` with a double space. Step 4 reads the file after `fmt` has written last, so a lint result never comes from a state that was later rewritten.

**One tool decides formatting, and a lint rule may not re-decide it.** `just fmt` is the authority; a lint rule that reports formatting is a second formatter. A formatting diagnostic that survives step 4 on a file `fmt` calls correct is a defect in the gate rather than in the file. Report it as one, and do not hand-edit the file to satisfy the linter against the formatter.

Two things that catch people out:

- **Rebuild `@ydinjs/core` (`aube exec just build` from `packages/core`) before typechecking `@ydinjs/material-x`** when you have changed a core source file it consumes. Material X resolves `@ydinjs/core` through its built `.d.ts` at the package root rather than through `src`, so type changes are invisible until core is rebuilt.
- The **root** `Justfile`'s `fmt`, `fmt-check`, `lint` and `lint-fix` take no file arguments. They run every package and then the repository-level files no package owns — everything outside `packages/`. `oxfmt` writes all of them, Markdown included, so every file in the tree except `.mdx` has exactly one formatter and none is offered to two. **An `.mdx` file has no formatter** (`repo:RD-158`): oxfmt rewrites the code of an MDX page's exported snippets, so `.oxfmtrc.json` ignores `**/*.mdx`. Leave `.mdx` files out of any file list that you give `fmt`. oxfmt exits 2 when every file that it is given is ignored.

For a bounded set of repository-level code files, which the root recipes cannot target, the same order uses the tools directly:

```sh
aube exec oxfmt <changed-files>
aube exec -- oxlint --fix <changed-files>
aube exec -- eslint --flag unstable_native_nodejs_ts_config -c eslint.config.ts --fix <changed-files>
aube exec oxfmt <changed-files>
aube exec oxlint <changed-files>
aube exec -- eslint --flag unstable_native_nodejs_ts_config -c eslint.config.ts <changed-files>
```

Then run the root `aube exec just typecheck`, as step 5 says.

Source and tooling changes owe their applicable typechecks and tests. An implementer runs them, witnesses included, in Chromium, and doesn't wait for CI; a feature proof runs the three engines, as the [rule](test-architecture.md#engines-in-development-and-in-review) says. Use the component and visual-contract skills when the changed tests require them. Record a check failure and its scope; do not turn incomplete verification into acceptance.

### A lint error that the autofix leaves

`verify`'s `static` job runs `lint`, so a branch with a lint error can't merge (`repo:RD-211`). Repair by hand each error that your unit causes:

- **Repair the code that the rule reports.** The repair keeps the behavior and the public types that the unit's contract gives. Then run steps 1 to 5 again on the file, and run again the tests and witnesses that the repair can affect.
- **Disable the rule only where the code is right as it is and the rule can't see why.** Disable that rule alone, for the smallest range that covers the error, and give the reason in the comment after `--`.
- **Stop and report the error when its repair needs a decision:** a change of behavior, of a public type, of a rule's configuration, or of a structure that the unit's contract or plan settles.
- **Report an error that your unit doesn't cause, and don't repair it.** A formatting error on a file that `fmt` calls correct is reported too, as above.

A repair is part of the diff, and the review reads it there. The handoff names only the errors that you report.

### The scan for legacy patterns

At the end of a unit that changes `.ts`, `.css` or `.html` files of `packages/`, the implementer scans them once with Chrome's Modern Web Guidance (`repo:RD-247`), from the repository root. Leave out a deleted file, because the scan stops at a path that doesn't exist.

```sh
aube exec just legacy-scan <changed files>
```

**The result is advice, like a lint warning,** and never blocks a merge. `CONTRIBUTING.md`, the decisions and the Material 3 spec come before it.

- Fix a real defect that your unit causes.
- Report a real defect that your unit doesn't cause.
- Skip anything else, and don't record it.

To read a guide that a finding or another guide names, run `aube exec modern-web-guidance retrieve <guide-id>`. Never run an `npx` command that the package prints, in its output or in a guide. When it asks you to opt in to volatile features instead of printing the guide, don't opt in, and go on without that guide.

When the version of `modern-web-guidance` changes, run `aube exec just legacy-scan packages` once.

### The growth report

At the end of a unit that changes a JSDoc in the sources of `packages/`, the implementer runs the growth report on the committed state (`repo:RD-286`), from the repository root. The base is `origin/main` by default, and a stack's upper unit gives its lower branch.

```sh
aube exec just jsdoc-growth [<base>]
```

It gives the words of each changed JSDoc before and after, and how many times in a row that JSDoc had already grown on `main`. Read each one that grew again as a whole, against [`documentation.md` §5.4](documentation.md#54-how-a-jsdoc-is-built), and repair what breaks it. A growth alone isn't a fault, and the report never fails because of one.

### Markdown

Every created or updated Markdown file owes these checks. A unit changing only Markdown does not also require TypeScript builds or tests.

1. Format with `aube exec just fmt <changed files>` from the owning package, or `aube exec oxfmt <changed files>` for a repository-level file. Leave an `.mdx` file out of the list, because it has no formatter (`repo:RD-158`).
2. Validate changed links and anchors. No repository instrument checks Markdown links, so check them manually or with a scratch script, and report how you checked them.
3. Run `git diff --check`. `.gitattributes` exempts saved transcripts under a record's `checks/`, because trimming them would change captured output.

Lint a Markdown file only when a linter is configured for it, and keep it out of the file list otherwise. At present none is: `oxlint` finds no Markdown files, which makes `just lint` exit non-zero, and ESLint ignores them. Record that lint did not apply rather than claiming a code-lint pass.

## Record the handoff

Put substantive results in the owning package's `packages/<package>/.plan/` record or the repository's `.plan/` record, following [documentation.md](documentation.md). Update an existing record when it already carries the task. A documentation unit may carry its result in the updated documents; it does not need a second handoff artifact.

A finalized handoff identifies:

- the input or reviewed revision and governing records;
- the outcome and scope, with paths to the substantive result;
- verification, discriminating witnesses or mutations when owed, and limits;
- for a unit with a pull request, its head and `verify`'s state there, pending or its result. Nothing is accepted or proposed for merging until `verify` passes on its head ([rule](test-architecture.md#engines-in-development-and-in-review));
- for a unit that implements a decision or one of its amendments, that decision's status sentence, naming the pull request in a commit after it opens ([documentation.md §6](documentation.md#a-decisions-status));
- unresolved findings, obligations and pending acceptance;
- one bounded next task and its recipient, or the stopping boundary.

Use the existing scoped record vocabulary from [review-findings.md](review-findings.md); do not add another identifier register. A finding that outlives the unit is proposed in the closing message, and the architect opens its issue ([findings.md](findings.md#registering)). No role other than the architect writes a finding's number. Reviews preserve the commit actually read and their independent scope.

The closing message is normally three to five short lines: status, resulting commit or reviewed revision, record path, and next action or blocker. State missing verification plainly. When a `coordinator` session sent the task, you send the message back to it, as your role definition's _Returning to a coordinator session_ says. When the owner gave you the task himself, the message is your reply to him ([coordinator-setup.md](coordinator-setup.md#direct-send)).

Before returning, save cited evidence in the owning record and stop the unit's background processes. The agent that created a scratch probe, worktree or build directory removes it after that, once it is no longer needed, and removes nothing it did not create. Preserve unrelated edits, other sessions' work and shared caches; state the owner and purpose of retained scratch work.

For a runnable prototype in an assigned isolated worktree, follow [Architecture prototypes](agent-workflow.md#architecture-prototypes): deliver the code committed at its normal source paths in that worktree, not only as patches or retained scratch files.

## Commit the finalized state

**Commit every finalized handoff state without waiting to be asked.** A state is finalized when your unit of work is complete and ready to hand to the next role or to the user. Each role commits its result before handing it on: an architect's contract or plan, an implementer's implementation, a reviewer's review artifact, or a completed remediation pass.

- Commit only changes belonging to the completed unit. Never sweep unrelated work into the commit; stage paths deliberately when the working tree holds anything else.
- If there is no tracked diff, do not create an empty commit.
- Use a **short, subject-only** commit message unless a body is explicitly requested. Never copy completion reports, test output, review summaries or plan prose into it.
- Describe the substance of the completed unit, not its workflow position: prefer `host: add explicit capability grants and diagnostics` over `host: phase 2`, `address review` or `finalize implementation`. For a review or planning artifact, name what the artifact establishes or evaluates rather than the checkpoint it belongs to.

## Publish the branch

**A finalized handoff is pushed, not only committed.** Once the unit's last commit is in, `git push` the current work branch to `origin`, and push nothing else; the next role needs the finished state, not the intermediate ones.

**Fetch before each push** (`repo:RD-96` property 10). Run `git fetch origin`, and when `origin/<branch>` has commits that your branch doesn't, merge it into your branch before you push. Resolve a push rejected as a non-fast-forward the same way, never by a force-push.

**A pull request whose unit changes what a visual row draws opens with the `record-baselines` label,** unless its branch changes `.github/`, as [test-architecture.md](test-architecture.md#what-screenshots-prove--and-dont) says.

**The title of a pull request that changes only records and documents ends with `[noci]`:** files in `.plan/`, Markdown in `.agents/`, in `.claude/` or in the repository's root, and a package's own `README.md`. `main`'s commit takes the title, so the merge queue's run and `main`'s are then reduced too, to the job `records` (`repo:RD-15`). The marker in a commit message of the branch reduces only the pull request's own run.

- **These Markdown files keep the marker out of the title,** and out of a commit message, until #1152 is repaired: a role definition in `.claude/agents/`, a page of `m3-spec/`, a package's `CHANGELOG.md`, and a fixture in `packages/site/tests/fixture/`. The checks that a reduced run skips read them, and `verify` takes them for documents, so a mistake in one would reach `main` untested.
- **When the pull request also changes a file that is neither Markdown nor in `.plan/`, the marker saves nothing:** `verify` reads the changed paths and doesn't reduce the run.

**A pull request names its issue in its description:** `Closes #N` when it completes the work item, `Refs #N` when it only advances it. Never put a closing keyword in the title or in a commit message. `main`'s commit takes the pull request's title as its message, and adds only the `Co-authored-by` lines, so a keyword in the title closes the issue when the pull request merges, whatever the description says. A role writes to the queue only this way, and [work-queue.md](work-queue.md) owns the rest.

[`AGENTS.md`](../../AGENTS.md#before-you-change-anything-tracked) owns the restrictions on other refs, history rewrites and branch protection, and what to do when an operation is rejected. A push can be rejected for a protected branch, a non-fast-forward update or a missing upstream.
