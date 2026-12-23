# A key that a component shares with a trait, and traits and bases of a built package (#1024): feature proof

**Files were read at:** `3157b554c`, the head of `repo/trait-keys-1`, in slot `l` and in a worktree of its own for the runs. **Diff reviewed:** `ed73d0c24...3157b554c`. The architect's records are read at `47f1fb883`, which changes only `.plan/`.

**Governing records:** #992 r3, #993 r2, #994 r2 and #1002 r1, read with `.scripts/finding.ts`; `repo:RD-26` at `47f1fb883`; the implementer's [report](../../trait-keys-1/trait-keys-report.md).

**Rechecked at `15eb3eb57`:** accepted, with `verify` pending. See the [recheck](feature-proof-recheck-claude.md).

**Verdict: not accepted at `3157b554c`.** `fp-1` and `fp-2` block. Every built witness that the four contracts name holds, and I have no finding against #992's code. The document's text for #992 and #993 is written in the record and lands in a pull request of documents. `verify` was in progress on this head when this was written.

| Finding | Tier | On `main` | Claim |
| --- | --- | --- | --- |
| `fp-1` | B, blocks | yes | A built trait with a literal static still breaks every build that bundles it, when the trait is in a chunk that two entries share (#994) |
| `fp-2` | B, blocks | **no** | A package with `types` after `default` builds on `main` and fails here, and a tuple that `main` refuses passes. The limit was accepted as an old fault (#1002) |
| `fp-3` | B, for the architect | yes | The usual getter, `[...super.observedAttributes, 'label']`, doesn't get #993's error, and its message doesn't name the repair |

## `fp-1`: a built trait in a shared chunk still can't be bundled again

**Contract:** #994 r2, property 1: _"The transform of a built trait module leaves a static alone when the module already exports its value's constant, whether the static reads the constant or has the literal in its place."_

**Observed.** A package has a trait with `static make: string = 'pa'` and more than one entry that uses it. The bundler puts the trait in a chunk and shortens the chunk's export names:

```js
const __mxflat_PA_make_e1a525e1 = 'pa';
var PA = class extends Bound {
  // …
  static make = 'pa';
};
export { PA as n, __mxflat_PA_make_e1a525e1 as r, $pA as t };
```

The chunk exports the constant, as `r`. The next build looks for an export that is _named_ `__mxflat_PA_make_e1a525e1`, doesn't find one, and declares the constant again.

- **The error:** _"[PARSE_ERROR] Identifier `\_\_mxflat_PA_make_e1a525e1` has already been declared"_. It is the same as on `main`.
- **Where:** the package built by `rolldown`, `tsdown` and Vite, each with its default options, then bundled by `rolldown` and by Vite. All six fail.
- **The consumer doesn't have to compose the trait.** It fails when it imports only a finished component of the package, or a function that has `instanceof PA`.
- **An array static in the same package builds,** and so does a literal static when the package has one entry.

**Why it matters.** It is #994's fault, in a layout that a package with several entries has by default. The author of the package gets no message, and its users can't repair it. The pull request says that a published trait _"builds again"_ and closes #994. The rows build a package with one entry only.

**Required property:** #994's property 1, whatever name the module exports the constant under.

[Probe](probes/shared-chunks.ts.txt), [readings](checks/shared-chunks.txt), which have the chunks' text.

## `fp-2`: `types` after `default` is a regression, and it was accepted as an old fault

**Observed.** The package's entry is `{ "default": "./dist/index.js", "types": "./types/index.d.ts" }`, with no `.d.ts` beside the `.js`. The three builds agree:

| The base's static | `main` | `3157b554c` |
| --- | --- | --- |
| an array in the `.d.ts`, a call's result in the `.js` | builds, merged | fails, `static-kind` |
| a tuple in the `.d.ts`, an array in the `.js` | fails, `static-kind`, at the `.d.ts` | **builds, with no message** |

`main` looked for an entry whose `default` is the module and took its `types`, in either order. The branch replaces that reading, and rolldown's resolver stops at `default`.

**Why it matters.** TypeScript reads the form. A component that builds today stops building, and the error names the package's `.js`, which its author can't change. A mistake that is refused today passes.

**The decision rests on a wrong reading.**

- The report says that such a component _"fails with `static-kind` as before"_. That is true of the versioned condition and not of this form.
- #1002 r1 accepts the limit and says _"What stays for such a package: … the fault of this finding"_. For this form the fault doesn't stay. It is new.
- `repo:RD-26`'s second amendment of 2026-12-23 says that the code read the `types` condition _"in one form of `exports` alone"_, and doesn't say that this form was among what it read.
- The architect's probe reads `3157b554c` alone, so it couldn't show the difference.

**For the architect:** whether the limit stands, now that it takes away something that works. If it does, #1002, `repo:RD-26` and the document's text have to say that it is a change.

**A versioned condition** gives the same on both sides, so its limit is as accepted. What a package with one gets:

| The package has | Result |
| --- | --- |
| `types@>=5` alone | `static-kind` for a value that can't be read, and a declared tuple passes |
| `types@>=5`, then a plain `types` | the plain one decides, also when it names another type than the one that TypeScript reads |
| a `.d.ts` beside the `.js` | that file decides, as in `types` after `default` |

[Probe](probes/types-after-default.ts.txt), [readings](checks/types-after-default.txt).

## `fp-3`: the getter that extends `super.observedAttributes` gets another error

**Contract:** #993 r2, property 1: when the component has the key as a static getter, _"the build fails with `static-kind-mismatch`. The message names the key and both sources, and what each has. … the message also says that a static field merges with the trait's."_ `repo:RD-26` property 3 at `47f1fb883` and the document's text say it with no exception.

**Observed.**

```ts
static get observedAttributes(): readonly string[] {
  return [...super.observedAttributes, 'label'];
}
```

fails in `rolldown` and Vite with _"trait-flattener (class-super-trait-member): the component uses super.observedAttributes, which a trait supplies"_, as on `main`. The check of `super` runs first.

**Why it matters.** This is the usual way for a subclass to add an attribute, so it is the form that an author is most likely to write. The build refuses it, so no value is lost. But the message doesn't say what to write instead. An author who only removes `super` then gets the right message, one build later.

**For the architect:** whether property 1 covers a getter that reads `super`. It blocks nothing by its consequence.

[Probe](probes/component-forms.ts.txt), [readings](checks/component-forms.txt).

## The coordinator's questions

### The built files

**Confirmed.** 716 built files of `@ydinjs/core` and `@ydinjs/material-x` are byte-identical with the plugin built from `ed73d0c24` and from `3157b554c`, declarations and source maps included, and neither build gives a warning of the plugin ([readings](checks/built-files.txt)). The implementer's 757 also count the shape files and the custom elements manifest, which other scripts write. The one warning in my logs is `publint`'s, about the shape files that I didn't build.

### The new errors

**Apart from `fp-3`, each message leads to a repair that works.**

- `static-kind-mismatch` is given for a getter, a setter, a method and an `accessor` field, with a plain, a quoted and a computed literal key. It says to write a static field. With the field, a page has `['name', 'label']`, and a change of either attribute reaches the component.
- `component-field` says to write `declare`. With it, the trait's accessor, method and statics stay. The other advice, a value, suits a static or a method. Over an attribute's accessor, a value removes the trait's accessor from the class, and TypeScript refuses it (TS2610), so an author who checks types is stopped.
- Both are at the member's line and column in `rolldown`, in Vite's build and in the dev server's overlay.

**No correct component that I read is refused.** These build and run as on `main`, or build where `main` failed:

- an instance getter or field with the name of a trait's static, and the reverse;
- a field with no value over a trait's `declare` member, over a trait's static with no value, over a trait's private name, and over a member of the base alone;
- the component's own private names;
- overloads of a method, a static method and the constructor;
- `declare` with comments, modifiers and no semicolons, an optional method, an index signature, and the `abstract` forms;
- a base's own static getter.

**`declare` stays in the `.d.ts`** that `tsdown` writes for a component, with its comment, although the plugin takes it out of the code.

**A limit, the same on `main`:** a static getter whose key is a constant, `static get [KEY]()`, isn't seen, and Vite's build ignores it with no message. The plugin reads no such key for any rule.

### The dev server and the page

Read in Chromium: an application with a trait from a built package, a base whose types are in another directory, `declare` members and an own `observedAttributes` ([probe](probes/dev-server-and-page.ts.txt), [readings](checks/dev-server-and-page.txt)).

- **The built application's page** has every value, and the attribute callbacks run. `main` can't build it.
- **The dev server** gives the same when the packages are in `optimizeDeps.exclude`. `main` fails.
- **With Vite's prebundling, its default, an installed trait package fails** with `ENOENT` for `.vite`'s copy, on both sides. That is #988's subject and not this unit's.

**One plugin over several builds,** as in watch mode, reads declarations and a manifest that change between them. The new resolver keeps nothing stale.

### The architect's text at `47f1fb883`

`repo:RD-26`'s properties 3, 4 and 5 and the [document's text](../../trait-keys-1/trait-flattener-plugin-text.md) say what the build does, except:

- property 3's new bullet and the document's section 5, for a getter that reads `super` (`fp-3`);
- the second amendment's account of `types` after `default`, which doesn't say that `main` reads it (`fp-2`).

## Verification

- **Rows, at `3157b554c`:** 647 in `vite-traits-plugin` and 280 in `macros`, all passing.
- **Mutations that I repeated,** each caught ([readings](checks/mutations.txt)): a types-only element stays; it counts as a definition; a field with no value is accepted; the merged statics aren't checked; the traits aren't compared; a built static's export isn't read; the import isn't resolved; `exports` isn't read for a relative import; no `.d.ts` beside the module is read.
- **Mutations read from the implementer's record:** an element removed with no semicolon, an `abstract accessor` that counts as defined, no second resolution, and #987's source with the new rows.
- **Engines:** the rows run in Node, so no mutation has an engine. The page was read in Chromium alone.
- **CI:** `verify` run 51333142316 on `3157b554c` was in progress: `static` had passed, and `chromium`, `firefox` and `webkit` were running. Its result is owed before anything is accepted.
- **Baselines:** the unit draws nothing, so no proposal is due.

## Scope

**Read:** the plugin's source diff, the new tests, the probes above, and the records named at the top.

**Not read:** TypeScript's check of the probes' components, whose types the contracts' evidence covers; `customConditions`; Windows; and the merge with #988, whose resolution in `declarations.ts`, `plugin.ts`, `syntax.ts` and `tests/helpers.ts` gets a recheck.
