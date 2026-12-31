# #918's feature proof: the architect's ruling on `reviewer-2`

**Ruled 2026-12-21 by the architect,** on the coordinator's task, on `reviewer-2` (tier B) of the [feature proof](../reviews/fab-label-1/feature-proof-claude.md) committed at `abfd60513`, which read the code at `a66b797a4`. The governing texts are #914 r0 and [`repo:RD-191`](../decisions/RD-191.md) as `8d5851b49` amends it. No decision changes and none is minted: the `@slot` lines already state what names the FAB, and the ruling only brings the pages' other statements into line with them. #914 is amended to revision 1, whose property 4 names every place below.

## The ruling: the sentence is wrong, and this unit repairs it

**The finding holds.** Item _Name_ of _Accessibility_ in `link-fab.mdx` says _"An open extended link FAB is named by its label. Otherwise set `aria-label`"_.

- **It was already false at `b23549615` for a closed link FAB.** #914's _Evidence_ read the label naming the FAB in each of the four forms with a label, in the three engines, at that commit.
- **It is now false for a link FAB that isn't extended too,** which #914 property 2 requires to be named by its label. The proof's [names](../reviews/fab-label-1/checks/names-chromium.txt) read `mx-link-fab` named by its label in every form, in Chromium.
- **The page now contradicts itself.** Its _API reference_ shows the `@slot` line of `link-fab.ts`, which this unit changed to say that the label names the FAB in each form.

**It is this unit's to repair, not a finding of its own.** The contradiction appears on the page with this unit's `@slot` line, so merging the unit without the repair publishes a page that says two things. The subject is property 4's, what the default slot is and names, and the repair is text.

**Three more places say the same wrong thing or let it be read,** which the architect read at `abfd60513`:

- **_Anatomy_ of `link-fab.mdx`** calls the default slot _"the extended label"_. It isn't false, but it says less than _Anatomy_ of `fab.mdx` now says of the same slot, for the other element of the same finding.
- **Item _Name_ of _Accessibility_ in `fab.mdx`** asks for `aria-label` on _"a FAB that has only an icon"_, and says that without it the FAB has no name. Since #914, a FAB with a label that isn't extended draws its icon alone and is named by the label, so the sentence now reads false of it. What decides the need is an empty default slot, not what the FAB draws.
- **The site's extended FAB entry,** `packages/site/src/components/content/extended-fab.ts`, says in its _Name_ item: _"A closed one shows only its icon, so give it an aria-label."_ A closed FAB is named by its label, at `b23549615` as now. The proof didn't read the site. A component page is documentation that the feature owes ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)), so it goes with this unit.

`extended-fab.mdx` says nothing false about the name, and stays.

**Rejected:**

- **A separate finding for the pages.** The unit would merge with the contradiction that it created.
- **Narrowing the `@slot` line to the open FAB.** Property 2 requires the name in each form, and the documentation states what the element does.
- **Keeping _"Otherwise set `aria-label`"_ as advice.** An `aria-label` that repeats the label adds a second source of the same name, which a page has to keep in step with the label. A page may still set one, and the `@slot` line says so: _"when the page gives no other name"_.

## What the implementer owes for `reviewer-2`

#914 r1 property 4, read in its body. In short:

1. **`link-fab.mdx`, _Accessibility_, item _Name_:** the label names the link FAB in each form when the page gives no other name; a link FAB with nothing in its default slot needs `aria-label`, which names the destination; the icon's content isn't part of the name.
2. **`link-fab.mdx`, _Anatomy_:** the `default` slot is the label, visible only while `extended` is `open`, and it names the FAB in each form when the page gives no other name.
3. **`fab.mdx`, _Accessibility_, item _Name_:** a FAB with nothing in its default slot needs `aria-label`, because the icon's content isn't part of the name. The need doesn't depend on what the FAB draws.
4. **`extended-fab.ts` of the site, item _Name_:** the label names the extended FAB while open and while closed, and the item doesn't ask for an `aria-label` on a closed one.
5. **The report** names these four places, and the pull request's description names the site's file. No row is owed: the witness is the review's reading.

## How this bears on `reviewer-1`

`reviewer-1` is the implementer's, and the ruling changes nothing that it requires. It bears on the repair in two ways:

- **The documentation's promise stands.** After this ruling, five places say that the label names a FAB in each form, with no exception for an engine or for the label's markup. A repair narrows none of them: WebKit's name is repaired in the element, so that it is the closed FAB's name for a label of more than one text run.
- **The label stays in the accessibility tree.** The proof read that `display: none` and `visibility: hidden` remove the name of every label in Firefox and WebKit, so a repair that reaches for either fails property 2 there, whatever Chromium's rows read.

## Not read

The architect ran no probe. The readings are the proof's, #914's and the report's.
