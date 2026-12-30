/**
 * `repo:RD-218` properties 10 and 17: what the page does around
 * `mx-modal-date-picker` leaves its month in its place, and what else holds or
 * hides the months only delays the end of their scroll, DP-70 to DP-76 of
 * `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  expectRest,
  frames,
  monthName,
  nativeButton,
  offsetOfMonth,
  openPicker,
  part,
  type Picker,
  shownDays,
  shownMonth,
  startNext,
  turnAcross,
  wait,
  watchMonths,
} from './modal-date-picker.fixtures.ts';

const AUGUST = 'August 2025';
const SEPTEMBER = 'September 2025';
const DIRECTIONS = [
  ['ltr', 'rtl'],
  ['rtl', 'ltr'],
] as const;

/** A picker at rest, and the element around it, which has the direction. */
type RestingPicker = Readonly<{ picker: Picker; parent: HTMLElement }>;

/** An open picker whose calendar has been at rest for half a second. */
async function openAtRest(
  dir: string,
  { style = '', min }: Readonly<{ style?: string; min?: string }> = {},
): Promise<RestingPicker> {
  const parent = document.createElement('main');
  parent.dir = dir;
  parent.style.cssText = style;
  document.body.append(parent);
  const picker = await openPicker({
    attributes: { value: '2025-08-17', ...(min && { min }) },
    parent,
  });
  await wait(500);

  expect(monthName(picker)).toBe(AUGUST);

  return { picker, parent };
}

/** Presses _next_ and expects the calendar to come to rest at `month`. */
async function expectNext(picker: Picker, month = SEPTEMBER): Promise<void> {
  nativeButton(picker, '.next').click();
  await expectRest(picker, [month]);
}

/** Keeps the page busy for `time` milliseconds. */
function block(time: number): void {
  const start = performance.now();

  while (performance.now() - start < time) {
    // The page does nothing else.
  }
}

afterEach(async () => {
  // It fails while no finger is down.
  await commands.touch('touchCancel').catch(() => {});
});

describe('mx-modal-date-picker calendar under a CSS zoom (DP-70)', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each([1.25, 0.8])(
      'should show one month as wide as itself with a zoom of %f',
      async (zoom) => {
        const { picker } = await openAtRest(dir, { style: `zoom: ${zoom}` });
        const scroller = part(picker, '.months');
        const calendar = scroller.getBoundingClientRect();
        const days = shownDays(picker);
        const isInside = (day: Element) => {
          const { left, right } = day.getBoundingClientRect();

          return left >= calendar.left - 0.5 && right <= calendar.right + 0.5;
        };
        const others = [
          ...scroller.querySelectorAll('.month[inert] .day[aria-label]'),
        ].filter((day) => {
          const { left, right } = day.getBoundingClientRect();

          return right > calendar.left + 0.5 && left < calendar.right - 0.5;
        });

        expect(
          Math.abs(
            shownMonth(picker).getBoundingClientRect().width - calendar.width,
          ),
        ).toBeLessThan(0.5);
        expect(days).toHaveLength(31);
        expect(days.filter((day) => !isInside(day))).toEqual([]);
        expect(others).toEqual([]);
      },
    );
  });
});

describe('mx-modal-date-picker whose boxes around it change at rest (DP-71)', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each<
      readonly [string, (resting: RestingPicker) => void | Promise<void>]
    >([
      [
        'an element around it becomes a grid',
        ({ parent }) => {
          parent.style.display = 'grid';
        },
      ],
      [
        'an element around it loses its box',
        ({ parent }) => {
          parent.style.display = 'contents';
        },
      ],
      [
        'an element around it is a flex container for two frames',
        async ({ parent }) => {
          parent.style.display = 'flex';
          await frames(2);
          parent.style.display = '';
        },
      ],
      [
        'the host gets a box',
        ({ picker: { host } }) => {
          host.style.display = 'block';
        },
      ],
      [
        'the page hides it and shows it in one task',
        ({ picker: { host } }) => {
          host.style.display = 'none';
          // The read makes the browser lay the page out without the picker.
          host.getBoundingClientRect();
          host.style.display = '';
        },
      ],
    ])('should keep its month when %s', async (_change, act) => {
      const resting = await openAtRest(dir);
      await act(resting);
      await expectRest(resting.picker, [AUGUST]);
      await expectNext(resting.picker);
    });
  });
});

