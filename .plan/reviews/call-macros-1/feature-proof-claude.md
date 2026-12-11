# #699, `@ydinjs/macros` iteration 2, call macros: feature proof

**Files read at `313fcbe19`**, the head of `macros/call-macros-1` and of #699, from `origin`, in slot d with a detached head. The branch merged `main` at `c52e80822`. Written by the reviewer on 2026-12-11, on the coordinator's task for #567.

**Governing records:**

- [`repo:RD-157`](../../decisions/RD-157.md), properties 1 to 11, with property 10 as amended at `fb9e66908` and property 9 as amended at `0fa67bfb8`, and the owner's answers Q1 (a) and Q2 (a);
- [`repo:RD-137`](../../decisions/RD-137.md), the properties that `RD-157` leaves standing;
- the [plan](../../call-macros-1/call-macros-plan.md)'s rows 1 to 13, mutations, measurement and documentation, and the implementer's [report](../../call-macros-1/call-macros-report.md).

**Verdict: not accepted at `313fcbe19`.** `verify` passed on the head, and three findings stand.

- **`reviewer-1`, tier A, for the architect:** `RD-157` property 4's rule for writing a replacement doesn't give the value that the call has wherever it stands. A replacement in parentheses that starts a statement after a line with no semicolon calls the previous line's value, and a number literal before `.` doesn't parse.
- **`reviewer-2`, tier A:** a call macro's `addImport` returns an existing import's local name even where a scope between the module and the call binds that name, so the replacement reads the local binding.
- **`reviewer-3`, tier B:** two decision status sentences are stale. `RD-137`'s paragraph on `RD-157` contradicts property 9 as amended, and the amendment of 2026-12-10 to `RD-157` doesn't say that #699 implements it.
- **Everything else holds.** Rows 1 to 13 are present with the witnesses that the report names. Each of the plan's 17 mutations fails its row at the head. Row 12's comparison holds at the head too, where the report's record predates the last change to the flattener.

## Scope

- **Read:** the diff from `c52e80822` to `313fcbe19`. In `packages/macros`: `src/expand.ts`, `src/vite.ts`, `src/types.ts`, the README, the example and the four test files. In `packages/vite-traits-plugin`: `src/plugin.ts` and the declared-read changes in `composition/` and `parts/`. Also `.agents/docs/trait-flattener-plugin.md`, which is owner-reserved, the decisions, the plan, the report and its `checks/`.
- **Ran,** in slot d at `313fcbe19`, after both packages' builds:
  - `packages/macros`'s `just test`: 203 passed in 5 files. `packages/vite-traits-plugin`'s `just test`: 314 passed in 13 files;
  - the implementer's [`mutate.py`](../../call-macros-1/probes/mutate.py), all 17 mutations ([readings](checks/feature-proof.txt));
  - the reviewer's [probe](probes/replacement.ts) of property 4's replacement and of `addImport` ([readings](checks/feature-proof.txt));
  - row 12 again, at the head: clean builds at `c52e80822` and at `313fcbe19`, compared by the sha256 of each file that the build wrote.
- **Engines:** the rows are Node tests, so no row has an engine. The flattener's change reaches every browser project's build, and CI's browser jobs are its evidence (`verify`, below). No mutation of this unit has a mechanism that engines implement differently.
- **Baselines:** no proposal, and none is needed. The unit changes nothing that a visual row draws, and #699 has no `record-baselines` label.
- **Not run:** Vite's dev server across a real reload, beyond row 10's dev-server tests, and the measurement, whose [figures](../../call-macros-1/checks/lookup-cost.txt) are read as recorded.

## `verify`

