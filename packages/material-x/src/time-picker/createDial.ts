import { draggable } from '@ydinjs/drag/draggable.js';
import type { TimeControl, TimeHandlers } from './createTimeFields.ts';
import {
  toShownHour,
  toTwoDigits,
  withShownHour,
  type Minutes,
} from './utils.ts';

export type DialElements = Readonly<{
  /** The face, which takes the presses and the drags. */
  dial: HTMLElement;
  /** The native range that has the focus, the keys and the role. */
  range: HTMLInputElement;
  /** The ring of numbers, and its copy in the hand's handle. */
  rings: Iterable<HTMLElement>;
  /** The toggle buttons that show the hour and the minute. */
  hourToggle: HTMLButtonElement;
  minuteToggle: HTMLButtonElement;
  /** The element that Enter on the minute moves the focus to. */
  confirmButton: HTMLElement;
}>;

export type Dial = TimeControl &
  Readonly<{
    /** Makes the dial set the hour, and ends the hand's movement. */
    reset(): void;
    /** Ends a drag at the time that it reached. */
    endDrag(): void;
  }>;

/** The width that the distances below are measured in. */
const SIZE = 256;
/** A press that is closer to the centre chooses nothing. */
const CENTER_RADIUS = 24;
/** Halfway between the rings, whose radii are 101 and 73. */
const RINGS_BOUNDARY = 87;

/**
 * The dial of a clock, with the two toggle buttons that say whether it sets the
 * hour or the minute. A press chooses the nearest number, and a drag each hour
 * or minute that it passes. The release of either goes from the hour to the
 * minute. Escape during a drag gives back the time from before it.
 */
