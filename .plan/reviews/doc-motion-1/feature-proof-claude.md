# #692's feature proof: the document reduced-motion sheet

The reviewer's feature proof of pull request #692, against [#671 r1](https://github.com/ausginer/material-x/issues/671), with decisions read at `91aa1706c`: [`repo:RD-153`](../../decisions/RD-153.md), and [`repo:RD-148`](../../decisions/RD-148.md) and [`repo:RD-149`](../../decisions/RD-149.md) as `RD-153` supersedes them. It reads branch `material-x/doc-motion-1` at **`91aa1706c`**, against the [plan](../../doc-motion-1/doc-motion-plan.md) and the implementer's [report](../../doc-motion-1/doc-motion-report.md). The implementation is `a1ba997a7`. The base is `c9c9cb236`, the merge of `main` after #660.

**Verdict: not accepted at `91aa1706c`, for one correction of the report (`reviewer-1`).**

- **The behaviour, the rows and the documentation meet #671 r1 and `RD-153`.** Each of #671's four required properties holds, and each row that it names discriminates. I repeated the mechanisms' mutations in the three engines.
- **`reviewer-1`, tier C:** the report's size figures don't reproduce. `complete` shrinks by 32 B, not 103 B. #671's property 4, that `complete` doesn't grow, holds.
- **`reviewer-2`, tier C, for the architect:** no row pins `RD-153` property 2's `push`. #671 r1 names no witness for it, so it doesn't block this verdict.
- **`verify` 48561471929 on `91aa1706c`: passed.** `firefox` 149205323977, `webkit` 149205323925 and `chromium` 149205323959 each pass `reduced-motion-document.browser.test.ts` (40 rows), `reduced-motion.browser.test.ts` (84), `private-properties.browser.test.ts` (50) and `select/select-motion.browser.test.ts` (4). `chromium` passed 336 files, the indicators' visual rows included. `static`, `docs` and `measurements` passed too.
- **Baselines:** the unit has no baselines proposal and needs none. It changes no screenshot, the pull request has no `record-baselines` label, and the indicators' visual rows passed in CI's `chromium` job.

## Scope

- **Read:** the diff from `c9c9cb236` to `91aa1706c`: `useCore.ts`, the document sheet, the host sheet, the three indicators' sheets, the comments in `ripple.ts` and in `vite-custom-element-assets`, the four test files and `tests/browser.ts`, `accessibility.md` and the README. Also #671 r1, `RD-153`, the plan and the report, and the production build's `core/styles/document/document.css.js`, `core/utils/useCore.js` and the three indicators' built sheets.
- **Runs, in slot e at `91aa1706c`, after `aube install` and `just build`, with Playwright's engines:**
  - **The affected files, unmutated** ([`checks/unmutated.txt`](checks/unmutated.txt)):
    - in Chromium: the four test files that the unit adds or changes, `select-motion`, `core/hidden`, and the three indicators' behaviour files;
    - in Firefox and WebKit: the four browser files that CI's run names.

    A first run of all the files together timed out in hooks while another slot's tests held the machine at a load of 60 to 69. No assertion failed, and the runs one file at a time passed.

  - **Mutations,** applied by [`probes/mutate.sh`](probes/mutate.sh) and run by [`probes/run.sh`](probes/run.sh) ([`checks/mutations.txt`](checks/mutations.txt)). The node rows' mutations are in the sources, because the node project builds the package before its rows.
  - **Size,** at the base and at the head on this machine ([`checks/size.txt`](checks/size.txt)).
- **Not covered:** Safari on macOS and iOS, a real change of the system setting, and a page that assigns `document.adoptedStyleSheets`, as the report says. I didn't repeat the implementer's run of the witness against the whole of `src` at the base. My mutations remove each part of the repair separately.

## The required properties

### Property 1: an element connected in the page's listener, in a microtask or after the change follows the new setting

- **The witness is #671's.** Its page creates its query and listener before any material-x module is evaluated, and it imports the elements with `import()`. Each browser file runs in a page of its own. It runs both of #655's sequences: the drawn element collected, or kept to connect again. It connects at each of the five moments and reads the four kinds, in both directions, and it calls no check.
- **The indicators' rules under `@media` again** (`media-queries`): Chromium passes. Firefox fails 12 rows, all of them for the kept element connected again. WebKit fails 15, all under `reduce`. That is what the probe read for the document sheet alone.
- **The rule in the host sheet and no document sheet** (`host-rule`): Chromium passes. Firefox fails 17 rows and WebKit 62, across the witness and `reduced-motion.browser.test.ts`. Firefox fails #660's row for an element connected again (#401), and WebKit fails the two `(#401)` rows of the press and the check.
- **The production build keeps the queries.** It writes `@media (prefers-reduced-motion:reduce){:root{--mx-mt:0}}` to the document sheet, `@container style(--mx-mt:0)` to each indicator's sheet, and `document.adoptedStyleSheets.push(css)` at the top of `useCore.js`.

