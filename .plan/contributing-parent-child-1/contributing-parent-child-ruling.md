# CONTRIBUTING's parent and child rules (#587, #575): the architect's ruling on the feature proof

**Ruled 2026-12-07 by the architect,** in slot `g`, on [`feature-proof-claude.md`](../reviews/contributing-parent-child-1/feature-proof-claude.md), read at `138e009b5` (`repo/contributing-parent-child-1`) and relayed by the coordinator. **Governing records:** [`repo:RD-126`](../decisions/RD-126.md), amended 2026-12-07 for this ruling, and `repo:RD-125` properties 1 and 5.

This is within the architect's authority. `CONTRIBUTING.md` is the owner's, and he may overrule the text when he merges #587.

## `reviewer-1`: the access rule covers a child's internals

**Ruling.** The bullet's rule covers a child's internals, as `RD-125` property 5 does. It also says what a parent may read of a child without an accessor, so that a reader doesn't take the narrower object as leaving those reads unaddressed. `RD-126` property 5 had the same defect, and its amendment of 2026-12-07 corrects it, so the decision and the rulebook say the same thing.

**The bullet's text.** It replaces the second bullet of Part I, _Parent and child components_, in full:

> - **A parent reaches a child's internals only through the child's package-internal accessors,** as `@ydinjs/core`'s `use` and `internals` reach an element. An accessor isn't a public member of the child, no material-x entry exports one, and no published declaration of material-x names one. The parent reads and observes what the child shows a page, such as its attributes, its public properties and its custom states through `:state()`, as it reads and observes any element assigned to its slots under _Component encapsulation_.

**The change record.** The row of 2026-12-06 that #587 adds says what changed. Its **Changed:** list gains that the access rule names a child's internals, and that a parent reads and observes a child's attributes, public properties and custom states as it does any assigned element's. Its record stays `repo:RD-126`, whose amendment of 2026-12-07 this is.

**Why this text.**

- **It keeps the original's object.** The section's rule before #587 said _"a child's internals"_, and `RD-125` property 5 says the same. Technical English asks a rewrite to keep the original's conditions.
- **It names the reads, because the narrower object alone leaves them unclear.** With _"a child's internals"_ and nothing more, a reader can't tell whether `member.hidden` or `option.value` counts as internals. The connected group reads its members' `hidden` and `:state(focus-visible)` (`connected-button-group.ts:146` and `:111`), the select reads its options' `value` and `disabled` (`select.ts:265` and `:108`), and the sortable list reads its items' `:state(disabled)` (`useSortable.ts:292`). None goes through an accessor, and `RD-126` properties 6, 9 and 10 call for them.
- **It points to _Component encapsulation_ instead of restating it.** That section already bounds what a component reads of an assigned element: never its descendants. The sentence adds no permission that the section doesn't give, and _"what the child shows a page"_ excludes the child's shadow tree and its `ElementInternals`.
- **It grants reads and observation, and no write.** The bullet on attributes and inline styles, and the ones on the hold and on what a child tells its parent, still govern every write.

**Rejected.**

- **Keep `RD-125`'s object and add nothing,** the reviewer's first option. _"Internals"_ isn't defined in the section, so whether a public property is one stays the reader's guess.
- **Keep _"a child"_ as the object and list the reads as exceptions.** _Component encapsulation_ already allows them, so they aren't exceptions, and an exception to a rule is a decision of its own (`RD-125` property 2).
- **Leave `RD-126` property 5 as it was.** The bullet would then disagree with the property that it cites, and the next writer would copy the property's wording again.

## `reviewer-2` and `reviewer-3`: wording

They need no ruling. The implementer applies them by their required properties in the review. The text above doesn't change either: `reviewer-2` is in the fourth bullet, and `reviewer-3` in the third.

## For the implementer

On `repo/contributing-parent-child-1`, apply `reviewer-1` with the text above, then `reviewer-2` and `reviewer-3`. Once #587 states the amendment, add _"**Implemented** by #587"_ after the amendment's status sentence in `RD-126`, which reads _"Unimplemented in `CONTRIBUTING.md`"_ (`documentation.md` §6, _A decision that holds without code_).
