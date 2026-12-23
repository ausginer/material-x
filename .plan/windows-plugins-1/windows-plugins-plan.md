# The build plugins on Windows

The plan of the unit for #976, #977, #978, #979 and #995, by the architect on `repo/windows-plugins-1`, read at `be900149d` on 2026-12-23. The findings state what has to hold, and [`repo:RD-231`](../decisions/RD-231.md) decides the job. This plan has the readings, the order, and how the unit uses its runs. The implementer continues on this branch, and one pull request carries everything. The owner merges it, because it changes `.github/`.

## Before the unit starts

- **#988 and #990 are on `main`,** and `main` is merged into this branch. #988 changes `hostLoader`, which #976 and #995 change too, and keeps both conditions on `/`. #990 repairs a flaky row of the assets plugin that the job would run.
- **#963 moves files of `.scripts/` and edits the `Justfile` and `verify.yml`.** If it merges first, the names in this plan are the moved files.

## Readings

Everything here was read on Linux, or in the source or the documentation named. **Nothing was run on Windows.**

1. **`verify`'s time:** the [jobs of 17 full runs](checks/verify-jobs.txt). `firefox` is the longest in each.
2. **The job's work:** at `be900149d` after `just clean-build`, `nx run-many -t build --projects=core,vite-custom-element-assets,vite-traits-plugin,macros` takes 7 s, and the three packages' `just test` take 8 s, 5 s and 3 s (280, 370 and 57 rows, all pass). No other build is needed. The root Vitest configuration fails to load after the same build: it reads material-x's stylesheets, which import `@ydinjs/tproc`.
3. **The checkout:** no tracked path has a character or a name that Windows refuses, no two differ only in case, and the longest has 162 characters, so the paths stay under 260 in the runner's directory.
4. **The installation:** `package-lock.json` has the `win32-x64` package of each native dependency that the job uses. Not known: whether `aube ci` works there, and which form `aube` gives the commands in `node_modules/.bin`.
5. **The shell:** `just` 1.59.0 looks for the shell along `PATH` itself (`Command::resolve` in its `src/command_ext.rs`). The image has Git's `bash.exe` and WSL's in `C:\Windows\System32` ([its list](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)). A step with `shell: bash` runs in Git's.
6. **Line ends:** the image's [`Install-Git.ps1`](https://github.com/actions/runner-images/blob/main/images/windows/scripts/build/Install-Git.ps1) gives no option for line ends, and the installer's default converts them. The same script enables symbolic links.
7. **The unrepaired traits plugin** doesn't stop the job before the rows. With its fault imitated on Linux, `core` builds, and only the documentation in 8 of its `.d.ts` files is missing. **92 of the 104 rows of the macros' `builds.node.test.ts` fail, for #976's reason,** and none of its `plugin.node.test.ts`, where the rows of `allow` are ([probe](probes/unrepaired-traits.sh.txt), [readings](checks/unrepaired-traits.txt)).

## The runs

**The owner's budget is 10 runs of the Windows job while the unit is developed.** Only a run that gives a reading counts. A run without one, because no runner came or a step hung, may be started again. A run whose installation or build fails with an error is a reading, and counts.

**The unit develops with the Windows job alone.** `verify` on this branch would start every other job too.

- **A temporary workflow,** `.github/workflows/windows-dev.yml`, holds the job as `verify.yml` will have it. Its trigger is a push to `repo/windows-plugins-1`, and its job runs only when the message of the pushed head commit has `[windows]`. A dispatch isn't possible, because GitHub starts one only for a workflow that is on `main`.
- **No pull request is open meanwhile,** so a push starts nothing else.
- **While it is temporary, the job reads as much as it can.** Each step after the installation runs also when an earlier one failed. A step before the recipe prints the versions, git's line-end setting, the `bash` that `just` finds and the commands in `node_modules/.bin`. A probe prints the paths that `rolldown`, `tsdown`, Vite's build and its dev server give to `resolveId`, `load`, `transform` and `watchChange`, and the path that a stylesheet's worker reports. That answers most of what the findings list as not read.
- **The last commit before the pull request** moves the job into `verify.yml` and deletes the temporary workflow.

