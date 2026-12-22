import { draggable } from '@ydinjs/drag/draggable.js';
import { hourOnClock, type Clock, type TimeUnit } from '../utils.ts';

export type DialElements = Readonly<{
  dial: HTMLElement;
  range: HTMLInputElement;
  /** The ring of numbers, and its copy in the hand. */
  rings: ArrayLike<HTMLElement>;
  /** The toggles of the hour and of the minute. */
  units: ArrayLike<HTMLElement>;
}>;

export type DialCallbacks = Readonly<{
  /** The user chose a time on the dial. */
  input(time: Temporal.PlainTime): void;
  /** The user pressed Enter on the minute. */
  confirm(): void;
}>;

export type Dial = Readonly<{
  show(time: Temporal.PlainTime): void;
  setClock(clock: Clock): void;
  setUnit(unit: TimeUnit): void;
  unit(): TimeUnit;
  /** Ends a drag at the time that it reached. */
  endDrag(): void;
}>;

/** A press this close to the centre, in pixels, chooses nothing. */
const CENTER_RADIUS = 24;
/** Halfway between the numbers of the outer and of the inner ring. */
const RINGS_BOUNDARY = 87;

const STEPS: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

/**
 * A clock's dial, which sets the hour or the minute. A press chooses the
 * nearest number and a drag each hour or minute that it passes, and the release
 * of either goes from the hour to the minute.
 */
export function useDial(
  { dial, range, rings, units }: DialElements,
  { input, confirm }: DialCallbacks,
): Dial {
  let time: Temporal.PlainTime;
  let unit: TimeUnit = 'hour';
  let clock: Clock;
  // Grows past a turn, so that the hand crosses the top by the shorter arc.
  let angle = 0;

  for (const ring of Array.from(rings)) {
    Array.from(ring.children, (number, index) =>
      (number as HTMLElement).style.setProperty('--_index', String(index)),
    );
  }

  const count = () => (unit === 'minute' ? 60 : clock.is12 ? 12 : 24);
  const position = () =>
    unit === 'minute' ? time.minute : time.hour % count();

  const draw = () => {
    const isMinute = unit === 'minute';
    const current = position();
    const degrees = current * (isMinute ? 6 : 30);
    // From -180 to 180.
    const turn = ((((degrees - angle) % 360) + 540) % 360) - 180;
    angle += turn;

    dial.style.setProperty('--_angle', `${angle}deg`);
    dial.classList.toggle('inner', !isMinute && !clock.is12 && current >= 12);
    dial.classList.toggle('rings', !isMinute && !clock.is12);

    for (const ring of Array.from(rings)) {
      for (const [index, number] of Array.from(ring.children).entries()) {
        const text = isMinute
          ? String((index * 5) % 60).padStart(2, '0')
          : clock.is12
            ? String(index % 12 || 12)
            : index
              ? String(index)
              : '00';

        // WebKit fires no `click` for a press whose text was replaced.
        if (number.textContent !== text) {
          number.textContent = text;
        }
      }
    }

    const hour = String(hourOnClock(time.hour, clock.is12)).padStart(2, '0');
    const minute = String(time.minute).padStart(2, '0');
    units[0]!.textContent = hour;
    units[1]!.textContent = minute;
    units[0]!.ariaLabel = `${clock.hour} ${hour}`;
    units[1]!.ariaLabel = `${clock.minute} ${minute}`;
    units[0]!.ariaPressed = String(!isMinute);
    units[1]!.ariaPressed = String(isMinute);

    range.min = !isMinute && clock.is12 ? '1' : '0';
    range.max = String(!isMinute && clock.is12 ? 12 : count() - 1);
    range.value = String(
      isMinute ? time.minute : hourOnClock(time.hour, clock.is12),
    );
    range.ariaLabel = isMinute ? clock.minute : clock.hour;
  };

  /** Sets the hour or the minute to a place on the dial. */
  const choose = (next: number) => {
    if (next !== position()) {
      time =
        unit === 'minute'
          ? time.with({ minute: next })
          : time.with({
              hour: next + (clock.is12 && time.hour >= 12 ? 12 : 0),
            });
      draw();
      input(time);
    }
  };
  /** Chooses the number at a point, and tells whether there is one. */
  const chooseAt = (x: number, y: number, isDrag: boolean): boolean => {
    const { left, top, width, height } = dial.getBoundingClientRect();
    const dx = x - left - width / 2;
    const dy = y - top - height / 2;
    const distance = Math.hypot(dx, dy);

    if (distance < CENTER_RADIUS) {
      return false;
    }

    const degrees = (Math.atan2(dx, -dy) * 180) / Math.PI + 360;

    if (unit === 'minute') {
      choose(
        isDrag
          ? Math.round(degrees / 6) % 60
          : (Math.round(degrees / 30) * 5) % 60,
      );
    } else {
      choose(
        (Math.round(degrees / 30) % 12) +
          (!clock.is12 && distance < RINGS_BOUNDARY ? 12 : 0),
      );
    }

    return true;
  };

  const setUnit = (next: TimeUnit) => {
    unit = next;
    draw();
  };
  const release = () => {
    if (unit === 'hour') {
      const hasFocus = units[0]!.matches(':focus');
      setUnit('minute');

      if (hasFocus) {
        units[1]!.focus();
      }
    }
  };

  // Whether the press in progress chose a number.
  let isChosen = false;

  // The press chooses at once, before a drag starts, so a drag's first time is
  // the one under the finger.
  const controller = draggable<Temporal.PlainTime>(dial, {
    admit({ clientX, clientY }) {
      const before = time;
      isChosen = chooseAt(clientX, clientY, false);

      return { item: dial, state: before };
    },
    activate(drag, before) {
      const follow = () => {
        chooseAt(drag.x, drag.y, true);
      };

      return {
        start() {
          dial.classList.add('dragged');
          follow();
        },
        move: follow,
        end(outcome) {
          dial.classList.remove('dragged');

          if (outcome.type !== 'canceled') {
            release();
          } else if (outcome.origin === 'escape') {
            time = before;
            draw();
            input(time);
          }
        },
      };
    },
  });

  // A press without a drag. The controller swallows the click of a drag.
  dial.addEventListener('click', () => {
    if (isChosen) {
      release();
    }
  });
  // The focus stays where it is.
  dial.addEventListener('mousedown', (event) => event.preventDefault());

  range.addEventListener('keydown', (event) => {
    const step = STEPS[event.key];

    if (step) {
      event.preventDefault();
      choose((position() + step + count()) % count());
    } else if (event.key === 'Enter') {
      event.preventDefault();

      if (unit === 'hour') {
        setUnit('minute');
        units[1]!.focus();
      } else {
        confirm();
      }
    }
  });
  range.addEventListener('input', (event) => {
    event.stopPropagation();
    choose(range.valueAsNumber % count());
  });

  Array.from(units, (element, index) =>
    element.addEventListener('click', ({ detail }) => {
      setUnit(index ? 'minute' : 'hour');

      // Enter or Space, and not a press.
      if (!detail) {
        range.focus();
      }
    }),
  );

  return {
    show(next) {
      time = next;
      draw();
    },
    setClock(next) {
      clock = next;
    },
    setUnit,
    unit: () => unit,
    endDrag() {
      controller.requestCancel();
    },
  };
}
