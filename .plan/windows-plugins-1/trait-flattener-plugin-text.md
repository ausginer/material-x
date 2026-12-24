# The text of `trait-flattener-plugin.md` for #976, #977 and #995

**What this is.** The change of [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) that the unit needs: property 3 of #976, and what #977 and #995 change in the plugin. The unit doesn't change the document: a change to project documentation has a pull request of its own, which the owner merges. It lands after the unit's pull request, and after [#988's text](../prebundled-base-1/trait-flattener-plugin-text.md), whose row for `plugin.ts` part 4 changes. It is written against `ed73d0c24`.

## 1. §Purpose, a new last paragraph

Add:

> The plugin works on Windows as on Linux, in rolldown, in tsdown, in Vite's build and on its dev server ([Verification](#verification)).

## 2. §What the plugin does, after the paragraph on the loader that applies step 1

Add:

> **The loader takes each path from the host's resolver, and in the host's form.** Vite writes its ids with `/` on Windows too, and rolldown and tsdown write `\` there. The loader writes a path that Node gives it in the same form, so one file has one id: a trait that is reached in two ways is one trait, and a message names a file as the host does.
>
> **A package that the build leaves external is read from its installed files,** whatever its name is. The host gives no file for it, so the loader resolves the import as Node resolves an `import` in the module that has it. A trait, a trait list's alias and a base then come from the package's built JavaScript and its declarations, and the built component still imports the package by its name. That holds too for a trait of the package that comes through one of its list aliases: the component imports the trait's module by a specifier through which a trait list in its own module is read, such as the one by which it names the trait itself, by the module's path in the package, or by a subpath that `exports` names in full, whichever gives that file from the component and is external in the build. Neither the order of the list nor the order of the components in the file matters for that. When none does, the error is `trait-unresolved`, it names the trait and its module, and the module isn't copied. A module that only a pattern of `exports` gives is such an error until a list in the component's module names the trait by that specifier. Another import by it, such as a base's, isn't promised to be enough. A package that isn't installed is `trait-unresolved` too.
>
> **What the build bundles is copied, as the build's configuration says.** A list alias in a module that the build bundles brings its trait's module along, also when `external` names that module by the package's name, because the list reaches it by a relative path. A trait that the list takes from a second package is bundled when the build bundles that package. The component is then an instance of the copy, and not of the installed package's trait.

## 3. §The copy, after the paragraph that starts with _"The component must resolve those names the same way"_

Add:

> **A module binds only the names that its declarations bind.** A name in a variable's type annotation, a key of a destructuring and a default value there read a binding, and don't make one. So a module that annotates a variable with `Map` or `typeof HTMLElement` can still have the global read by a trait's member or named as a base.

## 4. §Plugin architecture, the table's row for `plugin.ts`

In the row, replace _"Node's for `@ydinjs/*`"_ with:

> Node's resolution for an external package

## 5. §Verification, before the item on the import boundary between `composition/` and `attributes/`

Add:

> - a component whose trait, base and trait list's alias are each in another file, and one with core's `Nameable`, in rolldown, tsdown, Vite's build and on its dev server; a trait that reads another module of the component's own package, linked by a relative path; and a trait's doc in a tsdown build's declarations (`tests/hosts.node.test.ts`);
> - a global that a module names in a type annotation, as a key of a destructuring or in a default value, as a base and in a trait's member, and one that the component's module binds, refused, in rolldown and on the dev server (`tests/global-names.node.test.ts`);
> - the traits, a trait list's alias and a base of an installed package that tsdown, rolldown and Vite's build leave external, run from the built file, and a trait that comes through a list alias: in its trait's module, in another module, and where `exports` gives the trait's module another subpath, a pattern, with the component's own specifier before the list, after it and in a later component of the module, or no subpath, which is an error, as is a trait of another installed copy of the package (`tests/external.node.test.ts`);

After the list add:

> **The tests run on Windows too,** in the job `windows` of `verify`, which runs `just test-build-plugins` in every full run (`repo:RD-231`). No row is skipped there.

## 6. The change record, a new last row, with the date on which it lands

> | 2026-12-23 | Purpose, What the plugin does, The copy, Plugin architecture, Verification | **Added for #976:** the plugin works on Windows, and `verify` runs its tests there. Before, the loader took only a path that starts with `/`, so on Windows no trait, base or alias of another file was found. **Widened for #995:** an external package of any name is read, resolved from the module that imports it. Before, only one whose name starts with `@ydinjs/` was, from the plugin's own place. **Corrected for #977:** a name in a type annotation, a key and a default value of a variable's declaration don't count as bound |