**Each run has its row in `windows-runs.md`,** in this directory: the number, the commit, what the run asks, and then its address, what it read and whether it counts. The commit that starts a run adds the row with the question.

| Run | At | What it asks |
| --- | --- | --- |
| 1 | Step 1's commit, with no repair | Do the installation and the recipe work, which paths do the hosts give, and do the rows of #976, #978 and #979 fail? **This is the red run of all three findings** |
| 2 | The same, corrected | Only if run 1 didn't reach the rows of every package |
| 3 | All repairs | Which rows still fail |
| 4 to 6 | Corrections | The same, until all pass |
| 7 to 10 | Kept | The review's findings |

**Correct everything that a run showed before the next one starts,** and never start a run to read one row.

**Stop and return to the coordinator, with the table, when:**

- run 6 has ended and a row still fails. The owner is then asked while four runs are left;
- the installation or the recipe doesn't work after run 3, because the approach is then in question;
- the job takes longer than 15 minutes, by `RD-231` property 7;
- the tenth run is used and the unit isn't finished.

**The runs of `verify` after the pull request opens are the gate's and aren't counted,** unless `windows` fails there and needs a repair. That run counts, and the repair goes on under the same budget.

## Step 1 — all that Linux can prove, before the first run

One commit or several. On Linux every row passes after it.

- **The recipe** of `RD-231` property 4, in the root `Justfile`.
- **The temporary workflow.** The job has the steps of `static` up to `aube ci`, with `shell: bash` for each step, `git config --global core.autocrlf false` before the checkout, and a time limit of 15 minutes.
- **The new rows of #976 property 1, #978 property 1 and #979,** through the real hosts that they name. The rows of `allow` stay in `plugin.node.test.ts` and use no traits plugin. In `builds.node.test.ts` they would fail for #976's reason, and the red run would prove nothing about #979.
- **The tests' own paths.** These don't work on Windows, by reading:

