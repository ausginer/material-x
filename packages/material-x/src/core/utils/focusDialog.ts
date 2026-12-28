/**
 * Focuses `element`, and tells whether it took focus. It asks the element's
 * tree, because an `<iframe>` that has the focus doesn't match `:focus`.
 */
function focuses(element: HTMLElement): boolean {
  element.focus();

  return (
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (element.getRootNode() as Document | ShadowRoot).activeElement === element
  );
}

/**
 * Moves focus into `dialog`, the native dialog of a shadow tree, once it has
 * opened: to the first element assigned to `slots` that has `autofocus`, else
 * to the first one that takes focus, else to the dialog.
 *
 * Engines differ on what a dialog focuses when its content is slotted: Chromium
 * a focusable element in the flat tree, Firefox and WebKit the dialog, ignoring
 * a slotted `autofocus`.
 */
export function focusDialog(
  dialog: HTMLDialogElement,
  slots: readonly HTMLSlotElement[],
): void {
  const elements = slots.flatMap(
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (slot) => slot.assignedElements({ flatten: true }) as HTMLElement[],
  );
  const marked = elements.find((element) => element.hasAttribute('autofocus'));

  if (!(marked && focuses(marked)) && !elements.some(focuses)) {
    dialog.focus();
  }
}
