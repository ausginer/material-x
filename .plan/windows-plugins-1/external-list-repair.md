# The repair of `reviewer-1`: a listed trait of an external package keeps the package's name

The implementer's note for Step 4 of the [plan](windows-plugins-plan.md), on #995 r3, properties 2 and 4. Built on `0bf1c57bb`, and read on Linux on 2026-12-23 with that commit's repair in the working tree. No Windows run was started, so 7 of the 10 are left.

## What it does

The loader keeps which modules it read of packages that the build leaves external. For a trait of such a module that the component doesn't name by a package specifier, it takes the first of these that gives the same file from the component, and that the host leaves external there:

1. a specifier that the analysis already resolved to the file, such as the component's own;
2. the module's path in the package;
3. the package's name, and each subpath that `exports` names in full.

When none does, the build fails with `trait-unresolved`, and the error names the trait and its module's file.

## Two cases that #995 doesn't name, for the architect

_(Ruled on 2026-12-23 by the architect: both stay as the code has them, and #995 r4 names both. The first has to hold in every order of the list, which is [Step 5](windows-plugins-plan.md#step-5--the-findings-of-the-recheck) of the plan.)_

- **The component's own specifier counts, also when only a pattern of `exports` gives it.** Property 4 names the path and a subpath named in full. By those words alone, a list in its trait's module that the component imports as `published/by/traits.js`, through `"./by/*.js"`, would be an error, although the component imports that very module by the package's name.
- **A build that leaves only some of the package's modules external.** With rolldown's `external: ['published/lists.js']`, a list there whose trait is in `published/traits.js` is an error, because the import would be bundled, and the trait copied. The error goes away when the build leaves `published/traits.js` external too. A component that names that trait itself is bundled as before, because that is what the build's configuration says.

An `external` that matches files, such as `/node_modules/`, no longer fails for a list whose trait is in another module. Rolldown then writes the file's own path in the built file, not the package's name, and nothing is copied.

A bare specifier in a package's list, which is the way to a trait of a second package, isn't changed: that is #1003.

## Readings

- **Rows:** 23 new ones in `tests/external.node.test.ts`, 7 in each of `tsdown`, `rolldown` and Vite's library build, and 2 in `rolldown` alone. 17 of them were run before the repair, and all 17 failed. The 6 for a pattern of `exports` were written after it, and fail with the mutations below.
- **`just test-build-plugins`:** 514, 75 and 304 rows pass in `vite-traits-plugin`, `vite-custom-element-assets` and `macros`.
- **Built files:** `core`, `drag`, `tproc` and `material-x` were built after `just clean-build`, without Nx's cache, at `0bf1c57bb` and with the repair. Their 926 files are the same, byte for byte (SHA-256).
- **Mutations,** each alone, on the 41 rows of the file:

| Undone | Rows that fail |
| --- | --- |
| The host is asked whether the specifier is external | 1: the package that is external in part |
| A specifier that was already resolved is a candidate | 3: the component's own specifier |
| The path in the package is a candidate | 3: the pattern of `exports` |
| The subpaths of `exports` are candidates | 3: the other subpath |
| A module that an external module reaches by a path is external | 16 |
| Such a path is read from disk when the host leaves it external | 1: `external` that matches files |
| A specifier of the package's own `imports` isn't the component's | 3: the import map |
| The error, with a path from the component in its place | 4: each error |
| A candidate is resolved from the component, not from the trait's module | **None.** The host's answer, asked from the component, already refuses each candidate that only the package can use |