**Passed on `313fcbe19`:** run [48770826184](https://github.com/ausginer/material-x/actions/runs/48770826184). `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium`, `firefox` and `webkit` succeeded, and `records` was skipped.

- **The browser jobs that failed at `6b030cde3`** ([`checks/browser-jobs.txt`](../../call-macros-1/checks/browser-jobs.txt)) pass. `chromium` ran 343 files, all passed. `firefox` ran 241: 240 passed and 1 skipped. `webkit` ran 241: 239 passed and 2 skipped.
- **No job's log has the lines that marked the failure,** _"new dependencies found"_ or _"reloading"_, so the claim in [`checks/declared-reads.txt`](../../call-macros-1/checks/declared-reads.txt) that Vite does not re-optimize holds in CI.

## Rows

Each row's witness is where the report's table puts it, and the plan's items are present:

- **Rows 1 to 8** in `tests/call.node.test.ts` and `tests/plugin.node.test.ts`: the forms of a use and its non-uses, twelve shadowing scopes, the sibling's export rule with a sibling that records whether it ran, the lookups' count and the built-in modules in Vite and tsdown, the replacement's forms by expected text and by running, `importOf`, `macro-nested`, the order with its two counted parses, and the imports.
- **Rows 9 and 10** in `tests/builds.node.test.ts`: Vite's build and dev server, tsdown with its declarations and the strip, and the flattener in both bundlers and orders. Row 10 includes the declared reads of the amendment of 2026-12-11, which ask the host's resolver nothing for `only-declared` and leave the dev server's optimizer with no discovered dependency.
- **Row 11** in `tests/plugin.node.test.ts`: the `api`'s map is compared after a JSON round trip, with expected mappings that `@jridgewell/trace-mapping` decodes independently.
- **Row 12:** the report's [record](../../call-macros-1/checks/row-12-build.txt) was taken before `313fcbe19`, which changes the flattener's reads. The review ran it again at the head ([readings](checks/feature-proof.txt)). Clean builds at `c52e80822` and `313fcbe19` give 796 and 797 files. Each file that differs, or exists in only one tree, is under `packages/macros/` or `packages/vite-traits-plugin/`, and the other 776 files are identical. `just test` and `just typecheck` at the root are read from `verify`.
- **Row 13** in `tests/package.node.test.ts`, with `DecodedSourceMap` among the declarations' exports.

**The documentation** states the unit: the README's _Writing a call macro_, its codes, `expand()` and _Reading another module as the build expands it_; and in `trait-flattener-plugin.md`, the loader's expanded and declared reads, how the flattener finds the expansion, the context, the diagnostics, and two change-record rows. The owner-reserved document matches `RD-157` property 9 as amended and the code. Its claims about the README's replacement and `addImport` are covered by `reviewer-1` and `reviewer-2`.

## Mutations

All of them are the implementer's, and each was run again at the head ([readings](checks/feature-proof.txt)). Each fails its row with the count that the report gives:

| Mutation                                                    | Row | Fails |
| ----------------------------------------------------------- | --- | ----- |
| a decorator's own call counted as a use                     | 1   | 3     |
| a shadowed callee counted                                   | 1   | 12    |
| an unexported name refused as `macro-missing`               | 2   | 3     |
| the sibling run before the allowlist decides                | 2   | 2     |
| one lookup per call                                         | 3   | 1     |
| a built-in module refused as `macro-unresolved`             | 3   | 2     |
| every replacement as is                                     | 4   | 4     |
| every replacement in parentheses                            | 4   | 30    |
| a nested use expanded                                       | 6   | 2     |
| calls before decorators                                     | 7   | 1     |
| an argument's import removed with the call                  | 8   | 1     |
| the flattener's loader without the expansion                | 10  | 17    |
| the expansion in the plugin's own context                   | 10  | 1     |
| the flattener's place not mapped back through the expansion | 10  | 1     |
| the `api`'s map as `generateDecodedMap`'s native object     | 11  | 1     |
| the descriptor check's read expanded                        | 10  | 5     |
| a tuple alias's read expanded                               | 10  | 5     |

The review adds no mutation. Its findings are cases that no row covers, and each is shown by the probe rather than by a mutation.

## Findings

### `reviewer-1` (tier A): the replacement's rule doesn't keep the call's value wherever the call stands

- **Finding:** `RD-157` property 4 says that _"The replacement means the same wherever the call stands"_, and gives the rule: as is when it is a name, `this`, a literal or an expression in parentheses, and in parentheses otherwise. The README repeats it. The implementation follows the rule, but the rule doesn't give that property in two places.
- **Current behaviour,** from the [probe](probes/replacement.ts) at `313fcbe19` ([readings](checks/feature-proof.txt)):
  - A call macro used as a statement that follows a line with no semicolon, with a replacement that the plugin writes in parentheses: `let result = f` followed by `check('x')` expands to `let result = f` followed by `('x' || 'failed')`. JavaScript reads the parentheses as a call of `f`, so `result` is `f('x' || 'failed')`, a string. As written, `result` is the function `f`, and the build reports nothing.
  - A replacement that is a number literal followed by a member access: `answer().toFixed(1)`, with `answer` giving `42`, expands to `42.toFixed(1)` and fails the build with `macro-parse`, _"Invalid characters after number"_. A hand-written `(42).toFixed(1)` gives `'42.0'`.
- **Why it is a problem:** the first case is a different value at runtime, with no diagnostic. Code without semicolons is a common style, and a call macro used as a statement is a natural use, such as an assertion. The second case fails a build that the declaration's type accepts, and it blames the macro's text, though the text is a literal that the rule writes as is.
- **Required property:** a call macro's replacement gives the value that the call would give wherever the call stands, including at the start of a statement whose previous line has no semicolon and before a member access. Otherwise, `RD-157` and the README state the places where it doesn't, and the build reports them. Choosing between those is the architect's.

### `reviewer-2` (tier A): `addImport` returns an import's local name where a scope binds that name

- **Finding:** `addImport(specifier, name)` returns the local name of an existing import of the same name from the same specifier, wherever the macro's use is. A call macro's replacement can stand where a parameter or a variable of an enclosing scope binds that local name, and then reads that binding instead of the import.
- **Current behaviour,** from the [probe](probes/replacement.ts): the module imports `helper` from `./h.ts` and reads it elsewhere. Inside `function g(helper)`, a call macro whose replacement is `${context.addImport('./h.ts', 'helper')}()` expands to `return (helper());`. The call reads the parameter, and `g(() => 'parameter')` gives `'parameter'` instead of the import's value.
- **Why it is a problem:** the README says that `addImport` _"returns its local name, which is free in the module"_. The returned name isn't free where the replacement is written. The code is iteration 1's: a decorator macro's inserted text has the same hazard inside a class declared in such a function. Call macros stand anywhere, so the change makes the defect much easier to reach. A new import, by contrast, takes a name that no identifier of the module uses.
- **Required property:** the local name that `addImport` gives reads the requested import at the macro's use.

### `reviewer-3` (tier B): two decision status sentences are stale

- **Finding:**
  - `RD-137`'s paragraph _"Superseded in part 2026-12-10 by `RD-157`"_ says that `RD-157` supersedes property 7's first item _"because the flattener reads every module with its macros expanded"_. Since the amendment of 2026-12-11, `RD-157` property 9 expands only a module that the flattener reads for its code. `RD-157`'s own item on what it supersedes was changed to _"reads a trait"_ (its last paragraph). That paragraph's status, _"**Unimplemented:** iteration 2's unit implements `RD-157`"_, names no pull request.
  - `RD-157`'s amendment of 2026-12-10, the decoded map, keeps _"**Unimplemented:** the plan's section on the ruling gives the work, on this branch"_, with no _"**Implemented** by #699"_. The report says that #699 implements it, and row 11 shows it. The decision's heading paragraph and the amendment of 2026-12-11 already name #699.
- **Why it is a problem:** `documentation.md` §6, _A decision's status_: the pull request that implements a decision or an amendment updates its status sentence, and _"A pull request that implements a decision and leaves its status unimplemented has a finding."_ A reader of `RD-137` would also take the flattener to expand every module.
- **Required property:** `RD-137`'s paragraph says what `RD-157` property 9 now says, and each status sentence of `RD-137` and `RD-157` that #699 implements names #699. Amending the text of a decision is the architect's. Adding _"Implemented by #699"_ is the implementer's.

## Next

- `reviewer-1`: the architect rules on `RD-157` property 4. The implementer then changes the rows and code that the ruling asks for.
- `reviewer-2`: the implementer repairs it with a row that fails at `313fcbe19`. It needs no decision: the README already states the property.
- `reviewer-3`: the architect amends `RD-137`'s paragraph, and the implementer adds the status.
- A recheck reads the repairs, their mutations, and `verify` on the new head.
