import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import '../button/button.ts';
import '../button/icon-button.ts';
import '../core/styles/elevation/elevation.runtime.ts';
import '../icon/icon.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDial } from './hooks/useDial.ts';
import { useMode } from './hooks/useMode.ts';
import { $period, $timeFields, useTimeFields } from './hooks/useTimeFields.ts';
import template from './modal-time-picker.tpl.html' with { type: 'html' };
import styles from './styles/modal/main.css.ts' with { type: 'css' };
import type {
  TimePickerLike,
  TimePickerLikeProps,
} from './time-picker-like.ts';
import { readClock, Time, toMinutes, type TimeUnit } from './utils.ts';

export type ModalTimePickerMode = 'dial' | 'scroll' | 'input';
export type ModalTimePickerOrientation = 'auto' | 'vertical' | 'horizontal';

@trait
export class ModalTimePickerLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ModalTimePickerMode>)
  accessor mode!: ModalTimePickerMode | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ModalTimePickerOrientation>)
  accessor orientation!: ModalTimePickerOrientation | null;
}

export type ModalTimePickerProperties = TimePickerLikeProps &
  Props<typeof ModalTimePickerLike>;
export type ModalTimePickerEvents = Readonly<{
  change: Event;
  cancel: Event;
  close: Event;
}>;
export type ModalTimePickerCSSProperties = EmptyObject;

const ModalTimePickerConstructor: Composed<
  ControlledElementConstructor,
  [typeof TimePickerLike, typeof ModalTimePickerLike]
> = compose(ControlledElement);

/** Where `auto` changes from the vertical dial to the horizontal one. */
const WIDE = matchMedia('(min-width: 600px)');
/** The windows that hold the whole dialog, by the dial's orientation. */
const ROOM = {
  vertical: matchMedia('(min-width: 304px) and (min-height: 472px)'),
  horizontal: matchMedia('(min-width: 572px) and (min-height: 376px)'),
} as const;

/**
 * @tag mx-modal-time-picker
 *
 * @summary Modal time pickers let people choose the hour and the minute of a
 * time in a dialog, on a dial, by scrolling or by typing.
 *
 * @attr {string} value - The initial time, `HH:mm` in 24 hours.
 * @attr {"dial"|"scroll"|"input"} mode - How each opening starts. Without the
 * attribute, `dial`. The user's switch doesn't write it. Where the window has
 * no room for the dial, `dial` draws the scroll fields.
 * @attr {"auto"|"h12"|"h23"} hourcycle - The clock. Without the attribute,
 * `auto`: the clock of the picker's language.
 * @attr {"auto"|"vertical"|"horizontal"} orientation - The dial's layout.
 * Without the attribute, `auto`: vertical in a window narrower than 600px, and
 * horizontal from there.
 * @attr {string} inputlabel - The name of the button that goes to typing.
 * @attr {string} pickerlabel - The name of the button that returns from it.
 *
 * @slot confirm - The text of the button that takes the time.
 * @slot cancel - The text of the button that closes the dialog without it.
 *
 * @csspart impl - The native dialog element.
 *
 * @event change - Fired when the user takes another time, before `close`.
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 * to keep the dialog open.
 * @event close - Fired each time the dialog closes.
 */
@withParts($timeFields, $period)
export default class ModalTimePicker extends ModalTimePickerConstructor {
  #time = toMinutes(null);
  /** Whether the user or a script set the time, which the attribute then doesn't. */
  #isSet = false;
  readonly #dialog: HTMLDialogElement;
  readonly #open: () => void;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles]);
    const dialog = root.querySelector<HTMLDialogElement>('.host')!;
    const dialElement = root.querySelector<HTMLElement>('.dial')!;
    const dialRange = dialElement.querySelector<HTMLInputElement>('.range')!;
    const units = root.querySelectorAll<HTMLElement>('.unit');
    const toggle = root.querySelector<HTMLElement>('.toggle')!;
    const confirm = root.querySelector<HTMLElement>('.confirm')!;
    const fields = root.querySelector<HTMLElement>('.fields')!;
    const ranges = fields.querySelectorAll<HTMLInputElement>('.range');
    const texts = fields.querySelectorAll<HTMLInputElement>('.text');

    this.#dialog = dialog;
    useARIA(this, dialog);

    // The time in progress, which OK makes the value.
    let current = this.#time;
    let view: ModalTimePickerMode = 'dial';

    const timeFields = useTimeFields(
      this,
      {
        fields,
        ranges,
        scrollers: root.querySelectorAll<HTMLElement>('.scroller'),
        texts,
        period: root.querySelector<HTMLElement>('.period')!,
        radios: root.querySelectorAll<HTMLInputElement>('.radio'),
      },
      {
        input(time) {
          current = time;
          dial.show(time);
        },
        change() {},
      },
    );
    const dial = useDial(
      {
        dial: dialElement,
        range: dialRange,
        rings: root.querySelectorAll<HTMLElement>('.ring'),
        units,
      },
      {
        input(time) {
          current = time;
          timeFields.show(time);
        },
        confirm: () => confirm.focus(),
      },
    );

