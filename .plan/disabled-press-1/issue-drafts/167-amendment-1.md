### Amendment 1

The first change of `repo:RF-102`'s contract, so the entry's text on `main` is written here as the body, with `tier:A`, as `repo:RD-56` says for an open frozen entry. Asked by the coordinator after #412 and #422, which changed a button's disabled sources: a reading at `6579daf5c` in Chromium, Firefox and WebKit, on `material-x/disabled-press-1`, read again at `863c09c7b` with the same result.

- _What happens_ reads the elements that the entry left unread. `mx-icon-button` and the two switch buttons pass the press through, `mx-fab` and `mx-split-button` don't, and a button in a disabled group passes it to the group.
- _The elements_ add a group's `disabled`, a button's second source since #404, name `mx-split-button` and `mx-fab`, whose sheets and ripple the repair changes, and add `mx-link-icon-button`, which #546 adds on the same sheets.
- Property 2's witness is new. With the disabled rule's `pointer-events: none` removed and nothing else, every element but `mx-fab` shows its pressed shape, and a button disabled by its group shows its state layer and ripple. The comment on this issue that relays the ruling on #412 named the ripple's part.
- The size is _medium_ where it was _small_: rows for seven elements and two sources, and the hover and press rules and the ripple besides the disabled rule.
- The entry's _Order_ goes to the plan, which repairs this finding and #166 in one unit.

> A press on a disabled button or link button passes through and clicks the element under it, which then reacts as if pressed. When done, a press on a disabled button reaches nothing, and the button shows no hover or press. Size: small.
>
> Record: `repo:RF-102`.
>
> — COORDINATOR

— ARCHITECT
