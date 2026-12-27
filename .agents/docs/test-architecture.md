# Testing Architecture

This document explains _why_ `@ydinjs/material-x` testing is shaped the way it is. It is the shared reference for humans and agents who need to understand the model, judgment calls, and trade-offs behind the tests.

The **actionable rules** — where files go, how to name and route them, the interaction rules, and the definition of done — live in two skills, so agents load only what a task needs and the rules have a single home:

- **`test-component`** — writing/migrating a component's tests: placement, suffixes, Vitest project routing, rendering/interaction rules, and the definition-of-done checklist.
- **`test-visual-contract`** — the tproc-backed visual-contract layer: the bridge, oracle selection, `effective` vs `state`, bindings, and normalization adapters.

When a rule in a skill and the reasoning here disagree, the skill is authoritative for _what to do_ and this document for _why_. Do not restate skill rules here; link to them.

## The four layers

No single layer proves Material conformance. A component is well tested only when the relevant layers agree:

1. **Browser behavior and accessibility contracts** — public inputs and user-observable outputs in a real browser.
2. **Machine-verifiable visual contracts backed by tproc** — the rendered element agrees with the tokens tproc selected for it.
3. **Curated visual regression screenshots** — approved raster output that must not change without review.
4. **tproc source, processor, and CSS-generation node tests** — the token pipeline itself.

