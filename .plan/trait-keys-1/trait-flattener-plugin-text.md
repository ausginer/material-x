# The text of `trait-flattener-plugin.md` for #1024 and #987

**What this is.** The change of [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) that this unit needs, for #992 r3, #993 r3, #994 r2 and #1002 r4, by the architect, 2026-12-23 and 2026-12-24. It takes the place of the sentences in the [report](trait-keys-report.md#the-sentences-for-agentsdocstrait-flattener-pluginmd). It also has the sentences of this document that [#987's report](../duplicate-member-1/duplicate-member-report.md#sentences-that-no-longer-hold) lists, because they are in the same paragraphs.

It is for a pull request of project documents, after [#966's text](https://github.com/ausginer/material-x/blob/repo/prebundled-base-1/.plan/prebundled-base-1/trait-flattener-plugin-text.md), which changes other places. It is true once #1024 is on `main`. Written against `ed73d0c24`, where each old text below occurs once.

**#992 and #993 close with that pull request, and not with #1024,** because their property 3 is this text: sections 4, 6, 7, 8, 11 and 12 for #992, and sections 5 and 10 for #993. So #1024's description says `Refs #992` and `Refs #993`, and the pull request of this text says `Closes` for both. The architect accepts the two at its head, by reading those sections there. Their other properties hold at `15eb3eb57` ([recheck](../reviews/trait-keys-1/feature-proof-recheck-claude.md)).

_What the plugin does to each module_, on a built trait module (_"Each step leaves its result recognizable…"_), stays, as #994 says.

## 1. _A composition_, _Its members_, the first bullet

Old:

```md
- methods, getters and setters, instance and static, are copied as their source text;
```

New:

```md
- methods, getters and setters, instance and static, are copied as their source text, except one whose key the component or a later trait supplies ([Layers keep their meaning](#layers-keep-their-meaning));
```

## 2. _The copy_, the paragraph _The component must resolve those names the same way_, a new last sentence

Old:

```md
a parameter, a declaration at its top level, before or after `super(…)`, or a `var` anywhere in it.
```

New:

```md
a parameter, a declaration at its top level, before or after `super(…)`, or a `var` anywhere in it. The check reads every member of a trait, also one that isn't copied because another source supplies its key.
```

## 3. _Statics merged by kind_, the first paragraph

Old:

```md
the trait's TypeScript source, or the `.d.ts` that its package's `types` condition names for a `.js`. A field with no declared type, such as layer (b)'s generated `observedAttributes`, takes the kind of its literal value.
```

New:

```md
the trait's TypeScript source, or, for a `.js`, its declarations. A field with no declared type, such as layer (b)'s generated `observedAttributes`, takes the kind of its literal value.

**The declarations of a `.js` module** are the file that TypeScript's `bundler` resolution finds for the import that reaches the module, as rolldown's resolver finds it. When it finds none, as for a relative import of a built module whose declarations are elsewhere, they are the file that it finds for a subpath that the package's `exports` maps to the module, and else the `.d.ts` beside it. A `types` condition is read also after `default`, when the file that `default` gives has no declarations. When the build takes the import to a module in another package than the one that the import names, by an alias, by the project's `paths` or as another installed copy, the declarations are looked for from that module, as when the resolver finds none. A module's package is the one that is installed in `node_modules`, whatever manifests that package has in its own directories, and for a module outside `node_modules` the one of the nearest `package.json` above it with a name. When a package has no declarations that are read, the kind comes from the value in the `.js`, so a value whose kind can't be read is `static-kind`, and a static that the package declares as a tuple isn't refused when its value is an array.

Five rare forms are read otherwise than TypeScript reads them:

- a versioned condition, such as `types@>=5`, isn't read. A plain `types` beside it is;
- when the declarations come from `exports` and several entries give the module, the entry that the import names under the manifest's own `name` comes first, and then the manifest's order decides. TypeScript goes by the name that the package is installed under, and by the narrowest pattern, so it can take another entry. The difference shows only when the entries' declarations differ about a static;
- when the declarations come from `exports`, a `.ts` beside the `.js` isn't read;
- `paths` itself isn't read. When only the build knows an alias, the declarations are those of the package that the build takes. When that package has no `exports`, only a `.d.ts` beside its `.js` is read. When `paths` takes an import to another module of the same package, the declarations are those of the import's own entry;
- a package that is linked from outside `node_modules`, and has a `package.json` with a name in a directory of its own, is read as two packages. Without that name it is read as TypeScript reads it.
```

## 4. The same section, the row of the simple kind

Old:

```md
the last trait's value, or nothing when the component declares the key |
```

New:

```md
the last trait's value, or nothing when the component defines the key or a later trait's static method or accessor supplies it |
```

## 5. The same section, after its last paragraph

Old:

```md
The component's own array or object field is folded in last, and its declaration removed.
```

New:

```md
The component's own array or object field is folded in last, and its declaration removed.

**A static method, getter, setter or `accessor` field has no kind that merges.** When a trait supplies a key as an array or object static, and another trait, in either order, or the component has the key in one of these forms, the build fails with `static-kind-mismatch`. So a component of a trait with attributes writes its own `observedAttributes` as a static field, `static observedAttributes: readonly string[] = ['label']`, whose value merges with the trait's, and not as a static getter. The field holds only the component's own names: a getter that adds to `super.observedAttributes` is `static-kind-mismatch` too, and a field that reads it is `class-super-trait-member`. A base's static getter isn't refused: its value is read and merged. A trait's static getter over an array of the base alone replaces it.
```

## 6. _Layers keep their meaning_, the start of the first paragraph

Old:

```md
The flattened class holds every trait's members in list order, before the component's own, and its `super` is the base. A key that two traits supply takes the later trait's member, as object assignment does, and the build warns (`trait-member-conflict`) unless the component declares the key itself.
```

New:

```md
The flattened class holds the traits' members in list order, before the component's own, and its `super` is the base. A public key has one source, instance and static keys apart: the component when it defines the key, and otherwise the last trait that supplies it, as object assignment does. The other traits' methods, accessors and simple statics of the key aren't copied, nor are the imports that only they read. An array or object static merges instead. When two traits supply a key that doesn't merge, the build warns (`trait-member-conflict`) unless the component defines the key itself.
```

## 7. The same section, after the first paragraph and before the list of errors. The paragraph's last sentence stays the lead of the list

Old:

```md
The types agree: in `Composed`, each trait is trimmed alone, losing only the keys a later trait declares. These are errors:
```

New:

```md
The types agree: in `Composed`, each trait is trimmed alone, losing only the keys a later trait declares.

**A component's element that exists only in the types changes only the types.** That is a `declare` field, an `abstract` field, method or accessor, and a method with no body. The class has the trait's method, accessor pair or static as it has without the element, two traits that supply the key still give the warning, and the plugin leaves the element out. To change only the type of a trait's member, write `declare`: `declare static observedAttributes: readonly string[]`.

These are errors:
```

## 8. The same section, a new item at the end of the list of errors

Old:

```md
- a computed `super[key]`, whose key can't be checked.
```

New:

```md
- a computed `super[key]`, whose key can't be checked;
- a component's field with no value and without `declare` or `abstract`, over a key that a trait supplies, because `useDefineForClassFields` decides whether it defines `undefined` or nothing, and the plugin doesn't read that option. An `accessor` field without `abstract` always defines its key.
```

## 9. _The emitted component_, the first paragraph

Old:

```md
each trait's private fields and members, the trait's fields first,
```

New:

```md
each trait's private fields and the members that it supplies, the trait's fields first,
```

## 10. _Diagnostics_, the row of `static-kind-mismatch`, a new end

Old:

```md
is the first contributor, and the message names the base. |
```

New:

```md
is the first contributor, and the message names the base. Or a trait supplies the key as an array or object static, and another trait or the component has it as a static method, getter, setter or `accessor` field. The message names both sources and what each has, and it is given whatever the component's member reads, `super` too. It is reported at the component's member when the component is one of them, and otherwise at the composition. |
```

## 11. The row of `component-field`, a new end

Old:

```md
references `this` or `super`, in a nested function too. Reported at the token. |
```

New:

```md
references `this` or `super`, in a nested function too. Reported at the token. Or a field of the component, instance or static, has no value and no `declare` or `abstract`, and a trait supplies its key. Reported at the field. The message names the key and the last trait that supplies it. |
```

## 12. The row of `trait-member-conflict`

Old:

```md
The later trait wins. Silent when the component declares the key. |
```

New:

```md
The later trait wins. Silent when the component defines the key. |
```

## 13. _Plugin architecture_, a new row after the one of `syntax.ts`

New, and no text goes:

```md
| `types-resolver.ts` | The file that rolldown's resolver finds for an import's types. What it doesn't find, and what an alias takes to another package, `composition/declarations.ts` looks for in the package's `exports` |
```

## 14. _Verification_, the end of the first item

Old:

```md
and no warning when the component declares the key;
```

New:

```md
and no warning when the component defines the key;
```

## 15. _Verification_, new items before the one on the import boundary, after those of #966

Old:

```md
- the import boundary between `composition/` and `attributes/`.
```

New:

```md
- a key that a trait shares with another trait or the component, in a `.ts` component that is built by rolldown, tsdown and Vite and then run (`tests/shared-key.node.test.ts`): the source that wins, the component's elements that exist only in the types, a merged static beside a static method or accessor, and the field with no value with `useDefineForClassFields` on and off;
- a built trait's static of each kind of literal, built again in a library that bundles the package and in an application (`tests/built-static.node.test.ts`);
- the declarations of a package with its JavaScript and its types in two directories, in each form of its manifest that is read, and those of the package that an alias takes an import to (`tests/package-types.node.test.ts`);
- the import boundary between `composition/` and `attributes/`.
```

## 16. The change record, a new last row, with the date on which it lands

```md
| 2026-12-23 | Composition, The copy, Statics, Layers keep their meaning, Emitted component, Diagnostics, Plugin architecture, Verification | **Changed for `repo:RD-26`'s two amendments of 2026-12-23** (#967, #992, #993, #994, #1002). Each public key has one source in the flattened class, and a member that loses its key isn't copied; before, every trait's members were. A component's element that exists only in the types leaves the trait's member, a field with no value over a trait's key is `component-field`, and a static method or accessor beside a merged static is `static-kind-mismatch`. Before, the first two could remove the trait's value or fail a library build with a parse error, and the last lost a value with no message. A package's declarations are the file that TypeScript finds, but for five rare forms. Before, the plugin read `types` only beside `default` in one entry of `exports` |
```

## 17. Two other documents, for #987

[`architecture.md`](../../.agents/docs/architecture.md), the bullet on layer (a). Old:

```md
copies each trait's members in list order, merges statics by their declared kind and brands the class. A key two traits supply takes the later trait's member.
```

New:

```md
copies the traits' members in list order, merges statics by their declared kind and brands the class. Any other key has one source: the component when it defines the key, and otherwise the last trait that supplies it.
```

`packages/core/README.md`, the paragraph on the plugin. Old:

```md
In a component's build it copies each trait's members into the class, in list order,
```

New:

```md
In a component's build it copies the traits' members into the class, in list order, except one whose key the component or a later trait supplies,
```

## 18. _The copy_, the list under _Every name copied source reads…_, the first bullet

Old:

```md
or else as `<package name>/<path>` through the nearest `package.json`;
```

New:

```md
or else as `<package name>/<path>` of the module's package, which section _Statics merged by kind_ defines;
```
