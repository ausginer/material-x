# The text of `trait-flattener-plugin.md` for #1003

The changes of [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) that #1003 needs, written against `f833dea34`. A change to project documentation has a pull request of its own.

## 1. §The copy, the first item of the list under _Every name copied source reads_

It says that a value is imported again _"through a package specifier as it is, and through a relative one as a path from the component when both are in one package, or else as `<package name>/<path>`"_. Replace the item with:

> - a value the trait's module imports is imported again, from the file that the import gives in the trait's module. The component keeps the package specifier, or for a relative import uses its path when both are in one package and otherwise `<package name>/<path>` of the module's package, which section _Statics merged by kind_ defines, when that gives the component the same file. Otherwise it imports the file by its path, or on Vite's dev server by the optimizer's entry for it. So neither the project's own version of a dependency, nor a dependency that the project can't reach, nor a module that `exports` doesn't name changes what the component gets. Only the imports of members that the component takes are followed. An import that gives no file, such as a built-in or a virtual module, keeps its specifier, with two exceptions, which are `trait-unresolved`: a name from the `imports` of the trait's package in a component of another package, and a specifier that gives the component a file;

## 2. §What the plugin does, _What the build bundles is copied_

Its third sentence, _"A trait that the list takes from a second package is bundled when the build bundles that package"_, holds only for a list in a module that the build bundles. Replace the sentence with:

> A trait that a bundled module's list takes from a second package is bundled when the build bundles that package.

After the paragraph, add:

> **What only an external package imports is reached by a specifier alone,** at any depth, also when the build would bundle it: a trait of a list, and a module that a copied member reads. The path would bundle a second instance beside the one that the package runs. When no specifier gives the component the same file, the error is `trait-unresolved`, and it names the trait, the specifier and the file that writes it. The library then needs the package among its own dependencies, in the version that the trait's package gets. A module that the component's own list also reaches through what the build bundles is bundled, in every order of the list. What only another component of the module reaches, or another import, isn't promised to count: the order of the components can decide between a bundled module and the error.
>
> **The files are compared as Node resolves them,** and for a package whose `exports` gives Node nothing, as a browser does. A package that `exports` its module only under another condition keeps its specifier, and its files aren't compared. A built-in stays a built-in, also when a package of its name is installed.

## 3. §What the plugin does, on Vite's dev server, _The component still imports the copy_

It says _"A trait that the package's own tuple alias lists has no such import"_. After _"So its link names an entry of the optimizer for the trait's file: …"_, add:

> A module that a copied member reads is linked the same way. The plugin registers only modules that the component gets something from, and never asks the host what a specifier gives the component, because the host would register that too. On a page, a module in `node_modules` that has no copy is linked by its path.

As a new item after _A new entry can reload the page once_, add:

> - **Where a server runs the modules, the component reaches a module in `node_modules` by a specifier when one gives it the same file:** the one that is written, or one of the module's own package. Vite's module runner, which `ssrLoadModule` uses, leaves an import to Node only when it names a package, so a path is a second instance beside the one that Node loads for the trait's package. When no specifier gives the file, the component runs the right version in an instance of its own, and `instanceof` can be false for it: the project has another version of the dependency or can't reach it, or `exports` doesn't name the module or names it only by a pattern. `ssr.noExternal` with both packages gives one instance.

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

> - a trait whose package has its own version of a dependency, or one that the project can't reach or whose `exports` doesn't name the module, in each form in which the package names it: the method, the static and `instanceof`, in Vite's application build, in each library build and on both starts of the dev server; the entries that the optimizer gets; the specifiers that stay as written; the errors of a library that leaves either package external; an import that gives the trait no file, in a build and on the dev server; and the instances and versions in Vite's module runner (`tests/trait-links.node.test.ts`);

## 8. The change record, a new last row, with the date on which it lands

> | <date> | What the plugin does, The copy, Trait IR, Diagnostics, Verification | **Changed for #1003:** a link stands for the file that the trait's own package gets. Before, the package's specifier was written into the component as it is, so a component could take a trait's methods and its static values from two versions of a package, and a module that the project can't reach, or that `exports` doesn't name, failed the build |
