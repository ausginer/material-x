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

# Rulings on the recheck

**By the architect, 2026-12-26,** on `reviewer-5` and `reviewer-6` of the [recheck](../reviews/trait-links-1/feature-proof-claude.md) at `7be53503c`, and on two points that I ruled on 2026-12-25 after revision 3. They bring #1003 to revision 4. No decision changes, and nothing waits for the owner.

I read each form at `c491047ec` and `7be53503c` ([probe](probes/modules-forms.ts.txt), [readings](checks/modules.txt)). A [provisional change](probes/modules.diff.txt) shows that the rulings hold together. With it, 1088 of the plugin's 1089 rows pass, and the last one is the row that `reviewer-6`'s ruling reverses. One type check in `declarations.node.test.ts` failed once, while probes ran beside it, and passed twice alone. It isn't the code to write.

## reviewer-5: the specifier stays when it gives the component the same module

**Accepted, tier A.** A valid component builds and isn't served, and `main` serves it.

**One rule replaces revision 3's two exceptions.** They asked whether the specifier gives the component a file, and the plugin asked that of a resolver that doesn't know the project's plugins. The question that matters is whether both modules get the same thing. It has one answer for a build, a page and the module runner, and the id's form doesn't matter.

**It covers more than the finding's two forms:**

| A plugin gives the specifier | `c491047ec` | `7be53503c` |
| --- | --- | --- |
| `\0dep`, and `dep` is installed | served | `trait-unresolved` |
| an absolute path where no file is | served | _"Failed to resolve import"_ on a page |
| a file's path with a query of the plugin's | served | **the file without the plugin's text, with no message,** on a page and in the module runner |
| one module for the trait and another for the component | the component's, with no message | the same |

The third is the worst, because it is silent and the unit causes it. It is the same for a file inside `node_modules`.

- **A name of the package's own `imports`** keeps its exception. When neither module gets anything for it, the two results are equal and the name still means two things.
- **A relative import of a module that isn't on disk** can't keep its specifier in another directory. It fails with `trait-unresolved`, as on `main`.
- **In the module runner, the trait's module gets what Node loads** for a package that is external. So a plugin's module in place of an installed `dep` isn't used there, and the component gets the installed one too.

**Vite can answer without registering anything.** The plugin container of the environment resolves with the project's plugins, and its option `scan` leaves the optimizer out, as Vite's own scanner does. The provisional change uses it, and the row that an unused `dep` isn't registered passes. The implementer can choose another way.

## reviewer-6: the name is the package, unless a server runs the output

**Accepted, tier A.** The contract didn't say which one it is, so this is property 8.

| Who runs the output | `events`, left out of the bundle | Why |
| --- | --- | --- |
| Vite's build for a server, and the dev server's module runner | the built-in | Vite and Node give the built-in there, whatever is installed |
| Any other build | the package, when one is installed for the trait's module | an application for a browser takes the package |

- **An error for every build was rejected.** An application on a server would stop building when `pkg` depends on `events` and the project doesn't, which is ordinary in a strict layout. It runs correctly on `main`.
- **The built-in for every build was rejected.** This is the unit's present choice. A library for browsers mixes two versions with no message, or its application gets an empty module and fails when it runs.
- **`platform` was rejected as the sign.** `tsdown` builds for Node unless the project says otherwise, so a library for browsers can have that value without a decision.

**Given up:** a library that only Node runs fails when it and `pkg` have two copies of such a package. The error is clear, and the library builds when it depends on the package in `pkg`'s version. I know of no such library.

**The unit's row** _"should give the component the built-in when the project and pkg have two copies of a package of its name"_ states the opposite, so it changes.

## A pattern of `exports`, in the module runner

**A specifier that only a pattern gives counts there** ([probe](probes/pattern-forms.ts.txt), [readings](checks/pattern.txt)). Without it, a package with `"./*"` in its `exports` and one version gets a second instance, although a specifier gives the file. This is property 7's own case.

**In a build nothing changes.** There a pattern is still an error for an external package. Three rows of #995 state it, and they fail when a pattern counts everywhere.

## The optimizer's entry before the path, and the first start

**The order stays.** With `ssr.noExternal` and the optimizer's discovery, the entry gives one instance of another version from the second start on. The path gives two on every start.

**The failed requests on the first start are allowed.** The reviewer is right that they are more than a reload.

- They need two settings that aren't Vite's defaults, and `main` has them with one version.
- The cause is Vite's: a request of `ssrLoadModule` finds a module that the optimizer doesn't have yet, and the server doesn't recover.
- **The remedy works on the first request:** `ssr.optimizeDeps.include` with `dep/named.js`, or with `pkg > dep/named.js` for `pkg`'s own version (section X3).

## What is left for the implementer

1. Repair `reviewer-5` and `reviewer-6` to properties 1 and 8 of #1003 r4, and the pattern to property 7, with their witnesses.
2. Change the unit's row about two copies of a package with a built-in's name.
3. Show that each new row fails without its repair, or with its mutation.
4. Compare the built files of `core` and `material-x` again, for property 5.
5. Bring [the text for `trait-flattener-plugin.md`](trait-flattener-plugin-text.md) up to date: item 1 for the one rule, item 2, whose last sentence says that a built-in stays one, and item 3 for the pattern, for the first start with its remedy, and for the built-in where a server runs the modules.
6. Bring the report and the pull request's description up to date. Both list the pattern as a limit, and both describe the two exceptions.

