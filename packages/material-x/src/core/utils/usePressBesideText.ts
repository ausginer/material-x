import { takesFocus } from './takesFocus.ts';

type Control = HTMLInputElement | HTMLTextAreaElement;

/**
 * Puts the caret at the end in a control that gives no selection, such as a
 * `number`, which then also has nothing selected. The control has the focus.
 */
function moveCaretToEnd(control: Control): void {
  const selection = getSelection()!;
  selection.modify('move', 'forward', 'lineboundary');

  // Firefox doesn't move the caret of a control in this way, and selects the
  // whole value when Tab focuses it. A new value puts the caret at its end. The
  // value is written only when it is the text that the control shows, because a
  // `number` that shows "12." has the value "12". One that shows "1e" has an
  // empty value, so an empty one is never written. In the other browsers nothing
  // is selected any more.
  const selected = selection.toString();

  if (selected && selected === control.value) {
    control.value = '';
    control.value = selected;
  }
}

/**
 * The place of the caret after a press at a point of the window, as in a native
 * control that has the space around its text as its own padding.
 *
 * @param isBeside - Whether the press is on something beside the line, which
 *   can be higher than the line.
 */
function findCaret(
  control: Control,
  x: number,
  y: number,
  isBeside: boolean,
): number {
  const { top, right, bottom, left } = control.getBoundingClientRect();

  if (!isBeside && y < top) {
    return 0;
  }

  if (!isBeside && y >= bottom) {
    return control.value.length;
  }

  // The browser knows the lines, their direction and how far the control is
  // scrolled. The point is the nearest one to the press inside the control.
  const position = document.caretPositionFromPoint(
    Math.min(Math.max(x, left + 1), right - 1),
    Math.min(Math.max(y, top + 1), bottom - 1),
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    { shadowRoots: [control.getRootNode() as ShadowRoot] },
  );

  // The point can be outside the window or under an element of the page.
  return position?.offsetNode === control
    ? position.offset
    : control.value.length;
}

/**
 * Makes `area`, which looks like one field, take a press around `control` as a
 * native control takes one on its padding. The press focuses `control`, selects
 * nothing, and puts the caret at the start of the text above it, at the end
 * below it, and at the start or the end of the line beside it. Without this, the
 * browser selects the whole text, which the next key then replaces, or focuses
 * something else.
 *
 * A press on an element that takes the focus, such as a button in a slot, stays
 * that element's. So does one that a listener below the host cancels.
 *
 * In an `email` or a `number`, which gives a script no selection, the caret
 * goes to the end. In Firefox, one in the middle of such a value stays there.
 *
 * @param control - The text control in the shadow tree.
 * @param beside - The slots that are beside the line, such as an icon's. A press
 *   on the content of one is beside the line at each of its heights.
 * @param area - The host, or an element of the shadow tree around `control`.
 */
export function usePressBesideText(
  host: HTMLElement,
  control: Control,
  beside: Iterable<Element>,
  area: HTMLElement = host,
): void {
  const besides = new Set<EventTarget>(beside);

  host.addEventListener('mousedown', (event) => {
    const path = event.composedPath();
    const inner = path.slice(0, path.indexOf(area));

    if (
      event.button !== 0 ||
      event.defaultPrevented ||
      control.disabled ||
      !path.includes(area) ||
      inner.some((node) => node instanceof Element && takesFocus(node))
    ) {
      return;
    }

    // The browser would move the focus after the event.
    event.preventDefault();

    if (control.selectionStart === null) {
      control.focus();
      moveCaretToEnd(control);
    } else {
      const caret = findCaret(
        control,
        event.clientX,
        event.clientY,
        // A slot can be higher than its content, and is itself the innermost
        // node of a press on its empty room.
        inner.slice(1).some((node) => besides.has(node)),
      );
      // Before the focus, which scrolls the text to the caret.
      control.setSelectionRange(caret, caret);
      control.focus();
    }
  });
}
