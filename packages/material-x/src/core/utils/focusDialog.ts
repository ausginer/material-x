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
 * Opens `dialog`, the native dialog of a shadow tree, as a modal dialog or not,
 * and leaves focus on the dialog itself. `focusDialog` then moves it on.
 *
 * Engines differ on what they focus when the content is slotted: Firefox and
 * WebKit the dialog, ignoring a slotted `autofocus`, and Chromium the first
 * control in the flat tree. That control can be in the shadow tree of a slotted
 * element that takes no focus itself, which would then keep it (#1219). So the
 * content is inert during the native opening. An inert dialog would take no
 * focus, and the `blur` of the element that had it would then name no element
 * that takes it, as if focus left the page.
 */
export function openDialog(dialog: HTMLDialogElement, modal: boolean): void {
  const setInert = (inert: boolean) => {
    for (const child of dialog.children) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (child as HTMLElement).inert = inert;
    }
  };

  setInert(true);

  if (modal) {
    dialog.showModal();
  } else {
    dialog.show();
  }

  setInert(false);
}

/**
 * Moves focus into `dialog`, the native dialog of a shadow tree, once it has
 * opened: to the first element assigned to `slots` that has `autofocus`, else
 * to the first one that takes focus, else to the dialog.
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
