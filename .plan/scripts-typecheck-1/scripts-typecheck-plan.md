# The root typecheck checks the repository's own scripts

The plan for #489, read at revision 0. The finding's body has the properties and the witnesses. This plan has the readings, the mechanism and the work list. Read at `origin/main` `6f55b885d` on 2026-12-04, by the architect on `repo/scripts-typecheck-1` in slot f. Size: small. The plan and its implementation share this branch and one pull request, whose description says `Closes #489`.

**The pull request isn't owner-reserved.** It changes the root `Justfile` and records under `.plan/`, and no path that `repo:RD-96` property 3 reserves: nothing under `.github/`, `.agents/docs/` or `.claude/`, and no package's `version`.

## Readings

At `6f55b885d`, in [`checks/reading.txt`](checks/reading.txt). Its reading 7, which reading 5 rests on, is corrected by the note at the file's end.

1. **The root program passes `tsrs` today:** `tsrs -p tsconfig.json --noEmit` at the root exits 0, in about 2.8 s at a peak of about 1.0 GB. Material-x's own check takes about 3.1 s and 1.2 GB. `tsc` 7.0.2 over the same program reports TS2345 at `ripple.ts:177`.
2. **A type error in `.scripts/finding.ts`** makes `tsrs` exit 2 and name the file. With the file restored, it exits 0.
3. **The program reads generated files.** Besides its own include list, it reads the built declarations of box-quad, core, drag, tproc, vite-custom-element-assets and vite-traits-plugin, and material-x's `custom-elements.json`, which `.storybook/docs/` imports. The manifest is ignored by git and written by material-x's `build:cem`. Mutator exports its source, and material-x's `files.json` is tracked.
4. **A missing input fails the check.** Without the manifest, `tsrs` exits 2 with TS2307 at `.storybook/docs/cem.ts`. An unresolved import is an error, so a missing build can make the check fail and never makes it pass.
5. **The package checks build the six packages that the program reads.** `typecheck` depends on `^build`. Material-x depends on core, drag and tproc, and drag on box-quad. Box-quad, core, drag, tproc and material-x list `vite-traits-plugin` as an implicit dependency in their `project.json`, and material-x also lists `vite-custom-element-assets`, so `^build` builds the two Vite plugins too. No package check writes material-x's manifest.
6. **The builds' cost,** with `--skipNxCache`, as every root recipe runs them: about 15.7 s for box-quad, core, drag and tproc, 4.8 s for the two Vite plugins, and 6.7 s for the manifest.
7. **`verify` runs the root recipe in two jobs:** `static`, in a full run, and `records`, in a reduced one.

## The mechanism

1. **The root `typecheck` recipe runs the check, after the package checks.** It isn't a recipe of its own, because #489's property 1 names the root recipe, and it isn't an Nx target: the root `package.json` sets `"nx": null`, so the root isn't a project. The recipe's lines run one after another, so the root check never runs beside a package check, which keeps `repo:RD-92`'s memory reason.
2. **The checker is `tsrs`,** as `tsrs -p tsconfig.json --noEmit`. The program reaches material-x's source, so `repo:RD-92` property 7 applies. This plan edits property 7's list of checks to name it ([below](#the-decision)).
3. **The recipe writes every input that the program reads, and builds none twice.** The package checks' `^build` builds the six packages whose declarations the program reads (reading 5). After them, the recipe runs material-x's `build:cem`, then checks.
   - **Not `_package-builds` as a prerequisite.** With `--skipNxCache`, the package checks would build its six packages again, about 20 s in each of the two jobs.
   - **This depends on the package checks' dependencies, and safely.** If a later change leaves one of the six unbuilt, the check fails with TS2307 and names the import (reading 4). It doesn't pass on a stale or missing declaration in a fresh checkout. The recipe's comment says which line builds which input.
4. **No change to `verify`.** Both of its jobs run the root recipe, so both run the check with nothing else changed. The reduced run gains the manifest and the check, about 10 s in the local readings, within `records`'s 10-minute timeout.
5. **The recipe's comment** says that it checks the nine packages and then the root program: the repository's own scripts, its Storybook configuration and its root configuration files.

## The decision

`repo:RD-92` property 7 is edited in place, on this branch ([file](../decisions/RD-92.md)). Its second sentence named the checks besides property 1's targets that fail on a type error in a package's source, and property 4 says that property 7 lists every such check. The root recipe's check is one, so property 7 now names it, with a bullet that says what the program holds and how it reaches the source.

The edit is non-substantive: property 7's lead already requires every such check to run `tsrs`, so it changes nothing that the decision requires. It mints no decision. The edit's status sentence is unimplemented until this unit's pull request opens.

## The work

1. **`Justfile`:** the root `typecheck` recipe and its comment, as _The mechanism_ says.
2. **`repo:RD-92`'s status:** _"**Implemented** by #N"_ after the edit's status sentence, in a commit after the pull request opens ([documentation.md](../../.agents/docs/documentation.md#a-decisions-status)).
3. **The witnesses,** in `checks/witnesses.txt`: #489's two, each with the command, its exit status and the diagnostic. The type error added to `.scripts/finding.ts` is removed before the commit.
4. **A run from a clean state,** in the same file: `just clean-build`, material-x's `custom-elements.json` removed if that leaves it, then the root `typecheck` recipe exits 0. `verify`'s `static` job on the head is the same reading in a fresh checkout.

No test is added. The check is the recipe, and its witnesses are #489's, read by hand and in `verify`.

## Not in this unit

- **Telling an implementer to run the root recipe after a change under `.scripts/`, `.storybook/` or a root configuration file.** [`handoff.md`](../../.agents/docs/handoff.md)'s step 5 says that the root recipe checks all packages, and its list for repository-level files has no typecheck. A change to it is project documentation, which is a unit of its own ([agent-workflow.md](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)), with an owner-reserved pull request. It is proposed as a queue item.
- **The type-aware rules of the root `oxlint` run,** which #489 lists as _Not read_.
- **TypeDoc and `typecheck-declarations`,** which `repo:RD-92` properties 3 and 7 settle.

## Questions

None for the owner.

## Revisions

- **2026-12-04** — written, on `repo/scripts-typecheck-1`, with the edit of `repo:RD-92` property 7.
- **2026-12-04, corrected** by the architect, on the coordinator's task, after reviewer-1 of #498's [feature proof](../reviews/scripts-typecheck-1/feature-proof-claude.md) at `48239d0ce`. The packages' `project.json` files list the two Vite plugins as implicit dependencies, at `6f55b885d` as now, so the package checks' `^build` already built them, and the recipe's line that built them again was removed at `690ae5c4b`. The finding's _reading 7_ is `checks/reading.txt`'s, which reading 5 rests on. The plan's own reading 7 stands. `repo:RD-92` property 7 names no build, and is unchanged. Until then:
  - Reading 5 said: _"**The package checks build four of the inputs.** `typecheck` depends on `^build`, and material-x depends on core, drag and tproc, drag on box-quad. No package depends on the two Vite plugins, and no package check writes material-x's manifest."_
  - Mechanism item 3's second and third sentences said: _"The package checks' `^build` builds box-quad, core, drag and tproc. After them, the recipe builds the two Vite plugins and runs material-x's `build:cem`, then checks."_ Its first bullet ended _"build four of its six packages again, about 16 s in each of the two jobs"_, and its second said _"one of the four unbuilt"_.
  - Mechanism item 4 said that the reduced run gains _"the two builds, the manifest and the check, about 15 s"_.