    const orientation = () => {
      const { orientation: own } = this;

      return own && own !== 'auto'
        ? own
        : WIDE.matches
          ? 'horizontal'
          : 'vertical';
    };
    const hasRoom = () => ROOM[orientation()].matches;

    /** The unit whose field, toggle or dial has the focus. */
    const focusedUnit = (): TimeUnit | null => {
      const active = root.activeElement;

      if (!active) {
        return null;
      }

      if (active === dialRange) {
        return dial.unit();
      }

      for (const pair of [units, ranges, texts]) {
        if (active === pair[0]) {
          return 'hour';
        }

        if (active === pair[1]) {
          return 'minute';
        }
      }

      return null;
    };
    const focus = (unit: TimeUnit) => {
      if (view === 'dial') {
        units[unit === 'hour' ? 0 : 1]!.focus();
      } else {
        timeFields.focus(unit);
      }
    };

    /** Draws the mode as the window allows, and keeps the time and the unit. */
    const layOut = () => {
      const mode = modes.read();
      const next = mode === 'dial' && !hasRoom() ? 'scroll' : mode;
      const focused = focusedUnit();

      if (view === 'dial' && next !== 'dial') {
        dial.endDrag();
      }

      dialog.classList.toggle('horizontal', orientation() === 'horizontal');
      dialog.classList.toggle('dial-view', next === 'dial');
      fields.classList.toggle('typed', next === 'input');

      if (next !== view) {
        view = next;

        if (focused) {
          if (next === 'dial') {
            dial.setUnit(focused);
          }

          focus(focused);
        }
      }

      modes.update();
    };

    dialog.classList.add('dial-view');

    const modes = useMode<'dial' | 'scroll'>(
      this,
      { toggle, icon: toggle.firstElementChild as HTMLElement },
      'dial',
      (mode) => (mode === 'dial' && hasRoom() ? 'schedule' : 'swipe_vertical'),
      layOut,
    );

    const readLanguage = () => {
      const clock = readClock(this, this.hourcycle);
      dialog.classList.toggle('h23', !clock.is12);
      dial.setClock(clock);
      dial.show(current);
      timeFields.setClock(clock);
    };

    // Only an open dialog follows its window.
    let opening: AbortController | undefined;

    this.#open = () => {
      current = this.#time;
      timeFields.show(current);
      readLanguage();
      dial.setUnit('hour');
      modes.reset();

      opening = new AbortController();

      for (const query of [WIDE, ROOM.vertical, ROOM.horizontal]) {
        query.addEventListener('change', layOut, { signal: opening.signal });
      }

      // Engines differ on the value that a reopened dialog keeps after a close
      // request, so each opening starts from none.
      dialog.returnValue = '';
      dialog.showModal();
      focus('hour');
    };

    const accept = () => {
      if (!current.equals(this.#time)) {
        this.#time = current;
        this.#isSet = true;
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }

      dialog.close('confirm');
    };

    confirm.addEventListener('click', accept);
    root.querySelector('.cancel')!.addEventListener('click', () => {
      dialog.requestClose();
    });
    fields.addEventListener('keydown', ({ key, target }) => {
      if (key === 'Enter' && (target === texts[0] || target === texts[1])) {
        accept();
      }
    });

    dialog.addEventListener('cancel', (event) => {
      if (
        !this.dispatchEvent(
          new Event('cancel', { cancelable: event.cancelable }),
        )
      ) {
        event.preventDefault();
      }
    });
    dialog.addEventListener('close', () => {
      opening?.abort();
      dial.endDrag();
      this.dispatchEvent(new Event('close'));
    });

    const update = () => {
      if (dialog.open) {
        readLanguage();
      }
    };

    useAttributes(this, {
      value: (_, value) => {
        if (!this.#isSet) {
          this.#time = Time.from(value);
        }
      },
      hourcycle: update,
      orientation: () => {
        if (dialog.open) {
          layOut();
        }
      },
    });
    useMutationObserver(this, update, { attributeFilter: ['lang'] });
  }

  /** The time, which is never `null`. Two times are compared with `equals()`. */
  override get value(): Temporal.PlainTime {
    return this.#time;
  }

  override set value(value: Temporal.PlainTime | null) {
    this.#isSet = true;
    this.#time = toMinutes(value);
  }

  /** Whether the dialog is open. */
  get open(): boolean {
    return this.#dialog.open;
  }

  /**
   * The value that the dialog was closed with: `"confirm"` when the user took
   * the time, and `""` after a close request or a `close()` without a value.
   */
  get returnValue(): string {
    return this.#dialog.returnValue;
  }

  set returnValue(value: string) {
    this.#dialog.returnValue = value;
  }

  /** Opens the dialog at `value`. Does nothing on an open dialog. */
  showModal(): void {
    if (!this.#dialog.open) {
      this.#open();
    }
  }

  /** Closes the dialog, with `returnValue` as its return value. */
  close(returnValue?: string): void {
    this.#dialog.close(returnValue);
  }

  /** Requests that the dialog close, as Escape does. */
  requestClose(returnValue?: string): void {
    this.#dialog.requestClose(returnValue);
  }
}

customElements.define('mx-modal-time-picker', ModalTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-modal-time-picker': ModalTimePicker;
  }
}
