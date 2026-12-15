# #741's cases outside its contract — ruling

Ruled by the architect on 2026-12-14, on the coordinator's task, on the four cases of the [report](report.md#cases-that-the-contract-doesnt-name) at `65dd94e6f`. Read against #741 r0, `repo:RD-139` and `repo:RD-143` at `e1be99747`, `.agents/docs/attribute-vs-state-styling.md` at `e1be99747`, and `origin/repo/site-components-1` at `b771a692a`. #741's Amendment 1 makes cases 1 and 2 part of its contract, at revision 1.

## 1. A box that a script connects and gives its mark before it is drawn: accepted

The finding's description says that the mark animates in only when a box that is already drawn starts to show the check or the dash. A box that is connected and given its mark before the first frame that draws it isn't drawn yet, so it draws the mark at rest. That is the description's rule, and property 1 now names the case. The rows _"should run no animation on a box that a script sets %s in the task that connects it"_ are its witness. M3 fails them.

## 2. A box whose mark changes under `display: none`: a departure, and the implementation owes the repair

A box under `display: none`, its own or an ancestor's, isn't drawn. A change of its mark there isn't a change on a drawn box, so by the description the box draws the new mark at rest when its box returns. At `65dd94e6f` it plays the reveal once at the return, as the report reads it. That is the motion that the finding removes, a reveal on a box that the reader didn't see change. Opening a closed dialog whose boxes a script checked would play every one.

New property 5 requires the box to draw its mark at rest at the return, and a box that returns with no change to draw no animation. The mechanism is the implementation's. Whatever tells the script that the box has no box at the change mustn't add work to a box that has no change, and it mustn't make a drawn box skip its reveal. The property names `display: none` alone. Another way of not rendering a box, such as `content-visibility: hidden`, isn't required.

The implementation owes property 5's rows and repair, and the checkbox's JSDoc and `checkbox.mdx` _States_ name the case. The finding's mutation witness now also names property 5's rows.

## 3. The reveal states: accepted, as private states

`:state(check-reveal)` and `:state(indeterminate-reveal)` are private derived states, as [`attribute-vs-state-styling.md`](../../.agents/docs/attribute-vs-state-styling.md) allows, like the tabs' `indicator-motion` and `indicator-motion-again`. A page can match any custom state, and a state that the JSDoc doesn't list is no public surface. The JSDoc's `@state` list stays as it is at the head: `checked`, `indeterminate`, `error` and `pressed`. Nothing is owed.

## 4. The host's `tabindex` on a serialized page: nothing is owed

`repo:RD-133` property 2 has the host take focus by `tabindex="0"` while the consumer has set none, and `repo:RD-143` property 2 fails a page whose script changes an attribute of the page. A serialized page therefore gives such a host its `tabindex` in its markup, and the element's claim then leaves the consumer's attribute as it is. Neither decision changes, and no material-x element changes.

On `origin/repo/site-components-1` at `b771a692a`, the entries of `mx-checkbox`, `mx-radio`, `mx-switch` and `mx-select` already set `tabindex="0"` in their previews and playgrounds, and this unit's fixture page does the same. #743 owes nothing more. A later entry that misses it fails the build, which names the added attribute.