### Property 2: the document's value reaches every element, through nested shadow trees

- **The nested row** reads `--_motion` as `0` on `mx-split-button`, its `mx-connected-button-group` and the group's `mx-button`, and `0` for the inner button's border-radius durations. The report says why it replaces #671's example `mx-radio`'s `mx-icon`: `mx-icon` has no multiplied duration.
- **It discriminates the middle host.** With `--_motion: initial` on `mx-connected-button-group`'s host alone (`group-initial`, Chromium), the nested row fails, with the split button's two duration rows and nothing else. With `RD-149`'s layered `initial` back on every host (`host-initial`), 60 rows fail in each engine, the nested row and #660's two rows included.
- **#660's two rows and the two `(#401)` rows of `select-motion`** pass unchanged in what they read, in the three engines. The rows' comments name `RD-153` property 1 in place of the mechanisms that went.
- **The node rows** read the document sheet's one rule, and the one renamed name in each multiplier and each style query. They also read that only the document sheet has a reduced-motion rule, and that only it and the indicators' sheets name the multiplier. Each of four source mutations fails at least one of them:
  - the linear indicator's query names another property;
  - the FAB's sheet sets the multiplier too;
  - the FAB's sheet has a reduced-motion rule that doesn't name the multiplier;
  - the document sheet's rule is on `:host` and not on `:root`.

### Property 3: #624's check takes one exception for every element

`FROM_DOCUMENT` holds `--_motion` alone, with its reason, beside `INHERITED`, which is unchanged. With the exception naming another property (`no-exception`), 23 rows fail in each engine, one per element with a multiplied duration. The probe read the same.

### Property 4: size

- **`complete` doesn't grow:** 46827 B at `c9c9cb236`, 46795 B at `91aa1706c`. `button/button`: 5926 B, then 5838 B.
- **None of the 43 rows grows.** The report's figures are `reviewer-1`.

### Documentation

- **`accessibility.md`.** _Reduced motion_ names the document sheet and the indicators' style queries. _Missing requirements_ lists `RD-153` property 8's three limits, each marked `[Docs]`, and property 7's ancestor.
- **The README.** Its new section says that loading material-x pushes one sheet, and shows an assignment that keeps it.
- **The indicators' `.mdx` pages** name the preference and not a mechanism, as the report says.
- **The comments** in `ripple.ts`, `css.ts`, `motion.ts`, `useCore.ts` and the indicators' sheets name the document sheet.

## reviewer-1: the report's size figures don't reproduce

- **Tier:** C. The repository records measurements to read them later. The measured property holds, and nothing that the package does or says is wrong.
- **Current behaviour.** The report's _Size_ gives `complete` as 46872 B at `c9c9cb236` and 46769 B at `a1ba997a7`, a change of −103 B. Built with `just build` and measured with `size-limit` on one machine, `c9c9cb236` gives 46827 B and `91aa1706c` gives 46795 B, a change of −32 B. `91aa1706c`'s material-x sources are `a1ba997a7`'s: only the README differs. Two builds of the head gave the same number. `button/button` reproduces: 5926 B, then 5838 B.
- **Why it is a problem.** #671's property 4 asks the report for Brotli bytes against `main` after #660 on the same build. The report's two `complete` figures differ from that measurement by +45 B and −26 B, and its delta overstates the saving three times. `CONTRIBUTING.md` §15 books only a measurement of what landed.
- **Evidence.** [`checks/size.txt`](checks/size.txt).
- **Required property.** The report's figures for `complete` and `button/button` are a measurement of `c9c9cb236` and of the implementation on one build, which a second build reproduces.

## reviewer-2: no row pins `RD-153` property 2's `push`

- **Tier:** C. Today's code is correct: `useCore` calls `push`.
- **Current behaviour.** With `push` replaced by `document.adoptedStyleSheets = [documentStyles]` (`assign`), every row passes in the three engines: the witness, `reduced-motion`, `private-properties`, `navigation-rail` and `core/hidden`. That is 472 rows in Chromium, and in Firefox and WebKit 470, with 2 skipped. That mutation drops a page's own adopted sheets. No row adopts a sheet before material-x is evaluated and reads it afterwards.
- **Why it is a problem.** `RD-153` property 2 says "never by assignment, so the page's adopted sheets stay", and the README now promises it. The suite can't see a change that breaks it. #671 r1's property 2 cites `RD-153` properties 1 to 4 but names no witness for property 2, so the implementer owed none.
- **Routing.** For the architect: whether #671 or `RD-153` gets a witness for property 2.
- **Evidence.** [`checks/mutations.txt`](checks/mutations.txt), `assign`, and `assign, in Firefox and WebKit`.
- **Required property.** `RD-153` property 2, as written.
