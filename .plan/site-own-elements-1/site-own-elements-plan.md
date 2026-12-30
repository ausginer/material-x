# The group of seeds as the site's own element

**Status: planned 2026-12-30 by the architect, on the coordinator's task for #1265, on `repo/site-own-elements-1` from `origin/main` at `cef71505a`.** The decision is [`repo:RD-285`](../decisions/RD-285.md). Nothing is implemented. No question is open for the owner.

**The unit starts after #1261 merges,** because #1261 changes the same swatches and files. First merge `main` into this branch. The unit closes #1265 and #1279.

## What the owner agreed to

On 2026-12-29 he asked whether the site's complex parts, such as the swatches, should be custom elements that are local to the site and made with `@ydinjs/core`. He agreed to this proposal of Mx Architect Explainer, which the coordinator passed on from a file that git ignores:

1. The site may have custom elements of its own, made with core and private to `packages/site`.
2. Only for a part that has behavior of its own and is on the site more than once. Astro keeps the static parts.
3. The color choice is the first: one element for the whole group of seeds and not one for each swatch, in the palette's popover and in Home's recolor bar. Native radios stay inside it, so the browser gives the keyboard and the accessibility.
4. The code card is a possible second, decided after the first is built.
5. Not the playground, and not the demos of drag and box-quad.

The order that he agreed to is this decision, then the color choice as a task of its own after #1261.

## What the unit delivers

`site-seeds`, in both places of the picker, with `RD-285` properties 2 to 6. A visitor sees and hears no change. The site lists `@ydinjs/core` as a dependency.

## The approach

**The element is the group itself,** with the role, the name and the four labels that `ThemeControls.astro` writes in it today. It has no shadow root. Its script takes over what `controls.ts` does with the radios: the chosen seed, and the ring after an arrow key in WebKit.

**Its use is that of a control:** a value, the native `change`, and the focus. `controls.ts` then treats it as it treats `mx-connected-button-group`, `home-entry.ts` reads the visitor's early pick from its value, and `palette.ts` gives it the focus when the popover opens.

**Why this one:** the four questions of the task fall away without a root.

| Question | Answer |
| --- | --- |
| The first frame (`RD-182`, `RD-186`) | Nothing changes. Home's inline script finds the radio in the page, before the upgrade |
| A press before the upgrade (`RD-184`) | The radio is the same one after the upgrade, so it keeps its state. With a root the pick is lost in the three engines |
| The snapshot (`RD-143`) | It adds nothing to the element. In the other pages the picker is in an inert `<template>`, so only Home would ever have had a serialized root |
| The search | The element has no text that a search should find. A later element's text stays in the page's HTML |

## What the implementer has to settle

- **How the element learns that the popover opens or closes.** The ring of an earlier arrow key ends when the popover closes, and an arrow key that comes before the opening's `toggle` keeps its ring. Today `controls.ts` hears `beforetoggle` on the popover. That event doesn't bubble and isn't sent to what is inside, so the element doesn't hear it. PK10's rows hold both cases.
- **How the texts under the controls get the seed's color and its source.** They are `data-` attributes of the radios today, which `controls.ts` reads. `RD-285` property 5 lets no code outside look inside.
- **Where the group's styles are.** They reach the popover through `picker.ts`, and Home through its own sheet, and both have to keep them.
- **The snapshot refuses a page whose script changes its HTML** (`RD-143` property 2, `RD-181`). So the element writes no attribute on itself or its children as it upgrades. A state of its own, such as the ring's, can be a custom state.

## The rows

The rows run on the built site. Every row that reads the picker or the bar today keeps what it expects: PK1 to PK12, HM9, SM3 to SM5, B-6 and B-7, those of #807, #1042 and #1057, and those that #1261 leaves for the swatches' line. A selector may change with a name. An expected value may not.

| Row | Property | Witness: the row fails with |
| --- | --- | --- |
| SE-1, new, for #1279 | the issue's property 1 | the witness is the issue's |
| SE-2, PK2 extended | on a page without the bar, `site-seeds` isn't defined before the first press of the palette icon | the element imported by the chrome's entry |
| SE-3, PK12's row on an early press | `RD-184` property 1 | an element that builds its content anew as it upgrades |
| SE-4, PK12's rows on the bar and the popover | the two groups on Home are apart, and each shows the choice | one name for the radios of both groups |
| SE-5, PK10's rows on the ring | the ring after an arrow key, and none after a press or a reopening. WebKit alone shows the first | the element without its note of an arrow key; the note kept when the popover closes |

**Two readings that aren't rows,** in the unit's report:

- **The look:** pictures of the bar and of the open popover, on Home and on a page of each project, in both schemes, before and after the unit. They are equal, byte for byte, in Chromium. The feature proof repeats it in the three engines.
- **The HTML:** the built Home before and after differs in the group's tag and the names of the script files alone.

## The order of work

1. SE-1, on the code as it is. The unit moves the code that brings the swatches' styles, so the row that guards the shapes comes first.
2. The element, in both places, with its dependency on core.
3. The two readings, and `RD-285`'s status.

**Size:** medium.

## #1279 is in this unit, and #1278 isn't

- **#1279,** the row on the shapes that the picker brings, belongs to the code that this unit moves. It needs a page that has none of the shapes itself. The rows' page `tests/fixture/project-page.astro` has all four, for its parts.
- **#1278,** the bar's lines between 500 and 1170px, is a change that a visitor sees, and this unit's proof is that a visitor sees none. It changes `home.styles.css` alone, so it depends on neither #1261 nor this unit, and can go first. The finding has its property and its witness.

## Readings

- **The two forms** ([output](checks/two-forms.txt), [probe](probes/two-forms.ts)), with core as built at `cef71505a`, in Chromium, Firefox and WebKit. A group of radios with a root attached by `useShadowDOM` over a declarative one goes back to Green after an early press or an arrow key on Blue, and Blue keeps the focus. The group without a root keeps both. A native `change` reaches a listener on the element only without a root.
- **The snapshot** ([output](checks/snapshot-forms.txt), [probe](probes/snapshot-forms.ts)). It accepts an element of core without a root and changes nothing in it. A root with the group's markup and all the styles of the controls would add 2,188 characters, 0.6 kB in Brotli.
- **Home's bar at each width** ([output](checks/bar-widths.txt), [probe](probes/bar-widths.ts)), for #1278, in the three engines.

**Not read:** a build of the site with the element in it, a screen reader, Safari itself, and #1261's drawing, which isn't implemented yet.
