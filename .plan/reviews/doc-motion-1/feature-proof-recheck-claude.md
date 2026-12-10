# #692's recheck: the page's adopted sheets, and the report's size

The reviewer's recheck of pull request #692, against [#671 r2](https://github.com/ausginer/material-x/issues/671), with decisions read at `abcd310ae`. It reads branch `material-x/doc-motion-1` at **`bc8ee24ca`**, the implementer's remediation of the [feature proof](feature-proof-claude.md) at `abcd310ae`. #671 r2's Amendment 2 adds to property 2 a witness for `repo:RD-153` property 2, on the architect's ruling that `reviewer-2` is owed before the merge.

**Verdict: accepted at `bc8ee24ca`.** `verify` 48571600370 passed on that head.

- **`reviewer-1` is repaired.** The report, `checks/size.txt` and the pull request's description give `complete` as 46827 → 46795 B, −32 B, and `button/button` as 5926 → 5838 B. These are the feature proof's figures.
- **`reviewer-2` is repaired.** The two new rows are Amendment 2's witness. Each mutation that the witness names fails them, in Chromium, Firefox and WebKit.
- **The implementer's one WebKit failure didn't recur.** It didn't happen in 30 local runs or in CI's `webkit` job.
- **Baselines:** no proposal. The remediation adds two non-visual rows and changes no source.

## Scope

- **Read:**
  - the diff from `abcd310ae` to `bc8ee24ca`: `tests/reduced-motion-document.browser.test.ts`, the report, `checks/size.txt`, `checks/push-mutate.sh` and `checks/push-mutations.txt`;
  - #671 r2 and the pull request's description;
  - the witness file's static imports, `tests/browser.ts` and the setup file `tests/support/browser-setup.ts`.
- **Runs, in slot e at `bc8ee24ca`, one engine at a time** ([`checks/recheck.txt`](checks/recheck.txt)):
  - the witness file, unmutated, in Chromium;
  - mutations `assign` and `per-element` in the three engines, by [`probes/mutate.sh`](probes/mutate.sh) and [`probes/run.sh`](probes/run.sh);
  - the witness file, unmutated, 30 times in WebKit.
- **From CI,** `verify` 48571600370 on `bc8ee24ca` passed: `chromium` 149241376661, `firefox` 149241376562 and `webkit` 149241376749. In each job, the witness passes 42 rows, `reduced-motion.browser.test.ts` 84, `private-properties.browser.test.ts` 50 and `select-motion.browser.test.ts` 4, and the whole run passes.
- **Not repeated:** the size reading. The figures now in the record are the feature proof's own, from [`checks/size.txt`](checks/size.txt).

## reviewer-2: the page's adopted sheets stay

**The rows are #671 r2's witness:**

- **The page's sheet comes first.** The file adopts a sheet of its own, by assignment, at the top of the module. Its static imports are `vitest`, `vitest/browser` and `./browser.ts`, and neither `browser.ts` nor the setup file imports a material-x module. So the sheet is adopted before any material-x module is evaluated. The elements come from the file's `beforeAll`, with `import()`.
- **The rows draw elements of more than one kind:** the four kinds of property 1.
- **The first row** reads that `document.adoptedStyleSheets` holds the page's earlier sheets, the same objects in the same order, followed by exactly one sheet. It checks the length, and the identity of each earlier sheet with `toBe`.
- **The second row** reads the page's `--page-mark` on the document's root as the page's value.

| Mutation of `useCore.ts` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `assign`: `push` replaced by `document.adoptedStyleSheets = [documentStyles]` | both rows fail | both rows fail | both rows fail |
| `per-element`: the module-level `push` moved into `useCore`, once for each element | the sheets' row fails | the sheets' row fails | the sheets' row fails |

- No other row of the file fails under either mutation, and unmutated the file passes 42 of 42 in Chromium.
- The implementer's [readings](../../doc-motion-1/checks/push-mutations.txt) agree, row for row.
- `assign` is the mutation that survived in the feature proof. The witness now catches it.

## reviewer-1: the report's size

- **The report's _Size_** gives `complete` 46827 → 46795, −32 B, and `button/button` 5926 → 5838, −88 B. It reads them with the root's `just size-reading` in a fresh worktree, which builds every measured package.
- **It says why −103 B was wrong.** Slot b had a stale `@ydinjs/drag` build, which `complete` bundles through the sortable list, and material-x's own `just build` doesn't rebuild drag. Rebuilding drag in that slot gave 46795.
- **The pull request's description** gives the same figures and says why the earlier one was wrong.

## The WebKit failure in the implementer's first run

- **What the record says:** in the implementer's first unmutated WebKit run at `abcd310ae` with the new rows, one of property 1's rows failed: _should follow reduce for a new element in the page's listener_. The record doesn't say which kind failed, or what was read. Five more runs with the new rows passed, and so did three without them ([`push-mutations.txt`](../../doc-motion-1/checks/push-mutations.txt)).
- **What I read:**
  - 30 unmutated WebKit runs of the file at `bc8ee24ca`, all 42 of 42. The 10 runs that recorded the load ran at 4.1 to 6.3;
  - CI's `webkit` job on `bc8ee24ca`, 42 of 42;
  - the feature proof's WebKit runs, and CI's `webkit` job on `91aa1706c`.
- **Weighed:** the failure happened once in the implementer's 9 runs. It didn't happen in my 30, or in CI's runs at either head. Without the transcript, I can't say whether it was the defect, which in WebKit reads the old setting for a new element in the listener, or a property of the run. It isn't a finding of this recheck, because nothing reproduces it.
- **If it recurs,** the row's failure message names the kind and the reading. With that, the next reader can tell the defect from the run.