export function createDial(
  { dial, range, rings, hourToggle, minuteToggle, confirmButton }: DialElements,
  { get, input }: TimeHandlers,
): Dial {
  const numbers = Array.from(rings, ({ children }) => [...children]).flatMap(
    (ring) =>
      ring.map((number, index) => [number as HTMLElement, index] as const),
  );
  let isMinute = false;
  let is12Hour = false;
  /** In degrees. It grows past a turn, so the hand takes the shorter arc. */
  let angle = 0;
  /** Whether the press in progress has chosen a number. */
  let isChosen = false;

  const min = () => (is12Hour && !isMinute ? 1 : 0);
  const count = () => (isMinute ? 60 : is12Hour ? 12 : 24);
  /** The hour or the minute, as the clock shows it. */
  const read = () => (isMinute ? get() % 60 : toShownHour(get(), is12Hour));

  const draw = () => {
    const value = read();
    const time = get();
    const turn = value * (isMinute ? 6 : 30) - angle;
    // The same place on the dial, from -180 to 180 degrees away.
    angle += turn - Math.round(turn / 360) * 360;

    dial.style.setProperty('--_angle', String(angle));
    dial.classList.toggle('inner', !isMinute && !is12Hour && value >= 12);
    range.value = String(value);
    hourToggle.textContent = toTwoDigits(toShownHour(time, is12Hour));
    minuteToggle.textContent = toTwoDigits(time % 60);
  };
  /** Draws what depends on the clock and on what the dial sets, and the time. */
  const redraw = () => {
    dial.classList.toggle('two-rings', !isMinute && !is12Hour);

    for (const [number, index] of numbers) {
      number.textContent = isMinute
        ? toTwoDigits((index * 5) % 60)
        : is12Hour
          ? String(index || 12)
          : index
            ? String(index)
            : '00';
    }

    range.min = String(min());
    range.max = String(min() + count() - 1);
    range.setAttribute('aria-labelledby', isMinute ? 'minute' : 'hour');
    hourToggle.ariaPressed = String(!isMinute);
    minuteToggle.ariaPressed = String(isMinute);
    draw();
  };
  const setMinute = (next: boolean) => {
    isMinute = next;
    redraw();
  };

  const choose = (value: number) => {
    if (value !== read()) {
      const time = get();
      input(
        isMinute
          ? time - (time % 60) + value
          : withShownHour(time, value, is12Hour),
      );
    }
  };
  /** Goes on by `step`, from the last number to the first too. */
  const move = (step: number) => {
    choose(((read() - min() + step + count()) % count()) + min());
  };

  const release = () => {
    if (isChosen && !isMinute) {
      const hasFocus = hourToggle.matches(':focus');
      setMinute(true);

      if (hasFocus) {
        minuteToggle.focus();
      }
    }

    isChosen = false;
  };

  for (const [number, index] of numbers) {
    number.style.setProperty('--_index', String(index));
  }

  const controller = draggable<
    Readonly<{ before: Minutes; follow(x: number, y: number): void }>
  >(dial, {
    // The press chooses at once, so the hand is under the finger before a drag
    // starts.
    admit({ clientX, clientY }) {
      const before = get();
      // Read once for the press and its drag, during which the dial stays.
      const { left, top, width } = dial.getBoundingClientRect();
      const chooseAt = (x: number, y: number, numberStep: number) => {
        const toRight = ((x - left) / width - 0.5) * SIZE;
        const down = ((y - top) / width - 0.5) * SIZE;
        const distance = Math.hypot(toRight, down);

        if (distance < CENTER_RADIUS) {
          return;
        }

        // Clockwise from the top, as a part of a turn from 0 to 1.
        const turn = (Math.atan2(-toRight, down) / Math.PI + 1) / 2;
        const hour = Math.round(turn * 12) % 12;
        isChosen = true;
        choose(
          isMinute
            ? (Math.round((turn * 60) / numberStep) * numberStep) % 60
            : is12Hour
              ? hour || 12
              : hour + (distance < RINGS_BOUNDARY ? 12 : 0),
        );
      };

      isChosen = false;
      chooseAt(clientX, clientY, 5);

      return {
        item: dial,
        state: {
          before,
          follow(x, y) {
            chooseAt(x, y, 1);
          },
        },
      };
    },
    activate(drag, { before, follow }) {
      const followPointer = () => {
        follow(drag.x, drag.y);
      };

      dial.classList.add('dragged');
      drag.use(() => {
        dial.classList.remove('dragged');
      });

      return {
        // The sample that activates reaches `start` and not `move`.
        start: followPointer,
        move: followPointer,
        end(outcome) {
          if (outcome.type !== 'canceled') {
            release();
          } else if (outcome.origin === 'escape') {
            isChosen = false;
            input(before);
          }
        },
      };
    },
  });

  // The release of a press. The drag swallows the click that ends it.
  dial.addEventListener('click', release);
  // The dial takes no focus, and a press on it would take the focus away.
  dial.addEventListener('mousedown', (event) => event.preventDefault());

  const page = () => Math.round((count() - 1) / 10);
  const actions: Readonly<Record<string, () => void>> = {
    ArrowDown: () => move(1),
    ArrowRight: () => move(1),
    ArrowUp: () => move(-1),
    ArrowLeft: () => move(-1),
    PageDown: () => move(page()),
    PageUp: () => move(-page()),
    Home: () => choose(min()),
    End: () => choose(min() + count() - 1),
    Enter() {
      if (isMinute) {
        confirmButton.focus();
      } else {
        setMinute(true);
        minuteToggle.focus();
      }
    },
  };

  range.addEventListener('keydown', (event) => {
    const action = actions[event.key];

    // With one of these keys, an arrow or Home is the browser's.
    if (action && !event.altKey && !event.ctrlKey && !event.metaKey) {
      // The default of Enter would press the button that gets the focus.
      event.preventDefault();
      action();
    }
  });
  // An assistive technology's adjustment.
  range.addEventListener('input', (event) => {
    event.stopPropagation();
    choose(range.valueAsNumber);
  });

  for (const toggle of [hourToggle, minuteToggle]) {
    toggle.addEventListener('click', ({ detail }) => {
      setMinute(toggle === minuteToggle);

      // Enter or Space, and not a press.
      if (!detail) {
        range.focus();
      }
    });
  }

  return {
    show: draw,
    setClock(clock) {
      ({ is12Hour } = clock);
      redraw();
    },
    reset() {
      setMinute(false);

      for (const animation of dial.getAnimations({ subtree: true })) {
        animation.finish();
      }
    },
    endDrag() {
      controller.requestCancel();
    },
  };
}