describe('mx-modal-date-picker whose direction changes (DP-72)', () => {
  describe.each(DIRECTIONS)('from %s to %s', (dir, other) => {
    describe.each<readonly [string, (resting: RestingPicker) => HTMLElement]>([
      ['the host', ({ picker }) => picker.host],
      ['an element around it', ({ parent }) => parent],
      ['the root', () => document.documentElement],
    ])('on %s', (_where, getElement) => {
      /** A picker at rest whose direction `element` gives. */
      const openTurnable = async () => {
        const resting = await openAtRest(dir);
        const element = getElement(resting);
        onTestFinished(() => {
          document.documentElement.removeAttribute('dir');
        });

        if (element === document.documentElement) {
          element.dir = dir;
          resting.parent.removeAttribute('dir');
          await wait(500);
        }

        return { picker: resting.picker, element };
      };

      it('should keep its month at rest, and scroll to the next one', async () => {
        const { picker, element } = await openTurnable();
        element.dir = other;
        await expectRest(picker, [AUGUST]);

        const scroller = part(picker, '.months');
        const start = scroller.scrollLeft;
        const jumps: number[] = [];
        let before = start;
        // It runs before the picker's own listener, and the next one after it.
        // A slow browser draws no position between the two months.
        picker.host.shadowRoot!.addEventListener(
          'scroll',
          () => {
            before = scroller.scrollLeft;
          },
          { capture: true },
        );
        scroller.addEventListener('scroll', () => {
          if (scroller.scrollLeft !== before) {
            jumps.push(scroller.scrollLeft - before);
          }
        });
        nativeButton(picker, '.next').click();

        expect(scroller.scrollLeft).toBe(start);
        await expectRest(picker, [SEPTEMBER]);
        expect(jumps).toEqual([]);
      });

      it('should go to the next month by a wheel afterwards', async () => {
        const { picker, element } = await openTurnable();
        element.dir = other;
        await expectRest(picker, [AUGUST]);
        await turnAcross(picker, other, 0.8);
        await expectRest(picker, [SEPTEMBER]);
      });

      it('should keep its month when the direction changes back 300ms later', async () => {
        const { picker, element } = await openTurnable();
        element.dir = other;
        await wait(300);
        element.dir = dir;
        await expectRest(picker, [AUGUST]);
      });
    });

    it('should go on by a wheel from the first month, which a new direction doesn’t move', async () => {
      const { picker, parent } = await openAtRest(dir, { min: '2025-08-01' });
      parent.dir = other;
      await expectRest(picker, [AUGUST]);
      await turnAcross(picker, other, 0.8);
      await expectRest(picker, [SEPTEMBER]);
    });

    it('should end a wheel’s scroll at a month beside it when the direction changes', async () => {
      const { picker, parent } = await openAtRest(dir);
      await turnAcross(picker, dir, 0.4);
      await nextFrame();
      parent.dir = other;
      await expectRest(picker, [AUGUST, SEPTEMBER]);
    });

    it('should end a wheel’s scroll of most of a month at a month beside it when the direction changes 40ms later', async () => {
      const { picker, parent } = await openAtRest(dir);
      await turnAcross(picker, dir, 0.8);
      await wait(40);
      parent.dir = other;
      await expectRest(picker, [AUGUST, SEPTEMBER]);
    });
  });
});

// Playwright sends a finger's events through the protocol of Chromium alone.
describe.runIf(server.browser === 'chromium')(
  'mx-modal-date-picker with a finger beside its months (DP-73)',
  () => {
    it.each(DIRECTIONS)(
      'should end the scroll once the finger on the months has left, %s',
      async (dir) => {
        const { picker } = await openAtRest(dir);
        const months = part(picker, '.months').getBoundingClientRect();
        const headline = part(picker, '.headline').getBoundingClientRect();
        const sign = dir === 'rtl' ? 1 : -1;
        const start = dir === 'rtl' ? months.left + 30 : months.right - 30;
        const y = months.top + 150;
        const held = [start + sign * 80, y, 1] as const;
        const beside = [headline.left + 80, headline.top + 20, 2] as const;

        await startNext(picker);
        await commands.touch('touchStart', [start, y, 1]);

        for (let step = 1; step <= 8; step += 1) {
          // oxlint-disable-next-line no-await-in-loop -- one move after another
          await commands.touch('touchMove', [start + sign * step * 10, y, 1]);
          // oxlint-disable-next-line no-await-in-loop -- the same
          await nextFrame();
        }

        await commands.touch('touchStart', held, beside);
        await wait(400);

        // The first finger holds the months between two places.
        expect(Math.abs(offsetOfMonth(picker))).toBeGreaterThan(1);

        await commands.touch('touchEnd', held);
        await expectRest(picker, [AUGUST, SEPTEMBER]);
        const month = monthName(picker);
        await commands.touch('touchEnd');
        await expectRest(picker, [month]);
      },
    );
  },
);

