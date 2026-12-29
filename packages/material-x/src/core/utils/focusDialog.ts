/** The least scroll that brings an element into view. */
const NEAREST: ScrollIntoViewOptions = { block: 'nearest', inline: 'nearest' };

/**
 * Focuses `element`, with the browser's own scroll or without it, and tells
 * whether it took focus. It asks the element's tree, because an `<iframe>` that
 * has the focus doesn't match `:focus`.
 */
function focuses(element: HTMLElement, preventScroll: boolean): boolean {
  element.focus({ preventScroll });

  return (
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (element.getRootNode() as Document | ShadowRoot).activeElement === element
  );
}

/**
 * Opens `dialog`, the native dialog of a shadow tree, as a modal dialog or not,
 * with the elements of `inert` inert during the native opening. `focusDialog`
 * then moves focus into it.
 *
 * Engines differ on what they focus when the content is slotted: Firefox and
 * WebKit the dialog, ignoring a slotted `autofocus`, and Chromium the first
 * control in the flat tree. That control can be in the shadow tree of a slotted
 * element that takes no focus itself, which would then keep it (#1219).
 *
 * - With the dialog's children inert, the browser focuses the dialog itself. The
 *   `blur` of the element that had the focus then names the host. Chromium
 *   scrolls the page to the dialog, so this is for one that is fixed to the
 *   window.
 * - With the dialog inert, the browser focuses nothing in it and scrolls
 *   nothing. This is for a dialog that is a box of the page's layout, and for
 *   one that changes its variant. In Chromium, the `blur` then names no element.
 */
export function openDialog(
  dialog: HTMLDialogElement,
  modal: boolean,
  inert: Iterable<Element>,
): void {
  const setInert = (value: boolean) => {
    for (const element of inert) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (element as HTMLElement).inert = value;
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
 * Brings the control that has the focus, which is `slotted` or an element in
 * the open shadow trees inside it, into the view of `content`, the scroller
 * around `slotted`, by the least amount.
 *
 * The control decides whether the content moves. `slotted` can have no box, as
 * `mx-button` has none, be larger than the view, or reach below it while its
 * control is in view, and a scroll to it would then hide the control or what is
 * above it, such as a heading. Only when the content has to move do the elements
 * around the control that fit in the view come into it too, because a scroll to
 * the control alone cuts off the box around it, such as a text field's.
 */
function bringIntoView(slotted: Element, content: HTMLElement): void {
  const elements: Element[] = [];

  for (
    let element: Element | null | undefined = slotted;
    element;
    element = element.shadowRoot?.activeElement
  ) {
    elements.push(element);
  }

  const control = elements.at(-1)!;
  const view = content.getBoundingClientRect();
  const box = control.getBoundingClientRect();
  const fits = ({ width, height }: DOMRect) =>
    width <= view.width && height <= view.height;

  // A scroll to a control that is larger than the view moves it also when a part
  // of it is in view.
  if (
    !fits(box) &&
    box.top < view.bottom &&
    box.bottom > view.top &&
    box.left < view.right &&
    box.right > view.left
  ) {
    return;
  }

  // Read before the scroll, which changes them.
  const left = content.scrollLeft;
  const top = content.scrollTop;
  control.scrollIntoView(NEAREST);

  if (content.scrollLeft === left && content.scrollTop === top) {
    return;
  }

  // The control is the last, so it is in view when another element can't be.
  for (const element of elements) {
    if (element === control || fits(element.getBoundingClientRect())) {
      element.scrollIntoView(NEAREST);
    }
  }
}

/**
 * Moves focus into `dialog`, the native dialog of a shadow tree, once it has
 * opened: to the first element assigned to `slots` that has `autofocus`, else
 * to the first one that takes focus, else to the dialog. The browser scrolls to
 * a slotted element that is out of view, and not to the dialog.
 *
 * With `content`, the scroller of a dialog that is fixed to the window and
 * starts its motion outside it, the browser doesn't scroll for the focus. WebKit
 * would scroll the page towards the text that is selected in a field, about two
 * frames later, while the field is still outside the window. Instead, the
 * control that has the focus decides whether `content` scrolls. Without the
 * browser's scroll, a long text in a field can have its caret out of view, so
 * another dialog keeps that scroll.
 */
export function focusDialog(
  dialog: HTMLDialogElement,
  slots: readonly HTMLSlotElement[],
  content?: HTMLElement,
): void {
  const elements = slots.flatMap(
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (slot) => slot.assignedElements({ flatten: true }) as HTMLElement[],
  );
  const marked = elements.find((element) => element.hasAttribute('autofocus'));
  const focused =
    marked && focuses(marked, !!content)
      ? marked
      : elements.find((element) => focuses(element, !!content));

  if (!focused) {
    dialog.focus({ preventScroll: true });
  } else if (content) {
    bringIntoView(focused, content);
  }
}
