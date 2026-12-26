# The text of `trait-flattener-plugin.md` for #1003

The changes of [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) that #1003 needs, written against `f833dea34`. A change to project documentation has a pull request of its own.

## 1. §The copy, the first item of the list under _Every name copied source reads_

It says that a value is imported again _"through a package specifier as it is, and through a relative one as a path from the component when both are in one package, or else as `<package name>/<path>`"_. Replace the item with:

> - a value the trait's module imports is imported again, from the file that the import gives in the trait's module. The component keeps the package specifier, or for a relative import uses its path when both are in one package and otherwise `<package name>/<path>` of the module's package, which section _Statics merged by kind_ defines, when that gives the component the same file. Otherwise it imports the file by its path, or on Vite's dev server by the optimizer's entry for it. So neither the project's own version of a dependency, nor a dependency that the project can't reach, nor a module that `exports` doesn't name changes what the component gets. Only the imports of members that the component takes are followed. An import that gives something other than a file as it is on disk, such as a built-in or a module that a plugin of the project makes, keeps its specifier when that gives the component the same module, and is `trait-unresolved` otherwise. This holds whatever the module's id is, also a path where no file is or a file's path with a query that the plugin adds. A relative import becomes its path from the component first. A name from the `imports` of the trait's package is never kept in a component of another package;

## 2. §What the plugin does, _What the build bundles is copied_

Its third sentence, _"A trait that the list takes from a second package is bundled when the build bundles that package"_, holds only for a list in a module that the build bundles. Replace the sentence with:

> A trait that a bundled module's list takes from a second package is bundled when the build bundles that package.

After the paragraph, add:

> **What only an external package imports is reached by a specifier alone,** at any depth, also when the build would bundle it: a trait of a list, and a module that a copied member reads. The path would bundle a second instance beside the one that the package runs. When no specifier gives the component the same file, the error is `trait-unresolved`, and it names the trait, the specifier and the file that writes it. The library then needs the package among its own dependencies, in the version that the trait's package gets. A module that the component's own list also reaches through what the build bundles is bundled, in every order of the list. What only another component of the module reaches, or another import, isn't promised to count: the order of the components can decide between a bundled module and the error.
>
> **The files are compared as Node resolves them,** and for a package whose `exports` gives Node nothing, as a browser does. A package that `exports` its module only under another condition keeps its specifier, and its files aren't compared.
>
> **A name that a built-in and an installed package share, such as `events`, is the package,** when one is installed for the trait's module and the name is left out of the bundle, because an application for a browser takes the package. So a library whose component would get another copy of it is `trait-unresolved`, also when only Node runs the library. It builds when it depends on the package in the version that the trait's package gets. When only the project has such a package, the name is the built-in for the trait's module and the package for the component, so the component is `trait-unresolved` too, also when only Node runs the output. It builds when the trait's module writes the name with `node:`, or when the trait's package depends on the package and gets the project's copy. The name is the built-in in Vite's build for a server, whose environment states its built-ins, and in every build when it starts with `node:` or neither module has such a package.

## 3. §What the plugin does, on Vite's dev server, _The component still imports the copy_

It says _"A trait that the package's own tuple alias lists has no such import"_. After _"So its link names an entry of the optimizer for the trait's file: …"_, add:

> A module that a copied member reads is linked the same way. The plugin registers only modules that the component gets something from. It asks the host what a specifier gives the component with the option `scan`, which Vite's own scanner uses, so the project's plugins answer and nothing is registered. On a page, a module in `node_modules` that has no copy is linked by its path.

As a new item after _A new entry can reload the page once_, add:

> - **Where a server runs the modules, the component reaches a module in `node_modules` by a specifier when one gives it the same file:** the one that is written, or one of the module's own package, also one that only a pattern of `exports` gives. Vite's module runner, which `ssrLoadModule` uses, leaves an import to Node only when it names a package, so a path is a second instance beside the one that Node loads for the trait's package. When no specifier gives the file, the component runs the right version in an instance of its own, and `instanceof` can be false for it: the project has another version of the dependency or can't reach it, or `exports` gives the module by no subpath and no pattern. `ssr.noExternal` with both packages gives one instance.
> - **A name that is a built-in of the server's environment is the built-in there,** whatever is installed, as Vite's module runner gives it.
> - **A module that a plugin of the project makes in place of an installed package can be `trait-unresolved` there,** when the trait's module and the component don't get the same installed file. Node can load the installed package for the trait's package, and the plugin can't tell whether it does. So the error is given also when `ssr.noExternal` makes the plugin's module the one that runs. With `ssr.noExternal: true`, `resolve.alias` to a file works in place of such a plugin.
> - **`resolve.alias` and `resolve.dedupe` can give the component another module than the trait's own class runs,** with no message, because they don't reach a package that Node loads. So can the optimizer's copy of the trait's package, when a package with a built-in's name is in it (#1147). For `alias` and `dedupe`, `ssr.noExternal: true` gives both the same module.
> - **With `ssr.noExternal` and the optimizer's discovery, requests can fail on the first start.** When the optimizer finds a module only during a request of `ssrLoadModule`, Vite answers that request and the next ones with _"There is a new version of the pre-bundle"_, until the server starts again. `ssr.optimizeDeps.include` with the module prevents it, such as `dep/named.js`, or `pkg > dep/named.js` for `pkg`'s own version.

## 4. §The copy, _Private names are renamed per trait_

It says that the hash is derived from the specifier, _"never from a path, so the output doesn't depend on the checkout"_. It was already a relative path for a trait that is reached by one. Replace those words with:

> which is never an absolute path in a build, so a build's output doesn't depend on where the checkout is

## 5. §Trait IR

`TRAIT_IR_VERSION` is 5. After _"A link names a specifier and an export, …"_, add:

> Until the layer rules have run, a link to a module that the trait's module imports also names the module that writes the specifier. Lowering reads no such link.

## 6. §Diagnostics, the `trait-unresolved` row

Replace _"or a name it reads is imported through a specifier no package reaches"_ with:

> or no specifier gives the component the module that it is in, or that a name it reads is imported from, and the build doesn't bundle that module

## 7. §Verification, after the item on `tests/external.node.test.ts`

Add:

> - a trait whose package has its own version of a dependency, or one that the project can't reach or whose `exports` doesn't name the module, in each form in which the package names it: the method, the static and `instanceof`, in Vite's application build, in each library build and on both starts of the dev server; the entries that the optimizer gets; the specifiers that stay as written; the errors of a library that leaves either package external; an import that gives the trait no file or a module that a plugin makes, in a build, on the dev server and in Vite's module runner; a package with the name of a built-in, in each kind of build; and the instances and versions in the module runner (`tests/trait-links.node.test.ts`);

## 8. The change record, a new last row, with the date on which it lands

> | <date> | What the plugin does, The copy, Trait IR, Diagnostics, Verification | **Changed for #1003:** a link stands for the file that the trait's own package gets. Before, the package's specifier was written into the component as it is, so a component could take a trait's methods and its static values from two versions of a package, and a module that the project can't reach, or that `exports` doesn't name, failed the build |