describe('mx-modal-date-picker under content-visibility: hidden (DP-74)', () => {
  /** Hides what `parent` holds for `time`, and runs `meanwhile` half-way. */
  const hide = async (
    { style }: HTMLElement,
    time: number,
    meanwhile: () => void = () => {},
  ) => {
    style.contentVisibility = 'hidden';
    await wait(time / 2);
    meanwhile();
    await wait(time / 2);
    style.contentVisibility = '';
  };

  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each([300, 1500])(
      'should end at the month that the button named after %dms',
      async (time) => {
        const { picker, parent } = await openAtRest(dir);
        await startNext(picker);
        await hide(parent, time);
        // The months can still stand between two places for 200ms.
        await wait(400);
        await expectRest(picker, [SEPTEMBER]);
      },
    );

    it('should end at a month beside the scroll after a wheel', async () => {
      const { picker, parent } = await openAtRest(dir);
      await turnAcross(picker, dir, 0.4);
      await hide(parent, 400);
      await wait(400);
      await expectRest(picker, [AUGUST, SEPTEMBER]);
    });

    it('should show the date that the page wrote meanwhile', async () => {
      const { picker, parent } = await openAtRest(dir);
      await hide(parent, 800, () => {
        picker.host.value = '2027-03-05';
      });
      await wait(400);
      await expectRest(picker, ['March 2027']);
    });
  });
});

describe('mx-modal-date-picker whose direction changes and changes back in one task (DP-75)', () => {
  /** Turns `element` and turns it back, and returns the scroll position between. */
  const turnTwice = (
    picker: Picker,
    element: HTMLElement,
    dir: string,
    other: string,
  ) => {
    element.dir = other;
    // The read makes the browser lay the months out in the other direction.
    const position = part(picker, '.months').scrollLeft;
    element.dir = dir;

    return position;
  };

  describe.each(DIRECTIONS)('%s', (dir, other) => {
    it.each<readonly [string, (resting: RestingPicker) => HTMLElement]>([
      ['the host', ({ picker }) => picker.host],
      ['an element around it', ({ parent }) => parent],
    ])(
      'should keep its month in each frame, twice, by %s',
      async (_where, getElement) => {
        const resting = await openAtRest(dir);
        const { picker } = resting;
        const element = getElement(resting);

        for (const _time of [1, 2]) {
          turnTwice(picker, element, dir, other);
          // oxlint-disable-next-line no-await-in-loop -- one turn after another
          const seen = await watchMonths(picker);

          expect([...seen]).toEqual([AUGUST]);
          // oxlint-disable-next-line no-await-in-loop -- the same
          await expectRest(picker, [AUGUST]);
        }

        await expectNext(picker);
      },
    );

    it('should keep the month that a wheel has come to rest at', async () => {
      const { picker, parent } = await openAtRest(dir);
      await turnAcross(picker, dir, 0.8);
      await expectRest(picker, [SEPTEMBER]);
      await wait(500);
      turnTwice(picker, parent, dir, other);

      expect([...(await watchMonths(picker))]).toEqual([SEPTEMBER]);
      await expectRest(picker, [SEPTEMBER]);
    });
  });
});

describe('mx-modal-date-picker on a busy page (DP-76)', () => {
  it.each(DIRECTIONS)(
    'should go to the next month by a wheel at rest, %s',
    async (dir) => {
      const { picker } = await openAtRest(dir);
      part(picker, '.months').addEventListener(
        'wheel',
        () => {
          block(150);
        },
        { once: true, passive: true },
      );
      await turnAcross(picker, dir, 0.8);
      await expectRest(picker, [SEPTEMBER]);
    },
  );
});