Each layer catches a different fault, and the value is diagnostic: the failing layer tells you _where_ the problem is (see [Failure interpretation](#failure-interpretation)).

## Goals

- Detect regressions in public behavior, browser semantics, accessibility, layout, styling, and composition.
- Verify tokenized Material 3 Expressive Web values without copying values into hand-maintained tables.
- Exercise the real custom element, shadow DOM, generated CSS, custom states, native pseudo-classes, and component context in a real browser.
- Make failures local and diagnostic.
- Keep visual tests reproducible on developer machines and in CI.
- Make expected coverage for every new component predictable.
- Keep production source and test infrastructure structurally separate while mirroring component ownership.

## Non-goals

- A coverage percentage from testing implementation details.
- Treating screenshots as proof of Material-spec conformance.
- Copying upstream Material data into fixtures.
- Running Storybook as the component test runtime.
- Testing every Cartesian product of property and state.
- Replacing targeted assertions with broad DOM/HTML snapshots.
- Claiming assistive-technology interoperability from DOM assertions alone.

## Core principles

### Test observable contracts

Prefer public inputs and user-observable outputs: attributes, properties, methods, events, focus, form data; native and ARIA semantics; `DOMRect` geometry; computed CSS on the rendered implementation; rendered pixels for curated compositions. Private shadow nodes may be queried when they are the only meaningful rendered target — their class names are test selectors, not public API, and tests must not mutate private nodes or `ElementInternals.states` to force a state reachable through the public API.

### Use independent observations

The defining rule of the visual-contract layer: a test must not compare two forms of the same generated value and call it conformance. Reading back the custom property tproc generated only proves tproc emitted its own value. A valid contract compares the tproc expectation against an independent browser observation (geometry or a computed style the browser resolved itself). The tproc node suite proves the pipeline is correct; component contracts independently prove that public inputs select those tokens and the rendered component consumes them. See the **test-visual-contract** skill for the mechanics.

### Prefer exact assertions

Assert token values and discrete state exactly, after canonical normalization. Tolerances are for documented browser boundaries only (subpixel geometry, color serialization) and must never conceal a one-pixel geometry error or a missing state style.

## Oracle hierarchy

Expected values come from different authorities depending on the contract.

| Contract | Primary oracle | Notes |
| --- | --- | --- |
| Tokenized Material value | tproc in its rendered context | Do not duplicate the value in a fixture. |
| Token selection and processing | tproc node tests | Covers context selection, normalization, grouping, inheritance, and rendering. |
| Browser behavior | HTML, DOM, ARIA, and form platform contracts | Prefer native behavior over reimplemented expectations. |
| Material behavior not encoded as a token | Material documentation or an approved design reference | Record source and review date. |
| Derived layout | Named formula over token inputs | Record the formula and why it is valid. |
| Composed appearance | Reviewed screenshot baseline | A regression oracle, not a Material source. |
| Accessibility support | Platform assertions plus targeted manual/browser-AT evidence | Automated rule engines are supplementary. |

**tproc is the tokenized visual source of truth.** The pipeline reads tproc's token store of Material's tokens, selects contextual values, normalizes them for CSS, groups them into component states, applies component-specific filtering and inheritance, and renders the token packages used by production CSS.

**One complete context selects a token's value, and no order of tags or entries does** (`repo:RD-28` property 9). The rendered context, `RENDERED_CONTEXT` in `packages/tproc/src/store/Store.ts`, names one tag for every context tag group: Material Expressive for third-party products on the web, with static fonts, and upstream's default for every other group. `store.select()` takes the entry whose every tag that context has. It has no fallback: a token whose tree has no such entry selects nothing. A token with no tree selects its first value. The converter refuses a store in which a token with a tree has no entry or more than one for the rendered context.

The `t` API takes no context, so a package reads its token sets in the rendered context, and a visual contract covers that context. Two kinds of value come from elsewhere:

- **The system colors** come from tproc's default theme, in its light scheme, and not from the store.
- **A value of another context** is read by naming the groups that differ, as in `store.select(token, { 'motion.scheme': 'standard' })`. tproc's `default/motion-effects` module reads the springs of both motion schemes so, and a package takes a standard one by its name.

tproc's node tests pin the selection. They also compare the type styles and the system colors that the rendered context selects with the ones that material-web publishes.

**Upstream Material and Figma remain validation sources** — for importing/refreshing tokens, reviewing whether the rendered context selects the intended variant, validating a non-token requirement, establishing a screenshot baseline, or investigating a suspected discrepancy. The token store can be inspected directly with the **use-tokens-db** skill (resolved values, reference trees, deprecation) — for validation and debugging only, never as a contract oracle, since tproc reads the same store. Any non-token literal in a fixture carries provenance, a review date where appropriate, and why it cannot come from tproc. A Material 3 guidance page is read from its copy in `m3-spec/` with the **use-m3-spec** skill. A literal that a page states cites the official page as its provenance, not the copy, and no test reads the copy (`repo:RD-94` property 11).

**axe-core is a supplementary rule engine for the accessibility of material-x's elements** (`repo:RD-57`). `packages/material-x/tests/axe.browser.test.ts` runs it in the `browser` project, in Chromium only. It covers every element that a runtime entry of `files.json` defines, in the states that change the element's role, name or ARIA. It runs axe's default rules on each row's fixture alone, without `color-contrast`, because contrast belongs to the palette and the page's theme.

- **The expected violations of a row are exact.** A known violation is listed in its row, by its rule, its target and the finding or decision that owns it. A violation that isn't listed fails the row, and so does a listed one that is gone.
- **A pass doesn't prove that an element is accessible.** axe reports only what it has a rule for. It doesn't see a role that a host has through `ElementInternals`, and it names an `mx-icon` by its text, which the browsers leave out of a control's name. What it can't decide, its `incomplete` results, isn't asserted. So a component's accessibility contract stays in the rows that assert it, and no such row is removed because axe passes.

## Data flow and verification boundaries

```text
tproc token store (packages/tproc/tokens), converted from Material's DSM tables
  -> tproc store selection in the rendered context
  -> processToken / processTokenSet normalization
  -> TokenPackageProcessor grouping, filtering, adjustment, and inheritance
  -> TokenPackage rendering
  -> generated component CSS
  -> runtime attributes, context, and ElementInternals states
  -> computed layout and pixels in Chromium
```

Testing places an assertion at each meaningful boundary: store/processor node tests verify source selection and transformation; package contract node tests verify grouping, inheritance, adjustments, state paths, and selector rendering; browser visual-contract tests compare independently resolved package values with actual geometry and computed styles; visual regression tests detect composed raster changes not economically described by individual properties.

If only the final screenshot exists, failures are hard to diagnose. If only tproc tests exist, a component can select the wrong runtime state while the pipeline stays correct.

## What screenshots prove — and don't

A reviewed baseline says "this approved rendering must not change without review." It does **not** say "this rendering is correct because it matches a file the same implementation produced." So initial and updated baselines are reviewed against passing behavior + spec contracts, the relevant Material/Figma reference, the intended `@ydinjs/material-x` theme, and expected environment changes. Baselines are committed artifacts. They are recorded only by the recording workflow on GitHub's runner, which proposes changed baselines in a pull request; the owner reviews every changed baseline and merges the proposal. Before his review, the unit's review inspects every image that the proposal adds or changes, through the `baselines` pass, and its result informs his review without replacing it (`repo:RD-112`). The gate never writes, updates or approves a baseline (`repo:RD-13`).

Screenshots are valid only for a pinned environment: the Chromium build that the locked `playwright` package pins, text in Roboto from a locked package with no system font fallback, the vendored icon font, headless mode, device scale/viewport, and color scheme/theme. Baselines are recorded and compared on GitHub's `ubuntu-24.04` runner only, because a screenshot recorded elsewhere does not reproduce there. Visual tests don't run locally. Changing the Chromium build or the fonts re-records the baselines in a pull request of its own (`repo:RD-9`, `repo:RD-13`). Broader browser/platform runs are scheduled or manual until their baselines and maintenance cost are justified.

**The role that opens a pull request adds the `record-baselines` label** when its unit adds a visual row, changes what one draws, or changes a fixture or a style that a visual row reads. It adds the label with the pull request, as `gh pr create --label record-baselines`, or with `gh pr edit --add-label record-baselines` as soon as the need is known. The workflow removes the label after each run, so a later push that changes what a visual row draws, such as a review's remediation, is followed by the label again, added by the role that pushed. The coordinator may add it when it reads a visual failure that the unit explains and the label is missing. A unit that uses the label is armed only after its proposals have merged, as [`coordinator.md` §Arm a pull request](coordinator.md#arm-a-pull-request) says. A visual failure that the unit doesn't explain isn't recorded: it is a finding or an environment change, and goes to the owner (`repo:RD-13` property 9). **A branch that changes `.github/` is the exception,** because its labeled run uses the branch's own workflow files with a write token. Before each addition, every role that adds the label, the coordinator too, runs `git fetch origin <base> <head> && git diff --quiet origin/<base>...origin/<head> -- .github/` with the pull request's base and head branches, from whatever checkout it works in. When the command exits 0, the role adds the label. Otherwise it doesn't, and says so in its closing message, and the owner adds the label after reading those changes. The owner still reviews each proposal's images and merges it (`repo:RD-77`).

**The comparator sees a state layer.** The visual project compares at one pixelmatch threshold, set in its browser configuration in `.scripts/vitest/vitest-config.ts`. It is chosen so that a state layer at the tokens' lowest opacity, the hover layer's 0.08, on the fixtures' white surface fails a comparison. No mismatched pixel is allowed, and no row overrides the value. So a row titled _hovered_ or _focused_ fails when its layer disappears, and any other change of that size is a baseline change for the owner's review. The tproc-backed spec rows still prove the layer's color and opacity against the tokens; a screenshot proves only that the approved rendering didn't change. Evidence: the [threshold reading](../../.plan/state-layer-visual-1/checks/threshold-reading.md), on the runner, chose 0.01; Vitest's default of 0.1 missed the focus and hover layers (`repo:RD-23`).

**The comparator counts antialiased pixels.** So a row fails when the colour of a line one device pixel wide changes. The visual project draws at device scale 1, so every 1px border, outline, divider and ring in a visual row is such a line. That includes a line between a darker and a brighter area, such as a ring around a filled container, which the comparator classes as antialiased: with antialiased pixels excluded, its colour can change and the row passes. Evidence: the [reading](../../.plan/screenshot-aa-1/checks/aa-reading.md), on the runner, passed every row in every job with antialiased pixels counted, and the [switch-ring probe](../../.plan/screenshot-aa-1/checks/switch-ring.txt) counts a recoloured ring's pixels with them counted and none with them excluded (`repo:RD-89`).

## Avoiding false confidence

A tproc-backed contract proves the component selected the intended production package and effective state, that runtime state and CSS selectors applied it to the right element, and that the final rendering agrees with the token contract. It does **not** independently prove upstream Material data is correct — DB/processor tests, source-review workflows, and occasional Figma/Material review provide that. Never use a baseline update to make an unexplained spec-contract failure pass.

## Failure interpretation

| Failing layer | Likely fault |
| --- | --- |
| Behavior only | Runtime controller, platform semantics, lifecycle, events, forms, or ARIA |
| tproc node only | Source/context selection, normalization, grouping, inheritance, adjustment, or rendering |
| Spec contract only | Package choice, runtime state, selector mapping, CSS consumption, or derived layout |
| Screenshot only | Composition, clipping, raster detail, font/environment drift, or an uncovered visual property |
| Spec contract and screenshot | Likely real visual conformance regression |
| Behavior and screenshot | Interaction/state transition changed visible output |
| All layers | Broad source, build, theme, or component regression |

Before updating a screenshot, inspect: tproc's rendered context; contract ID and effective state path; expected token name and resolved value; actual public inputs and custom states; actual computed property or geometry; environment and font versions.

## Run lifecycle

**Every Vitest process this repository starts executes at most one test run.** A root run, a per-package run and an ordinary run started from the editor each start a process, run once, release their browser providers and end.

- **The whole repository** runs in one process: `just test` from the root, against `vitest.config.ts`. It contributes the same projects the per-package configurations do, so the coverage is identical.
- **One package** runs its own configuration unchanged: `cd packages/<name> && just test`.

**Browser projects are serialized, one per `sequence.groupOrder`, assigned from 1.** When the first test module of a later group starts, every browser project in an earlier group has its provider closed and its Chromium exits — the earliest point at which the earlier group is provably finished. A project occupying the _final_ group is never released this way, because a boundary is another group starting; it is released when the process closes. Both paths return Chrome to its baseline before the process exits, and `MX_TEST_TEARDOWN_LOG=1` prints one line per boundary release.

**Every project the shared factory declares sets `extends: false`,** so a project's configuration is what the factory gave it and the config file is evaluated once. Since Vitest 5 an inline project otherwise re-evaluates the file that declares it, and each copy brings its own one-shot reporter.

**A project's global setup does not throw for a failure it can foresee,** because Vitest ends the whole run for every project. It passes the failure to that project's files, which raise it, so one package's failed build leaves the others' results standing.

**A run's verdict is its exit status.** A real close failure at a group boundary sets it whichever reporters are selected, but only Vitest's base reporter family prints the error: `default`, `minimal`, `verbose`, `dot` and `tree`. `json` reports rows and does not carry it, so its `success` can read true on a run that exits 1. **A route this repository tracks keeps a base-family reporter in its list and reads the exit status.** Every current route does. A reporter selected by hand elsewhere is allowed, and without a base-family reporter beside it may give only the exit status: [`repo:RD-3`](../../.plan/decisions/RD-3.md).

**Test watch and VS Code Continuous Run are retired**, and so is `vitest --watch` in any form for tests. A rerun would arrive in a process that has already released its browsers, so the modes that depend on one are withdrawn by intent rather than left to fail quietly. A second run raises before any module executes:

```
this Vitest process has already executed a test run. Test watch and VS Code
Continuous Run are retired: every Vitest process this repository starts runs
once, releases its browser providers and ends. Start a new process for the
next run.
```

A run whose filter matches nothing does not spend the process's execution: Vitest emits a run start for it and executes nothing, so a mistaken filter followed by a real run still works.

**Only _test_ watch is retired.** Build and development watch are untouched — `just docs-dev`, Vite's and tsdown's own watchers, and the CSS plugin's invalidation all remain, and repeated CSS generation on every rebuild is exactly what the per-generation evaluation isolate is built for.

**The contract is declared, not detected.** No in-process signal separates an ordinary editor run from a continuous one — the editor creates Vitest with `watch: true` for both — so `watch` is not evidence of anything here. The contract is installed by a plugin in the shared factory rather than by a configured reporter, because `--reporter` replaces the configured list wholesale and would take the contract with it.

## Reproducibility and token-source maintenance

tproc reads only its committed token store, `packages/tproc/tokens/`, and has no network path, so CI and test runs can't refresh the source of truth. A token-source update is an explicit maintenance operation, run with the `use-tokens-db` skill, that writes the store from one dated site release and arrives as a pull request with a report. Tests use tproc APIs and never read the store's files directly.

When token sources intentionally change: review the values selected in the rendered context, and their provenance; run all tproc node tests; inspect component spec-contract changes; review visual diffs; update baselines only after the new contract is approved; keep token-source and unrelated component changes separate where practical.

## CI policy

Every change that reaches `main` must be gated on: formatting, linting, typechecking; every package's node and declaration tests, tproc's included; behavior and accessibility browser tests and spec-contract browser tests, each in Chromium, Firefox and Playwright's WebKit, on Linux and headless; the curated Chromium visual suite; the docs site, built and loaded in Chromium; and the build plugins' tests on Windows. [Which run has which engines](#which-run-tests-in-which-engines) is below. The site's tests run in jobs of their own, `site-chromium`, `site-firefox` and `site-webkit`, beside the jobs with every other package's tests in the same engines (`repo:RD-254`). CI runs on plain GitHub-hosted runners. Every job runs on Linux but one: `windows` runs all the tests of `@ydinjs/vite-traits-plugin`, `@ydinjs/vite-custom-element-assets` and `@ydinjs/macros` on `windows-2025`, in every run that isn't reduced and with no path filter, because an author's build runs these packages there too (`repo:RD-231`). It runs one recipe of the root `Justfile`, `just test-build-plugins`, which gives the same rows on Linux. A build plugin that has to work on Windows joins that recipe. A test of these packages that compares a path expects the form in which the host writes it: Vite writes `/` on Windows too, and rolldown, tsdown and Node write `\`. Chromium, Firefox and WebKit are the builds the locked `playwright` package pins. Real Safari runs outside the gate, in `.github/workflows/safari.yml`: weekly, and by hand on any branch, tag or commit. No rule requires it, and a failing scheduled run opens or comments on an issue labelled `safari`. Its Safari is the one a named macOS runner ships, and it isn't pinned (`repo:RD-12`). An implementer's local runs are Chromium only; a review's run the three engines ([below](#engines-in-development-and-in-review)). Visual results are read only in CI, and a change that only Safari can see starts the Safari workflow on its branch (`repo:RD-13` property 8). The gate uploads screenshot actual/diff artifacts on failure and never writes, updates or approves a baseline; a separate recording workflow proposes baselines in a pull request (`repo:RD-13`).

Size, allocation and speed checks are outside the gate: CI reports them, and a pull request gets a comment showing how sizes changed, but they never fail the build. Coverage from the `chromium` job is uploaded to Codecov, and the site's tests measure none. Coverage reports are diagnostic; a global percentage is not a substitute for the contract categories above.

**The gate is on.** `.github/workflows/verify.yml` runs on every pull request that is not a draft, on every entry of the merge queue and on every push to `main`, in the pinned visual environment. The ruleset on `main` requires its `verify` check, on the pull request and in the queue, so a pull request whose `verify` fails in either can't merge. The record: [`repo:RD-2`](../../.plan/decisions/RD-2.md); the design: `repo:RD-6` to `repo:RD-9`, `repo:RD-12`, `repo:RD-13` and `repo:RD-14`. The same workflow deploys the docs build it loaded to GitHub Pages, from `main` only.

Scheduled or manual jobs may add the full visual state matrix, dark/contrast theme expansion, RTL/zoom/forced-colors/reduced-motion resilience, and targeted accessibility-tree or manual AT validation.

### Which run tests in which engines

**A pull request's `verify` tests in Chromium, and the merge queue's in Chromium, Firefox and WebKit** (`repo:RD-248`). So nothing reaches `main` before the three engines have passed on the tree that it lands with, and an accepted pull request can still fail in the queue.

| Run of `verify` | Firefox and WebKit |
| --- | --- |
| A pull request | No, unless it changes `.github/`, a `vitest.config.ts`, `.scripts/vitest/`, `package-lock.json` or `.scripts/checks/ci-scope.ts` |
| An entry of the merge queue | Yes |
| A push to `main` | No, when the queue has run them on the same commit. Otherwise yes |
| Started by hand, with `gh workflow run verify.yml --ref <branch>` | Yes |

Each of these runs also has every other job of the gate except `records`. A run with the two engines is a **full run**. A run that `[noci]` reduces (`repo:RD-15`) isn't in the table: `records` is the only job of the gate that it has, so it has no tests in a browser.

## Engines in development and in review

Development runs in Chromium, a review runs in the three engines, and the merge queue runs the whole suite in each (`repo:RD-62`, `repo:RD-248`).

- **An implementer runs Chromium:** rows, suites, witnesses and probes. The pull request's `verify` runs every row in Chromium, and the merge queue's in Firefox and WebKit too.
- **The exception is a row that can't show its property in Chromium,** because the defect or the code path exists only in another engine, or the row has an engine condition. That row and its witness run in the engines that show it, that file only. Reproducing a CI failure is the same.
- **The implementer doesn't wait for CI.** The report names the head, and says that `verify` is pending or gives its result. A failure returns to the implementer. Nothing is accepted or proposed for merging until `verify` passes on its head, and a reduced run counts (`repo:RD-15`). A unit whose subject is CI, the harness or an engine's configuration reads a [full run](#which-run-tests-in-which-engines) before it reports, and starts one by hand when its pull request's isn't full.
- **A feature proof runs the affected files, unmutated, in the three engines.** They are the test files that the unit adds or changes and the files that test the source it changes.
  - **Locally,** one engine at a time with nothing else running, and so are the mutations below. The reviewer's own probes run in the engines that their question is about.
  - **When `verify` has a full run** on the reviewed head, or on the last commit before it that changed more than records, the review reads Firefox and WebKit from that run instead. It names the run, and the affected files pass in its Firefox and WebKit jobs.
  - **When the affected files are most of a package's browser tests,** the review starts a full run by hand on the reviewed head and reads the two engines from it.
  - **When that run is pending,** the review does the rest and reports it pending. Its verdict for Firefox and WebKit waits for that run, and nothing is accepted before it.
  - **When it fails,** a failure of a row in the affected files is the review's finding, reproduced in its engine, that file only. Any other failure is named in the report, and the affected files' results are read from the job's log. A run that didn't reach them gives the review no pass in that engine until a run on its head does.

  It doesn't repeat the whole suite. The local runs and the named run are the review's evidence. Visual stays CI's.

- **The mutations that a feature proof repeats in the three engines:**
  - for each required property, the one that removes its mechanism;
  - each whose mechanism engines implement differently, such as focus and Tab, selectors with a fallback, the accessibility tree, forms and restoration, pointer and touch, top layer and popover, scrolling, layout rounding, animation and timers, custom element and slot timing;
  - each that survived, was called equivalent, or that the reviewer doubts.

  The others are read from the implementer's Chromium record, and the report lists both groups. A mutation that a row catches in one engine and not in another is a finding, unless the row or the contract says why.

- **A recheck** does the same for what the remediation changed.
- **A unit with no feature proof** has Chromium for its rows and its witnesses, and its record says so. Its rows run in Firefox and WebKit first in the merge queue. A contract that changes source, with a property whose mechanism engines implement differently, asks for a feature proof.
- **A contract** says _Rows_ and _Witness_ with no engine, and names one only where one engine alone shows the property. In a contract that already says _in the three engines_, that is the review's for witnesses and affected files, and the merge queue's for rows. A closing condition is met the same way. Runs already made stand.
- **A reading whose question is about engines** runs in those engines, whoever makes it.

To run one file in another engine: `MX_TEST_ENGINES=firefox aube exec just test <file>` in the package, or `webkit`. The devcontainer installs Playwright's Chromium, Firefox and WebKit when it is created and each time it starts.

## Implementation roadmap

The architecture is being adopted incrementally. Status is tracked in the tests themselves and the Vitest config (`.scripts/vitest/vitest-config.ts`), not duplicated here. Remaining sequence:

1. Grow the Node-side visual-contract registry and normalization adapters as components adopt the spec layer.
2. Extend the curated visual matrix. The pull-request gate and its pinned environment are in place (`repo:RD-2`).
3. Retire exploratory consistency documents once their evidence is captured by executable tests or retained as historical design context.
