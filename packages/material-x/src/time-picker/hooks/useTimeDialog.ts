import { setAttribute } from '@ydinjs/core/attribute.js';
import type Button from '../../button/button.ts';
import type IconButton from '../../button/icon-button.ts';
import type { OpenDialogLayer } from '../../core/utils/useDialogLayer.ts';
import { createTimeFields, type TimeHandlers } from '../createTimeFields.ts';
import type { HourCycle } from '../getClock.ts';
import type { TimeElements } from '../getTimeElements.ts';
import type { Minutes } from '../utils.ts';
import { useClock } from './useClock.ts';
import { useMode, type ModeHost } from './useMode.ts';
import { usePeriod } from './usePeriod.ts';
import { useTime } from './useTime.ts';

export type TimeDialogElements = TimeElements &
  Readonly<{
    dialog: HTMLDialogElement;
    /** The button that changes between scrolling and typing. */
    switcher: IconButton;
    cancelButton: Button;
    confirmButton: Button;
  }>;

export type TimeDialog = Readonly<{
  /** The time that the user confirmed or the page set. */
  getValue(): Minutes;
  /** The page's write. In an open dialog, another time is also the shown one. */
  setValue(value: Minutes): void;
  /** Opens the dialog, unless it is open. */
  showModal(): void;
}>;

/**
 * The dialog for a time: its value, and the time in progress of an open dialog,
 * which the confirm action makes the value.
 */
export function useTimeDialog(
  host: ModeHost<'dial' | 'scroll'> & Readonly<{ hourcycle: HourCycle | null }>,
  {
    dialog,
    switcher,
    cancelButton,
    confirmButton,
    ...elements
  }: TimeDialogElements,
  openLayer: OpenDialogLayer,
): TimeDialog {
  /** The time in progress. Each opening takes it from the value. */
  let current: Minutes = 0;
  /** The value that the dialog last took, which tells an equal write. */
  let known: Minutes = 0;

  const draw = () => {
    for (const control of controls) {
      control.show(current, time.getInitial());
    }
  };
  const follow = () => {
    if (time.get() !== known) {
      known = time.get();

      if (dialog.open) {
        current = known;
        draw();
      }
    }
  };
  const confirm = () => {
    if (current !== known) {
      time.set(current);
      known = current;
      host.dispatchEvent(new Event('change', { bubbles: true }));
    }

    dialog.close('confirm');
  };

  const time = useTime(host, follow);
  const handlers: TimeHandlers = {
    get: () => current,
    input(next) {
      current = next;
      draw();
    },
    // The page hears no time that isn't confirmed.
    change() {},
  };
  const controls = [
    createTimeFields(elements, handlers),
    usePeriod(host, elements.period, elements.choices, handlers),
  ];
  const readLanguage = useClock(host, (clock) => {
    for (const control of controls) {
      control.setClock(clock);
    }

    draw();
  });
  const resetMode = useMode(host, switcher, 'dial', (mode) => {
    const isInput = mode === 'input';

    for (const field of [elements.hour, elements.minute]) {
      field.mode = isInput ? 'input' : 'scroll';
      // While the time is scrolled, the Enter that ends a typing doesn't
      // confirm.
      setAttribute(field, 'enterkeyhint', isInput ? 'done' : null);
    }
  });

  // A `keypress`, because the browser fires none for an Enter that only
  // confirms a word of an input method.
  elements.fields.addEventListener('keypress', (event) => {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- no other property tells them apart
    if (event.charCode === 13 && elements.hour.mode === 'input') {
      // The key ends here. Its default would act at the element that gets the
      // focus back when the dialog closes.
      event.preventDefault();
      confirm();
    }
  });
  confirmButton.addEventListener('click', confirm);
  cancelButton.addEventListener('click', () => {
    dialog.requestClose();
  });

  // The key that opened the dialog can still be held, and would confirm a time
  // that the user never saw. The fields act on a prevented key too, so a repeat
  // doesn't reach them.
  const stopRepeat = (event: KeyboardEvent) => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  dialog.addEventListener('keydown', stopRepeat, true);
  // When the page stops a repeat's `keydown`, only its `keypress` comes here.
  dialog.addEventListener('keypress', stopRepeat, true);

  return {
    getValue: time.get,
    setValue(value) {
      time.set(value);
      follow();
    },
    showModal() {
      if (dialog.open) {
        return;
      }

      // It throws while another popover opens or closes. A dialog whose closing
      // is still drawn then keeps what it shows.
      openLayer(true);
      // Engines differ on the value that a reopened dialog keeps after a close
      // request, so each opening starts from none.
      dialog.returnValue = '';
      current = known;
      readLanguage();
      resetMode();
      elements.hour.focus();
    },
  };
}