**The recheck** then reads the forms of a plugin's module, property 8 and the pattern.

# Rulings on the recheck at r4

**By the architect, 2026-12-26,** on `reviewer-7` to `reviewer-11` of the [recheck](../reviews/trait-links-1/feature-proof-claude.md) at `d0cd3b817`. They bring #1003 to revision 5 and register #1147. **No code and no row changes.** No decision changes, and nothing waits for the owner.

I ran the probe's sections N1, N2, N3 and N7 again at `c491047ec` and `d0cd3b817`, with the reviewer's results, and read two remedies ([section](probes/remedies.ts.txt), [readings](checks/remedies.txt)). The mutations and the page in Chromium I only read in the report.

**What the owner's plan changes.** `@ydinjs/macros` is to replace this plugin (`repo:RD-252`, in #1145), and no work on the plugin follows this unit. The plugin is unpublished, and the built files of `core` and `material-x` are the same with and without the unit. This doesn't change a tier. It decides between a repair and a narrower property where the case ends in a clear error.

| Finding | Tier | Ruling |
| --- | --- | --- |
| `reviewer-7` | A | The error is allowed, and the contract and the documentation name it |
| `reviewer-8` | A | The same |
| `reviewer-9` | A | Outside #1003. It is #1147 |
| `reviewer-10` | A | Outside the contract, because the plugin of the project would depend on an internal option of Vite |
| `reviewer-11` | C | No rows. The cases are kept below |

**An allowed error isn't a required one.** What replaces the plugin can build or serve both cases, and that would be the better result.

## reviewer-7: the error stays

- **The plugin can't tell the two apart.** Whether the installed `dep` or the plugin's module runs depends on what the runner leaves to Node, and Vite exports nothing that says so. By default the error is right: `main` silently gives the component another module there than the trait's class has.
- **Serving it would guess.** The guess would be silently wrong in the default configuration, which is the more usual one.
- **What is given up:** with `ssr.noExternal` for both packages, a component that `main` serves gets `trait-unresolved`. It takes a plugin's module in place of an installed `dep`, and a component that doesn't get the same installed file as the trait's module. `resolve.alias` to a file works with `ssr.noExternal: true` (section N7).
- **The reviewer is right that one version is enough,** when only `pkg` reaches `dep`, or when a trait of the project and its component have different copies. The report's limit names two versions alone, and this ruling corrects it.

## reviewer-8: the error stays

**The build would be the better result.** The library is right on `main` when Node runs it, and an ordinary pnpm workspace has the form. I allow the error for these reasons:

- **It is clear and it has a remedy.** It names the trait, the import and the file. With `node:` in the trait's module, or with `pkg` depending on the package and getting the project's copy, the library builds with `pkg` bundled and external (section Z1). For a `pkg` of somebody else, the second is a setting of the package manager.
- **In an application for a browser and on a page the error is right,** because `pkg` itself gets an empty module there.
- **Nobody has the case now.** The plugin is unpublished, and no trait of `core` or `material-x` reads such a name.
- **The repair isn't free:** another case in the rule for built-ins, its rows, a recheck and a run of `verify`, for a plugin that goes.

Property 8 said only that the name is the built-in when no package is installed for the trait's module. It now also says what the component gets. The report's limit names a library and a linked `pkg` alone, and the recheck's table is the full extent.

## reviewer-9: a finding of its own

**Accepted, tier A, and not in this unit.** It is silent, correct use reaches it, and `main` has it. Two versions with `dedupe` are #1003's own fault in the module runner, so property 7 no longer claims it, and #1147 does.

- **Why not here:** an error wherever an alias applies would refuse projects that work today with `ssr.noExternal` (section N7). The repair first needs a way to know what the runner leaves to Node. That is the question of `reviewer-7` again, and a design of its own.
- **The first of the implementer's four cases goes with it:** a built-in's name with `pkg` in `ssr.optimizeDeps.include` and in `ssr.noExternal`. It is silent too, `main` has it, and the plugin lacks the same knowledge. The report and the pull request name it only as a limit.

## reviewer-10: outside the contract

Vite's declarations of `resolveId` don't have `scan`, and Vite reads it in its own code. A plugin that answers by it depends on an internal of Vite, so correct use doesn't reach the case. No plugin with this form is known. This plugin uses `scan` too, and that risk is its own: a new version of Vite can change the option, and the rows on the optimizer's entries then fail.

## reviewer-11: the cases without a row

**The code is right in each, and no change of the plugin is planned,** so rows would guard nothing. No issue is opened for them. Whoever changes this code, or writes the tests of what replaces it, takes these cases:

1. In an application build and in a library, a plugin's module stands in place of a `dep` in two versions, and the component is built with the plugin's module (section M2).
2. On a page, the optimizer's copy of `pkg` has the installed `dep`, and a plugin gives `dep` another module. The component gets the installed one, as the trait's class does (sections B1 and M2).
3. A library leaves external a `dep` whose `exports` gives Node one file and a browser another. The component gets the method of Node's file (section M1).

## What is left

1. **The implementer** adds the cases of `reviewer-7` and `reviewer-8` to the pull request's description, and names #1147 beside the limit about a built-in's name. No code, no row and no commit.
2. **The text for `trait-flattener-plugin.md`** has all of this already, in its items 2 and 3.
3. **The architect** accepts #1003 at revision 5 when `verify` has passed on the head. After the merge he moves the links of #1147 to `main`.
