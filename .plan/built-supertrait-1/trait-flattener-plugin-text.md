# The text of `trait-flattener-plugin.md` for #1029

**What this is.** The change of [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) that the unit needs. The unit doesn't change the document: it changes in the project documents' own pull request, after the unit's. It is written against the document at `d378e07ef`, and touches none of the places that the [Windows unit's text](../windows-plugins-1/trait-flattener-plugin-text.md) changes, except the list of §Verification and the change record, where both add.

## 1. §A composition, the first paragraph's last sentence

Replace _"A composition that a trait class extends is a supertrait's, and stays at runtime, where it returns the bound."_ with:

> A composition that a trait class extends is a supertrait's, and stays at runtime, where it returns the bound. In a built package's module it has no annotation, and it is accepted there when the class that extends it has the generated method.

## 2. §A composition, the paragraph on the trait list

Replace _"A supertrait's own list is expanded before the supertrait."_ with:

> A supertrait's own list is expanded before the supertrait. A trait has one when it extends a call with an argument, `compose(TBase)`, and none when it extends `bound()`. The list is read from the module's source, or from the `.d.ts` of a built module, where the class names the constant that has the annotation. When the declarations are missing or don't give the list, or the list can't be expanded, such as an alias that can't be read, the error is `trait-list`, and it names the trait whose list it is and that trait's module.

## 3. §Diagnostics, the table

In the row `trait-list`, after _"or the expansion has a cycle;"_ add:

> or a trait composes others, and its module's declarations don't give the list;

In the row `trait-unresolved`, at the end, add:

> A trait of another module's list is named with that module. One case is a package whose `.d.ts` names the trait through a file of declarations that has no JavaScript module.

## 4. §Verification, after the item on a supertrait

Add:

> - a trait of a built package that composes another one, through a tuple, a list alias and a spread of one, against the same traits from source, with the package bundled and external; the errors for a package with no declarations, for a list alias that can't be read and for a listed trait that has no module; and a bound with two type arguments (`tests/built-supertrait.node.test.ts`); and the same trait on Vite's dev server, from the optimizer's copy (`tests/optimizer.node.test.ts`);

## 5. The change record, a new last row, with the date on which it lands

> | 2026-12-23 | A composition, Diagnostics, Verification | **Corrected for #1029:** the list that a built trait composes is read from its package's `.d.ts`, and a list that can't be read is `trait-list`. Before, the component got nothing of the composed traits with no message, or a build that bundled the package failed with `composition-shape` |
