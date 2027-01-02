import { takesFocus } from './takesFocus.ts';

type Control = HTMLInputElement | HTMLTextAreaElement;

/**
 * Puts the caret at the end in a control that gives a script no selection, such
 * as a `number`. A whole value that was selected then isn't selected any more.
 * In Firefox, a caret inside the text and a selection of a part of it stay. The
 * control has the focus.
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
  const { top, right, bottom, left, height } = control.getBoundingClientRect();

  if (!isBeside && y < top) {
    return 0;
  }

  if (!isBeside && y >= bottom) {
    return control.value.length;
  }

  // The styles and the scroll position don't have the page's `zoom` in them.
  const zoom = height / control.offsetHeight;
  const style = getComputedStyle(control);
  const lineHeight =
    control instanceof HTMLTextAreaElement
      ? Number.parseFloat(style.lineHeight) * zoom
      : height;
  // A scrollbar that takes up width is at the end of the lines, and the browser
  // gives no place in the text for a point on it.
  const scrollbar = (control.offsetWidth - control.clientWidth) * zoom;
  const isRtl = style.direction === 'rtl';
  const textLeft = left + (isRtl ? scrollbar : 0) + 1;
  const textRight = right - (isRtl ? 0 : scrollbar) - 1;
  // The height of the press in the text, which a control can have scrolled.
  const textY =
    Math.min(Math.max(y, top + 1), bottom - 1) - top + control.scrollTop * zoom;
  const line = Math.floor(textY / lineHeight);

  // A line that the control's edge cuts comes into view whole, as the caret
  // brings it there anyway.
  control.scrollTop =
    Math.min(
      Math.max(control.scrollTop * zoom, (line + 1) * lineHeight - height),
      line * lineHeight,
    ) / zoom;

  const textTop = top - control.scrollTop * zoom;

  // The browser knows the line's text, its direction and how far a one-line
  // control is scrolled. Without an answer for a point of the text, something
  // covers the point or it is outside the window.
  const askOffset = (askedX: number, askedY: number): number | null => {
    const position = document.caretPositionFromPoint(
      askedX,
      textTop + askedY,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      { shadowRoots: [control.getRootNode() as ShadowRoot] },
    );

    return position?.offsetNode === control ? position.offset : null;
  };

  // The browser is asked at the middle of the line, because the label can cover
  // the line's top, and WebKit takes the line's last pixels for the next line.
  // Where the middle gives no answer, the height of the press can give one. It
  // gives none either when something covers the text there too, as it can beside
  // a press on an icon, and the caret then goes to the end of the text.
  for (const askedY of [(line + 0.5) * lineHeight, textY]) {
    const offset = askOffset(
      Math.min(Math.max(x, textLeft), textRight),
      askedY,
    );

    if (offset !== null) {
      const leftOffset = askOffset(textLeft, askedY);
      const rightOffset = askOffset(textRight, askedY);

      // Below the last character, Firefox and WebKit can answer with 0 or 1 in
      // place of the end, and with the same at both edges. Each line above has
      // one character at least, such as its line break. So an answer is true
      // when it is greater than the line's index, when all those lines are
      // empty, or when the line has text, whose two ends are different places.
      return offset > line ||
        control.value.slice(0, offset) === '\n'.repeat(line) ||
        (leftOffset !== null &&
          rightOffset !== null &&
          leftOffset !== rightOffset)
        ? offset
        : control.value.length;
    }
  }

  return control.value.length;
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
 * In an `email` or a `number`, the caret goes to the end after each of these
 * presses, because a script can't choose its place there. In Firefox, a caret
 * inside the text stays, and so does a selection that isn't the whole value.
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
