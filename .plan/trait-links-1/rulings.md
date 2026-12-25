# Rulings on the feature proof of #1003

**By the architect, 2026-12-25,** on the four findings of the [feature proof](../reviews/trait-links-1/feature-proof-claude.md) of #1134, read at `b2b2df714`. The contract is #1003, which these rulings bring to revision 3. No decision changes. This file has the reasons and the work that is left, and the issue has the properties and the witnesses.

I ran the reviewer's forms again, and added sections K to N to them ([probe](probes/rulings-forms.ts.txt), [readings](checks/rulings.txt)). A [provisional change](probes/rulings.diff.txt) of the plugin shows that the rulings hold together. With it, the plugin's 1053 rows pass and the page gives the same results. It isn't the code to write.

## reviewer-1: the module runner is inside the contract

**Accepted, tier A.** Property 1 says _"on Vite's dev server"_ and makes no exception for the environments that a server runs. The unit made a case worse that worked: one version, `instanceof` true on `main` and false now, with no message.

**What must hold is property 7 of the issue.** In short: there, the component reaches a module in `node_modules` by a specifier when one gives it the same file, and by the path only when none does.

- **Why the specifier:** Vite's runner leaves an import to Node only when it names a package. A path is always evaluated by the runner itself, so it is a second instance of what Node loads.
- **The reason for the path doesn't exist there.** On a page, the plugin avoids the specifier because the host would register it with the optimizer. The runner leaves a package to Node before the optimizer is asked.
- **It is wider than the finding says.** The same break happens with `ssr.optimizeDeps.include` and with `ssr.optimizeDeps.noDiscovery: false`, where the environment has an optimizer. So "an environment without an optimizer" is the wrong condition.
- **One form was wrong on `main` too:** a list that spreads `dep`'s own list. The written specifier is relative there, but `dep/named.js` gives the same file.

**What is given up: one instance where no specifier gives the file.** This is the case of two versions, of a `dep` out of reach, and of a module that `exports` doesn't name. The component then runs the right version, which `main` doesn't give, but `instanceof` against the class that Node loaded is false. It is no worse than `main`, where the first has the same `instanceof` and the other two fail.

- **An error there was rejected.** The plugin can't tell whether the runner leaves the package to Node: Vite exports nothing that says so. The same path gives one instance in Vitest in Node, and under `ssr.noExternal` with both packages. An error would break both.
- **The remedy is `ssr.noExternal` with both packages,** and `trait-flattener-plugin.md` says so.

## reviewer-2: both forms are in this unit

**Accepted, tier A.** The component silently runs another module than the package, which is what #1003 is about. That `main` does it too is no reason to leave it, and each repair is a few lines in the provisional change.

- **A name of the package's own `imports`** means nothing in another package's component. It is never kept there. A component in the same package keeps it, because it works today.
- **An import that gives the trait's module no file, and gives the component one,** is refused. This also covers a third form that I found: `"browser": { "dep": false }` in `pkg`'s manifest, where `pkg` gets an empty module and the component gets the project's `dep`. The usual `"browser": { "fs": false }` still builds.
- **An external `dep` whose `exports` has only `browser`** is compared by the file that this condition gives. With one version it still builds.

**Given up:** an external package whose `exports` names the module only under another condition that Node lacks, such as one of the project's own. It keeps its specifier, as today. I know of no package that has this form.

## reviewer-3: "What stays allowed" holds

**Accepted, tier C: the sentence of property 6 is too wide.** The code stays as it is.

- **The copy adds no instance.** Another trait of the list already brings the module into the library, through a package that the build bundles.
- **An error would break a valid component.** The unit's rows with `typeof Named` beside `List` show it: the component composes `dep`'s own trait, with `dep` bundled. It would stop building as soon as it also took a list of the external `pkg`.

**The difference that the reviewer names, one component and not another, is accepted.** The order of a list never matters. The order of two components in one module does: `pkg`'s first fails, and `other`'s first builds (section K). The failing case gives a clear error with a remedy, and #995 accepts the same for another import of a trait's module.

**Property 6 also said _"in a library build"_.** Vite's build for a server leaves packages external too, and the code treats it the same, so the property now names each build that does.

## reviewer-4: the rows

**Accepted, tier C.** Each of the three gets a row, and #1003 has them as witnesses of property 1:

1. a component with traits of two packages that each import `./helper.js`;
2. a trait that reads a built-in, and one that reads a virtual module;
3. a relative import with a query, in a trait of the component's own package.

**The fourth mutation that fails no row** stops recording the specifiers of a module that the build bundles (`no_specifier_bundled`). The implementer finds a package that it changes and adds a row, or removes the line.

## What is left for the implementer

1. Repair `reviewer-1` and `reviewer-2` to properties 1, 6 and 7 of #1003 r3, with their witnesses. Nothing in the code changes for `reviewer-3`.
2. Add the rows of `reviewer-4`, and settle `no_specifier_bundled`.
3. Show that each new row fails without its repair, or with its mutation.
4. Compare the built files of `core` and `material-x` again, for property 5.
5. Bring [the text for `trait-flattener-plugin.md`](trait-flattener-plugin-text.md) up to date: item 1 for an import that gives no file, item 2 for what the component's own list also reaches, and item 3 for the module runner with its limit and remedy.
6. Bring the report and the pull request's description up to date. The first limit in both no longer holds.

**The recheck** then reads the module runner, the forms without a file, and the new rows. Nothing here waits for the owner.
