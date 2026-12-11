# #708, the evidence for #707: review

**Files read at `58d345a1c`**, the head of `macros/dev-server-lookup-1` and of #708, from `origin`, detached in slot d. The branch is one commit on `main` `1e2b8aba5`.

Written by the reviewer on 2026-12-11.

**Governing records:** #707 r0, and [`repo:RD-137`](../../decisions/RD-137.md) properties 3 and 7, which its body names.

**Verdict: `58d345a1c` is accepted. The evidence holds, #708 changes the record only, and `verify` passed on the head.** The architect's probe gives the recorded output in two runs here, and that output supports #707's _What happens_ and its _Evidence_. One finding concerns #707's body and not the pull request: `reviewer-1`, tier B, for the architect.

## Scope

- **Read:** the two files that #708 adds, `packages/macros/src/vite.ts`'s lookup and `packages/macros/bind.js` at the head, #707 r0, and `verify` on the head.
- **Run:** the architect's probe, two runs, and the reviewer's [probe](probes/not-allowed.ts) for #707's property 2, two runs, both from `packages/macros` after its build. [Readings](checks/evidence.txt).
- **Not applicable:** browser engines and mutations, because the probes run Vite in Node and #708 changes no source and no test. No baselines proposal exists, because nothing draws differently.
- **Not run:** a module served by the dev server is not executed. That `@bind` throws on the dev server is read from `bind.js`, whose `bind` throws `@bind runs only through @ydinjs/macros` unconditionally, and from the served module, which keeps `@bind` and imports the optimized copy of `bind.js`.

## The probe and its record

- **The output matches [the record](../../dev-server-lookup-1/checks/dev-dependency.txt)** line by line, except for the `?v=` hashes, which change with each run. For both cases, `dependency/mark.js` with `allow: ['dependency']` and `@ydinjs/macros/bind.js`: `vite build` gives `expanded`. The dev server with the default optimizer resolves to `node_modules/.vite/deps/…` and gives `decorator kept; NOT expanded`. With the package in `optimizeDeps.exclude`, it resolves to the package's file and gives `decorator removed; expanded`.
- **The probe observes the lookup's own resolution.** Its `probe-resolution` plugin calls `this.resolve(specifier, importer, { skipSelf: true })`, as `vite.ts`'s `lookup` does, and `siblingOf` of an id under `.vite/deps/` names no file. The `optimizeDeps.exclude` case is the discriminating control: the same tree, plugin and import expand when the resolution reaches the package's file.

## The pull request

- **Records only:** `.plan/dev-server-lookup-1/probes/dev-dependency.ts` and `.plan/dev-server-lookup-1/checks/dev-dependency.txt`, both added. No source, test or configuration changes.
- **Handoff:** `oxfmt --check` passes on the probe. `git diff --check` is clean. Lint does not apply: `.plan/` is ignored by oxlint and ESLint. The commit message is subject-only, with a `Co-Authored-By:` trailer and no session link. The description says `Refs #707`, with no closing keyword. The record names the commit, Vite's and Node's versions, the date and the run command.
- **`verify` passed on `58d345a1c`:** run [48767305593](https://github.com/ausginer/material-x/actions/runs/48767305593). `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium`, `firefox` and `webkit` succeeded, and `records` was skipped.

## Findings

### `reviewer-1` (tier B): #707's property 2 says "still", and the dev server does not fail today

- **Finding:** #707's property 2 reads _"A package that `allow` doesn't name still fails with `macro-not-allowed` on the dev server."_ At `58d345a1c`, with the default optimizer, the dev server serves such a package's decorator macro unexpanded and raises no error.
- **Current behaviour:** the lookup resolves the import to `node_modules/.vite/deps/…`, finds no `.macro` sibling there, and returns before the `allow` check. The `allow` check runs only when the import resolves to the package's own file, as with `optimizeDeps.exclude`.
- **Why it is a problem:** "still" tells the repair that the property holds today and must be preserved. The property's witness fails at `main` and passes only after the repair, so it is a required change and not a preserved one. _What happens_ names only allowed packages, so the body doesn't state that the dev server bypasses `allow` too. No program behaviour depends on the wording.
- **Evidence:** the reviewer's [probe](probes/not-allowed.ts), the architect's tree with `allow: []` and `vite build` left out, two runs ([readings](checks/evidence.txt)): `dev server, default optimizer: served; decorator kept`, and `dev server, optimizeDeps.exclude ['dependency']: fails: [macro-not-allowed] …`.
- **Required property:** #707's body states what the dev server does today with a decorator macro of a package that `allow` doesn't name, and property 2 doesn't describe that behaviour as one that holds today.
