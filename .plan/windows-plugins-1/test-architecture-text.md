# The text of `test-architecture.md` for the job on Windows

**What this is.** The change of [`test-architecture.md`](../../.agents/docs/test-architecture.md) that `repo:RD-231` needs. The unit doesn't change the document: a change to project documentation has a pull request of its own, which the owner merges. It lands after the unit's pull request. It is written against `ed73d0c24`.

## §CI policy, the first paragraph

After _"the docs site, built and loaded in Chromium."_, which ends the list, replace the full stop with a semicolon and add:

> and the build plugins' tests on Windows.

After _"CI runs on plain GitHub-hosted runners."_ add:

> Every job runs on Linux but one: `windows` runs all the tests of `@ydinjs/vite-traits-plugin`, `@ydinjs/vite-custom-element-assets` and `@ydinjs/macros` on `windows-2025`, in every full run and with no path filter, because an author's build runs these packages there too (`repo:RD-231`). It runs one recipe of the root `Justfile`, `just test-build-plugins`, which gives the same rows on Linux. A build plugin that has to work on Windows joins that recipe. A test of these packages that compares a path expects the form in which the host writes it: Vite writes `/` on Windows too, and rolldown, tsdown and Node write `\`.