| Place | What happens on Windows |
| --- | --- |
| `macros/tests/support.ts` line 7 | It makes a path of a URL's `pathname`, which starts with `/D:/` |
| `macros/tests/fixtures.ts` line 61 | `symlink` gets no type. Node then looks at the target, which the same `Promise.all` may not have written yet, and makes a link to a file where a directory is meant |
| `macros/tests/builds.node.test.ts` line 33 | It splits an id at `/` |
| `vite-traits-plugin/tests/trait-place.node.test.ts` line 1003 | It writes a path into a source text, where `\` starts an escape |
| `vite-traits-plugin/tests/diagnostics.node.test.ts` line 1114 | It takes every id that doesn't start with `/` or `.` for external |
| `vite-custom-element-assets/tests/css.node.test.ts` lines 15 and 16 | `file:///package/…` has no drive, and `fileURLToPath` throws. The row's pattern also expects `/b/main.css` |
| `vite-custom-element-assets/tests/includes.node.test.ts` line 238 | It expects an error that names the file as `join` writes it, with `\`. The plugin may name it as the host gives it |

The list isn't complete. Read each test that compares a path or an id. A row that expects a path expects the form that the host gives there, as #976 property 1 says, and isn't made to accept both.

## Step 2 — the repairs

In this order, each its own commit, each with its rows. All are pushed together for run 3.

1. **#977.** It has nothing to do with Windows, and its rows fail and pass on Linux.
2. **#976 and #995,** which change `hostLoader` together. #995's rows fail and pass on Linux.
3. **#978.**
4. **#979,** after #976, because most of its build rows run the traits plugin.

**There is no shared helper for paths.** Each package repairs its own with Node's functions, `isAbsolute`, `relative`, `fileURLToPath` and `pathToFileURL`. The packages are published separately, and each has two or three such places.

**Places that the findings don't name, and that the same reading should cover:**

- `vite-traits-plugin/src/plugin.ts` line 142 looks for `/node_modules/.vite/` in an id. #988 changes it.
- The traits plugin compares and stores modules by path: `invalidateModule`, and `originId === r.consumerId`. A path from the host and one from Node's resolver can have different separators for one file, and then an edited module stays in the cache.
- `vite-custom-element-assets/src/html.ts` finds a cycle of includes by comparing the host's path with one that `resolve` made.

## Step 3 — the job in `verify`

- **`verify.yml`:** the job `windows`, in `verify`'s `needs` and in both lists of its script. The header names it and `repo:RD-231`. Its time limit is about twice its longest run, as for the other jobs.
- **`ci-scope.ts`:** `FULL_JOBS` gains `windows`. **Witness:** a row in which a run succeeded with no `windows` job isn't taken as the last fully verified commit. It fails without the change.
- **`verify` fails when the job fails.** **Witness, without a run:** the step's script, started with a `NEEDS` of its own, exits 1 in full mode when `windows` is `failure` and when it is `skipped`, exits 1 in reduced mode when it is `success`, and exits 0 with the right results of each mode.
- **Documentation:** `test-architecture.md` §CI policy says what the job runs and when. `trait-flattener-plugin.md`, `architecture.md` and `packages/macros/README.md` say what property 3 of #976, #978 and #979 asks.
- **`RD-231`'s status** names the pull request, in a commit after it opens.
- **The cost table of `RD-231`** gets the job's real duration, from its runs in `verify`.

## Step 4 — the finding of the feature proof

**Decided 2026-12-23 by the architect: this unit repairs `reviewer-1` of the [feature proof](../reviews/windows-plugins-1/feature-proof-claude.md), and #1003 doesn't.** #995's properties 2 and 4 state what has to hold, from its revision 3.

**Why here.**

- **The unit makes the fault reachable.** On `main` a list of an external package is an error, except for an `@ydinjs/` package. With this unit it is a silent second copy of the trait for every package. A unit doesn't merge with a silent fault that it adds, and the macros' release follows this one.
- **#995 isn't met without it.** Its property 1 asks for the list, and its property 2 forbids the copy.
- **It is small, and separate from #1003.** A [provisional change](probes/external-reach.diff.txt) of `hostLoader` alone repairs it in `tsdown`, `rolldown` and Vite's build ([probe](probes/external-reach.ts.txt), [readings](checks/external-reach.txt)). #1003 changes the links of every import that a copied member reads, on the dev server too, and is a medium unit.

**What stays in #1003:** a trait that a package's list takes from a second package, and the imports that a copied member reads. Its text doesn't change. Its property 6 asks of those what #995's property 4 asks of the trait's own module.

**Not adopted:**

- **An error for every list of an external package,** as on `main`. #995's property 1 would lose its second witness, and the repair is small.
- **To merge first and repair with #1003.** The silent copy would be on `main`, and could be in a release, for as long as that takes.

**What the implementer does:**

1. The repair and the rows of #995's properties 2 and 4, each red before it. The provisional change shows one way, and isn't the code to write.
2. The built files of `material-x`, `core`, `drag` and `tproc` stay as they are, byte for byte.
3. §2 of the [text for `trait-flattener-plugin.md`](trait-flattener-plugin-text.md) says also what property 4 gives, and its §5 names the new rows.

**No Windows run is started for it.** The new rows run in `verify`'s `windows` job once the pull request opens. A failure there that needs a repair counts as the fourth of the 10 runs. The repair compares a path that Node gives with one that the host gives, so both need the host's form.

**#1024 isn't waited for.** The two branches already conflict in `declarations.ts`, `plugin.ts`, `syntax.ts` and `tests/helpers.ts`, with or without this repair. The one that merges second merges `main`.

**Then the reviewer rechecks this finding alone:** #995's properties 2 and 4, and the built files.

## Step 5 — the findings of the recheck

**Decided 2026-12-23 by the architect,** on the [recheck](../reviews/windows-plugins-1/feature-proof-claude.md#recheck-of-reviewer-1-at-070ea8e92) at `070ea8e92`. #995's property 4 states what has to hold, from its revision 4.

| Finding | Ruling |
| --- | --- |
| The component's own specifier through a pattern of `exports` | **The code is right, and the contract changes.** The import gives the very module, the build keeps it, and `instanceof` holds. To refuse it would refuse a component that works |
| `reviewer-2` | **Repaired in this unit.** The rule above holds in every order of the list. An order that decides whether a component builds can't be explained to an author, and the unit adds it |
| `reviewer-3` | **Repaired:** the architect wrote §2 of the [text](trait-flattener-plugin-text.md) again |
| `reviewer-4` | **Repaired in this unit:** a row. It is a witness of property 4 now |
| A package that is external in part | **The error stays, and property 4 names it.** The mirror case, a list that the build bundles and whose trait `external` names, stays a copy, as on `main`. #995 names it as not covered: the bundler does the same with every relative import of a module that it bundles, and the plugin would have to overrule the build's configuration |

**A pattern of `exports` alone stays an error.** The plugin doesn't derive a subpath from a pattern. The author has a remedy, to name the trait in the list by the specifier that the pattern gives, once the order doesn't matter. So the message must not say that no specifier of the package gives the module.

**What the implementer does:**

1. `reviewer-2`: a component's list builds in both orders, red before the repair in the second. One way is to choose the specifiers after the whole list is read. It isn't the only one.
2. The message of property 4.
3. The row of `reviewer-4`, which fails when a candidate is resolved from the trait's module.
4. The built files of `material-x`, `core`, `drag` and `tproc` stay as they are, byte for byte.
5. §5 of the text already names the new rows. Correct it if they differ.

**No Windows run is started,** as in Step 4. #988 isn't waited for: the merge of `main` comes after it. **Then the reviewer rechecks `reviewer-2` to `reviewer-4` alone,** in one reading with that merge when it has a conflict.

## Step 6 — which imports count, and where this property ends

**Decided 2026-12-23 by the architect,** on the [recheck](../reviews/windows-plugins-1/feature-proof-claude.md#recheck-of-reviewer-2-to-reviewer-4-at-a5b9e8799) at `a5b9e8799`. The code stays, and #995's property 4 changes, in its revision 5.

- **The specifiers that count are the ones through which the trait lists of the component's module are read,** those of a later component too. The code does that, and it has its row.
- **`reviewer-5` is a limit and isn't repaired.** Another import of the trait's module, such as a base's, isn't promised to count. The build may take it, and then the import is the package's own, or it fails with the error of property 4. The order of the components can decide which.
  - **Both results are safe.** A specifier is taken only when it gives the same file and stays external, so no order gives a copy.
  - **The author has a remedy that works in every order:** to name the trait in the list by the specifier.
  - **Not adopted: to count every import of the module,** or to refuse a base's in the order that builds. Each is code for a package that gives its trait's module through a pattern alone, by a subpath that isn't its path, and nobody has met one.
- **The property ends here.** Three rounds each found a rarer form. A further form is a finding only when it gives a copy with no message, or when a real package meets it. Otherwise a review names it and it holds nothing.

**The implementer has no work from this ruling,** and no further recheck is due for it.

**What the pull request closes.** Its description says `Closes` for #977, #979 and #995, and `Refs` for #976 and #978, whose property 3 is the text of the [flattener's document](trait-flattener-plugin-text.md) and of [`architecture.md`](architecture-text.md). Those two close with the pull request of the documents. The architect accepts the first three at the pull request's head, once `verify` passes there with the job `windows`, which property 2 of #979 needs.

## Not in this unit

- **Sources with CRLF line ends.** An author on Windows can have them, and the three plugins read them correctly, so this unit gets no work from them. That was read on Linux at `be900149d`, and #1012 has the report, `.plan/crlf-sources-1/crlf-sources-report.md`. The same reading found that the repository itself doesn't work in a clone in which git converts line ends. That is #1011, which #1012 repairs.
- **#1002 and #1003,** which a build has on every system.
- **#1029,** which a build has on every system too: a trait of a built package loses the traits that it composes. It was found while `reviewer-1` was read, and `main` has it.
- **#1033:** a package whose `.d.ts` takes a class from another file. `main` has it. It was read here for its evidence alone ([probe](probes/re-exported-declarations.ts.txt), [readings](checks/re-exported-declarations.txt)).

## Questions

None. The owner has decided the job and the budget.
