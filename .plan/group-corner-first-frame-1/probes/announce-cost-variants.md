# #614's recheck-1: the architect's variants of `useChildren.ts`, measured with the reviewer's scale probe

Each variant edits `packages/material-x/src/core/utils/useChildren.ts` at `33341b195` alone and is reverted after its run. The probe is [`../../reviews/group-corner-first-frame-1/probes/reviewer-scale-probe.browser.test.ts`](../../reviews/group-corner-first-frame-1/probes/reviewer-scale-probe.browser.test.ts), copied into `packages/material-x/tests/` while it runs, in Chromium: `MX_TEST_ENGINES=chromium aube exec vitest run --project 'browser*' --reporter=verbose tests/reviewer-scale-probe.browser.test.ts`.

- **head:** the file as at `33341b195`.
- **main:** the file as at `afa7232ef`.
- **sets:** `read`'s two `includes` comparisons replaced by `Set` lookups, `kept = new Set(next)` and `held = new Set(children)`.
- **incremental, with update:** the announcement's listener is no longer `read`. It returns when the event's target is a child already, has no receiver, or isn't assigned to the slot. When the target doesn't follow the last child in document order, it runs `read`. Otherwise it runs the target's join alone, appends it to the children and runs `update` with them.
- **incremental, no update:** the same, without `update`.

```ts
const announced = (event: Event): void => {
  const child = event.target as C;
  if (
    children.includes(child) ||
    !receivers.has(child) ||
    child.assignedSlot !== slot
  ) {
    return;
  }
  const last = children.at(-1);
  if (
    last &&
    !(last.compareDocumentPosition(child) & Node.DOCUMENT_POSITION_FOLLOWING)
  ) {
    read();
    return;
  }
  const part = receivers.get(child)!;
  part.release?.();
  part.release = () => {
    release(child);
  };
  join?.(child, part);
  children = [...children, child];
  update?.(children); // left out in "incremental, no update"
};
slot.addEventListener(CHILD_CONNECTED, announced, { capture: true });
```

The variants are readings, not a design: the `includes` guard and the copied array are linear per announcement.
