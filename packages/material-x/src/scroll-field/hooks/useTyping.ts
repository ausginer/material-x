import type { Numbers } from '../utils.ts';

export type TypingElements = Readonly<{
  text: HTMLInputElement;
  range: HTMLInputElement;
}>;

export type TypingCallbacks = Readonly<{
  /** The typed text became the number at `index`. */
  input(index: number): void;
  /** Enter or the loss of focus ended the typing of another number. */
  change(): void;
  /** The typing that `open` began has ended, and Escape takes it back. */
  close(isTakenBack: boolean): void;
  /** `control` is drawn from now on, and the other one isn't. */
  swap(control: HTMLInputElement): void;
}>;

export type Typing = Readonly<{
  show(numbers: Numbers, index: number): void;
  /** Draws the text field for as long as the page asks for it. */
  setMode(isInput: boolean): void;
  /** Whether `open` began a typing that hasn't ended. */
  isOpen(): boolean;
  /** Draws and focuses the text field until Enter, Escape or a loss of focus. */
  open(): void;
  /** Ends the typing that `open` began and keeps its number. */
  close(): void;
}>;

const completions = new WeakMap<HTMLElement, () => void>();

/**
 * Runs `callback` when the user has typed a number as long as the longest of
 * the field's list, after the field's `input`. For a component that has scroll
 * fields and moves the focus to the next one.
 *
 * @internal
 */
export function onTypedComplete(
  field: HTMLElement,
  callback: () => void,
): void {
  completions.set(field, callback);
}

/**
 * The text field that is drawn in place of the range, in `mode="input"` or
 * after Enter or Space on the range. It refuses a character that no number of
 * the list can have there. While its text isn't a number of the list, the value
 * stays, and the field draws it again when it loses the focus.
 */
export function useTyping(
  host: HTMLElement,
  { text, range }: TypingElements,
  { input, change, close, swap }: TypingCallbacks,
): Typing {
  let numbers: Numbers | undefined;
  let index = 0;
  let source = '';
  // The selection before the last edit.
  let start = 0;
  let end = 0;
  let isInput = false;
  let isOpen = false;
  let isMoved = false;

  const isFocused = (control: HTMLInputElement) =>
    host.shadowRoot!.activeElement === control;
  const write = () => {
    source = numbers!.text(index);
    text.value = source;
  };
  /** Draws one of the two controls. A focus in the other one moves to it. */
  const draw = () => {
    const [drawn, other] = isInput || isOpen ? [text, range] : [range, text];

    drawn.hidden = false;
    drawn.setAttribute('part', 'impl');
    other.removeAttribute('part');

    if (isFocused(other)) {
      drawn.focus();
    }

    other.hidden = true;
    swap(drawn);
  };
  const commit = () => {
    if (isMoved) {
      isMoved = false;
      change();
    }
  };
  const finish = (isTakenBack: boolean) => {
    const wasMoved = isMoved;
    isOpen = false;
    isMoved = false;
    draw();
    close(isTakenBack);
    write();

    if (wasMoved && !isTakenBack) {
      change();
    }
  };

  // The number is replaced as a whole, so a press selects it too.
  const select = () => text.select();
  text.addEventListener('focus', () => {
    select();
    // WebKit moves the caret after the event when `showModal()` gives the focus.
    queueMicrotask(select);
  });
  text.addEventListener('click', select);
  // WebKit puts the caret at the press after its `click` otherwise.
  text.addEventListener('mouseup', (event) => event.preventDefault());

  text.addEventListener('beforeinput', () => {
    start = text.selectionStart!;
    end = text.selectionEnd!;
  });
  text.addEventListener('input', (event) => {
    // The element fires its own.
    event.stopPropagation();
    const typed = numbers!.parse(text.value);

    if (!typed) {
      // A user can delete from the start of a number too.
      if (event instanceof InputEvent && event.inputType.startsWith('delete')) {
        ({ value: source } = text);
      } else {
        text.value = source;
        text.setSelectionRange(start, end);
      }

      return;
    }

    const isLonger = start !== end || typed.text.length > source.length;
    ({ text: source } = typed);

    if (text.value !== source) {
      const caret = text.selectionStart;
      text.value = source;
      text.setSelectionRange(caret, caret);
    }

    if (typed.index !== null) {
      if (typed.index !== index) {
        ({ index } = typed);
        isMoved = true;
        input(index);
      }

      if (isLonger && typed.isFull) {
        completions.get(host)?.();
      }
    }
  });
  text.addEventListener('keydown', (event) => {
    if (event.isComposing) {
      return;
    }

    if (event.key === 'Enter') {
      if (isOpen) {
        event.preventDefault();
        finish(false);
      } else {
        commit();
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      finish(true);
    }
  });
  text.addEventListener('blur', () => {
    // The text field keeps the focus of its document when the window loses it.
    if (isOpen && !isFocused(text)) {
      finish(false);
    } else {
      write();
      commit();
    }
  });

  return {
    show(nextNumbers, nextIndex) {
      if (nextNumbers !== numbers || nextIndex !== index) {
        numbers = nextNumbers;
        index = nextIndex;
        isMoved = false;
        // A number keyboard of a phone can have no minus.
        text.inputMode =
          numbers.at(0) < 0 ? 'text' : numbers.decimals ? 'decimal' : 'numeric';
        write();
      }
    },
    setMode(next) {
      isInput = next;

      if (isOpen) {
        finish(false);
      } else {
        commit();
        draw();
      }
    },
    isOpen: () => isOpen,
    open() {
      isOpen = true;
      draw();
    },
    close() {
      if (isOpen) {
        finish(false);
      }
    },
  };
}
