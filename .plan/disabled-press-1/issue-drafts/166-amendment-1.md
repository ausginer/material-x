### Amendment 1

The first change of `repo:RF-101`'s contract, so the entry's text on `main` is written here as the body, with `tier:A`, as `repo:RD-56` says for an open frozen entry. Asked by the coordinator after #412 and #422: a reading at `6579daf5c` in Chromium, Firefox and WebKit, on `material-x/disabled-press-1`, read again at `863c09c7b` with the same result. The owner answered Q1 (a) on 2026-12-05, relayed by the coordinator, before this revision was posted, so it is posted with the answer.

- _The elements_ add `mx-link-button` disabled by its group, a second source since #404, and `mx-link-icon-button`, which #546 adds with the same trait.
- `focus()` was read: it focuses both elements. By the owner's answer to Q1, it shouldn't. Property 2 is new and states it. Property 3 takes the disabled anchor's `tabindex` away, which replaces #404's property 1 where it gives `tabindex="-1"`.
- Property 1's witness for `mx-link-button` reverts the repair, because a press reaches the link button only once #167 is repaired.
- The size is _large_ where it was _small_: the repair is in `@ydinjs/core`, its rows are in `@ydinjs/material-x`, and #404's rows change.
- The entry's _Order_ goes to the plan, which repairs this finding and #167 in one unit.

> A pointer press on a disabled list link item or link button moves focus to it, although disabled means it takes no focus. When done, a press on any disabled linkable element moves no focus and fires no focus event. Size: small.
>
> Record: `repo:RF-101`.
>
> — COORDINATOR

— ARCHITECT
