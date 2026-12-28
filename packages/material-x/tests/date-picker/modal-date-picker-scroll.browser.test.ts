/**
 * `repo:RD-218` properties 10 and 17: where a scroll of
 * `mx-modal-date-picker`'s months ends, also when the window changes during it,
 * and the months in a calendar of any width or that the page hid, DP-37, DP-62
 * to DP-67 and DP-69 of `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  createPicker,
  deepActiveElement,
  frames,
  LOW,
  monthName,
  nativeButton,
  offsetOfMonth,
  open,
  openPicker,
  part,
  PHONE,
  type Picker,
} from './modal-date-picker.fixtures.ts';

const VALUE = { value: '2025-08-17' };
const AUGUST = 'August 2025';
const SEPTEMBER = 'September 2025';
/** A month that is far from the shown one, and a day of it. */
const FAR = 'March 2027';
const FAR_DAY = '2027-03-05';
const DIRECTIONS = ['ltr', 'rtl'] as const;
const TURNS = [
  ['on its side', PHONE, LOW],
  ['upright', LOW, PHONE],
] as const;

type Size = readonly [width: number, height: number];

/** Gives the window a new size at once, where `page.viewport()` takes frames. */
function resizeWindow([width, height]: Size): void {
  Object.assign((window.frameElement as HTMLElement).style, {
    width: `${width}px`,
    height: `${height}px`,
  });
}

/** An open picker in a window of `size`, which `resizeWindow()` can change. */
async function openInWindow(dir: string, size: Size): Promise<Picker> {
  // The browser's page has room for each size, so it cuts off no window.
  const picker = await createPicker({
    attributes: { ...VALUE, dir },
    window: [871, 780],
  });
  const { style } = window.frameElement as HTMLElement;
  const { cssText } = style;
  onTestFinished(() => {
    style.cssText = cssText;
  });
  resizeWindow(size);
  await nextFrame();
  await open(picker);

  return picker;
}

/** The names of the months that are in view, from the left. */
function monthsInView(picker: Picker): Array<string | null> {
  const scroller = part(picker, '.months');
  const { left, right } = scroller.getBoundingClientRect();

  return [...scroller.querySelectorAll('.month')]
    .map((month) => ({ month, box: month.getBoundingClientRect() }))
    .filter(({ box }) => box.right > left + 1 && box.left < right - 1)
    .toSorted((a, b) => a.box.left - b.box.left)
    .map(({ month }) => month.ariaLabel);
}

/**
 * The months that come into view until the calendar has stood still for
 * `time`, each once, with `null` for a frame without one.
 */
async function watchMonths(
  picker: Picker,
  time = 400,
): Promise<ReadonlySet<string | null>> {
  const seen = new Set<string | null>();
  const scroller = part(picker, '.months');
  const start = performance.now();
  let position = NaN;
  let since = start;

  while (performance.now() - since < time) {
    // A calendar that runs away never stands still.
    if (performance.now() - start > 8000) {
      throw new Error(`The months still scroll, at ${monthName(picker)}`);
    }

    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();
    const months = monthsInView(picker);

    for (const month of months.length > 0 ? months : [null]) {
      seen.add(month);
    }

    if (scroller.scrollLeft !== position) {
      position = scroller.scrollLeft;
      since = performance.now();
    }
  }

  return seen;
}

/**
 * Expects the calendar to come to rest at one of the months `ends`, in its
 * place and named by the header, with no month but `passed` on the way.
 */
async function expectEnd(
  picker: Picker,
  ends: readonly string[],
  passed: readonly string[] = [AUGUST, SEPTEMBER],
): Promise<void> {
  const seen = await watchMonths(picker);
  const name = monthName(picker);

  expect(ends).toContain(name);
  expect([
    monthsInView(picker),
    Math.abs(offsetOfMonth(picker)) < 0.1,
    [...seen].filter((month) => !passed.includes(month!)),
  ]).toEqual([[name], true, []]);
}

/**
 * Expects the calendar to come to rest at one of the months `ends`, in view
 * alone, less than 1px from its place and named by the header, whatever passed
 * on the way.
 */
async function expectRest(
  picker: Picker,
  ends: readonly string[],
): Promise<void> {
  await watchMonths(picker);
  const name = monthName(picker);

  expect(ends).toContain(name);
  expect([
    monthsInView(picker),
    Math.abs(offsetOfMonth(picker)) < 1,
    part(picker, '.months').classList.contains('free'),
  ]).toEqual([[name], true, false]);
}

async function wait(time: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, time);
  });
}

/** Hides the picker by the page's style for 300ms, and runs `meanwhile`. */
async function hide(
  { host }: Picker,
  meanwhile: () => void = () => {},
): Promise<void> {
  host.style.display = 'none';
  await wait(300);
  meanwhile();
  host.style.display = '';
}

/** Presses _next_ and returns once its scroll has moved the months. */
async function startNext(picker: Picker): Promise<void> {
  const scroller = part(picker, '.months');
  const start = scroller.scrollLeft;
  nativeButton(picker, '.next').click();

  while (scroller.scrollLeft === start) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();
  }
}

/** Turns the wheel over the months, across by a share of their width. */
async function turnAcross(
  picker: Picker,
  dir: string,
  share: number,
): Promise<void> {
  const scroller = part(picker, '.months');
  await userEvent.wheel(scroller, {
    delta: { x: (dir === 'rtl' ? -1 : 1) * share * scroller.clientWidth },
  });
}

/** A finger on the months, which goes toward the next month. */
async function touchMonths(picker: Picker, dir: string) {
  const box = part(picker, '.months').getBoundingClientRect();
  const sign = dir === 'rtl' ? 1 : -1;
  const start = dir === 'rtl' ? box.left + 15 : box.right - 15;
  let distance = 0;
  await commands.touch('touchStart', [start, box.top + 150]);

  return {
    /** Moves the finger in eight frames to `to` pixels from its start. */
    async move(to: number): Promise<void> {
      const from = distance;
      distance = to;

      for (let step = 1; step <= 8; step += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one move after another
        await commands.touch('touchMove', [
          start + sign * (from + ((to - from) * step) / 8),
          box.top + 150,
        ]);
        // oxlint-disable-next-line no-await-in-loop -- the same
        await nextFrame();
      }
    },
    async leave(): Promise<void> {
      await commands.touch('touchEnd');
    },
  };
}

/** A swipe of two moves by a third of a month, which the browser goes on with. */
async function swipeFast(picker: Picker, dir: string): Promise<void> {
  const box = part(picker, '.months').getBoundingClientRect();
  const [start, step] =
    dir === 'rtl' ? [box.left + 15, 63] : [box.right - 15, -63];
  await commands.touch('touchStart', [start, box.top + 150]);

  for (const count of [1, 2]) {
    // oxlint-disable-next-line no-await-in-loop -- one move after another
    await commands.touch('touchMove', [start + count * step, box.top + 150]);
    // oxlint-disable-next-line no-await-in-loop -- the same
    await nextFrame();
  }

  await commands.touch('touchEnd');
}

afterEach(async () => {
  // It fails while no finger is down.
  await commands.touch('touchCancel').catch(() => {});
});

describe('mx-modal-date-picker calendar whose width has a fraction (DP-62)', () => {
  describe.each(['341.5px', '319.9167px'])('%s', (width) => {
    describe.each(DIRECTIONS)('%s', (dir) => {
      it.each([
        ['2025-08-17', AUGUST, SEPTEMBER],
        ['2099-11-17', 'November 2099', 'December 2099'],
      ])(
        'should stay at the month of %s, and go to the next one',
        async (value, month, next) => {
          const sheet = document.createElement('style');
          sheet.textContent = `mx-modal-date-picker::part(impl) { inline-size: ${width}; }`;
          document.head.append(sheet);
          onTestFinished(() => {
            sheet.remove();
          });
          const picker = await openPicker({ attributes: { value, dir } });

          expect(monthName(picker)).toBe(month);
          await expectEnd(picker, [month], [month]);
          nativeButton(picker, '.next').click();
          await expectEnd(picker, [next], [month, next]);
        },
      );
    });
  });
});

describe('mx-modal-date-picker window that changes during a scroll', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    describe.each(TURNS)('%s', (_turn, before, after) => {
      it.each<readonly [string, readonly Size[]]>([
        ['one step', [after]],
        ['two steps', [[871, 780], after]],
      ])(
        'should end at the month that the button named after a turn in %s (DP-37)',
        async (_steps, sizes) => {
          let picker = await openInWindow(dir, before);
          await startNext(picker);

          // On a slow machine, the first frame of the scroll can be its last.
          for (
            let attempt = 0;
            attempt < 4 && Math.abs(offsetOfMonth(picker)) <= 1;
            attempt += 1
          ) {
            picker.host.remove();
            // oxlint-disable-next-line no-await-in-loop -- one dialog after another
            picker = await openInWindow(dir, before);
            // oxlint-disable-next-line no-await-in-loop -- the same
            await startNext(picker);
          }

          const offset = Math.abs(offsetOfMonth(picker));

          for (const size of sizes) {
            resizeWindow(size);
            // oxlint-disable-next-line no-await-in-loop -- one size after another
            await nextFrame();
          }

          // The scroll was running at the turn.
          expect(offset).toBeGreaterThan(1);
          await expectEnd(picker, [SEPTEMBER]);
          expect(picker.events).toEqual([]);
        },
      );

      it.each([1, 5])(
        'should end at a month beside the scroll after a turn %d frames after a wheel (DP-63)',
        async (count) => {
          const picker = await openInWindow(dir, before);
          await turnAcross(picker, dir, 0.8);
          await frames(count);
          resizeWindow(after);
          await expectEnd(picker, [AUGUST, SEPTEMBER]);
        },
      );

      // Playwright sends a finger's events through the protocol of Chromium
      // alone.
      it.runIf(server.browser === 'chromium').each([1, 5])(
        'should end at a month beside the scroll after a turn %d frames after a finger has left (DP-63)',
        async (count) => {
          const picker = await openInWindow(dir, before);
          const finger = await touchMonths(picker, dir);
          await finger.move(216);
          await finger.leave();
          await frames(count);
          resizeWindow(after);
          await expectEnd(picker, [AUGUST, SEPTEMBER]);
        },
      );
    });

    it.runIf(server.browser === 'chromium').each<readonly [string, Size]>([
      ['gets lower', [871, 331]],
      ['turns upright', PHONE],
    ])(
      'should go on with the swipe when the window %s (DP-37)',
      async (_change, size) => {
        const picker = await openInWindow(dir, LOW);
        const finger = await touchMonths(picker, dir);
        await finger.move(140);

        expect(Math.abs(offsetOfMonth(picker))).toBeGreaterThan(100);
        expect(monthName(picker)).toBe(AUGUST);

        resizeWindow(size);
        await frames(6);
        await finger.move(260);
        // A finger that rests before it leaves throws nothing.
        await frames(6);
        await finger.leave();
        await expectEnd(picker, [SEPTEMBER]);
      },
    );
  });
});

describe('mx-modal-date-picker scroll that something stops on its way (DP-64)', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it('should leave the button’s scroll for a wheel that turns the months back', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      await startNext(picker);
      await turnAcross(picker, dir, -0.9);
      await expectEnd(
        picker,
        ['July 2025', AUGUST],
        ['July 2025', AUGUST, SEPTEMBER],
      );
    });

    it.each([0, 100])(
      'should end at the month that the button named with a wheel turned downward %dms after the press',
      async (delay) => {
        const picker = await openPicker({ attributes: { ...VALUE, dir } });
        nativeButton(picker, '.next').click();

        if (delay > 0) {
          await wait(delay);
        }

        await userEvent.wheel(part(picker, '.months'), { delta: { y: 60 } });
        await expectEnd(picker, [SEPTEMBER]);
      },
    );

    it.runIf(server.browser === 'chromium')(
      'should leave the months where a finger holds them, until it leaves',
      async () => {
        const picker = await openPicker({ attributes: { ...VALUE, dir } });
        const scroller = part(picker, '.months');
        await startNext(picker);
        const finger = await touchMonths(picker, dir);
        await finger.move(-100);
        await frames(2);
        const held = scroller.scrollLeft;
        await wait(500);

        // The finger holds them between two months.
        expect(Math.abs(offsetOfMonth(picker))).toBeGreaterThan(5);
        expect(scroller.scrollLeft).toBe(held);

        await finger.leave();
        await expectEnd(picker, [AUGUST, SEPTEMBER]);
      },
    );

    it.runIf(server.browser === 'chromium')(
      'should end at one of the two months after a finger has rested on them',
      async () => {
        const picker = await openPicker({ attributes: { ...VALUE, dir } });
        await startNext(picker);
        const finger = await touchMonths(picker, dir);
        await wait(300);
        await finger.leave();
        await expectEnd(picker, [AUGUST, SEPTEMBER]);
      },
    );
  });

  // WebKit scrolls nothing across by a wheel with Shift.
  it.skipIf(server.browser === 'webkit')(
    'should leave the button’s scroll for a wheel with Shift that turns the months back',
    async () => {
      const picker = await openPicker({ attributes: VALUE });
      await startNext(picker);
      await userEvent.keyboard('{Shift>}');
      await userEvent.wheel(part(picker, '.months'), { delta: { y: -330 } });
      await userEvent.keyboard('{/Shift}');
      await expectEnd(
        picker,
        ['July 2025', AUGUST],
        ['July 2025', AUGUST, SEPTEMBER],
      );
    },
  );
});

describe('mx-modal-date-picker scroll of the user’s own (DP-65)', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each([3 / 360, 0.4, 0.7, -3 / 360, -0.4, -0.7])(
      'should end at a month after a wheel of %f of a month without the browser’s snapping',
      async (share) => {
        const picker = await openPicker({ attributes: { ...VALUE, dir } });
        part(picker, '.months').style.scrollSnapType = 'none';
        await turnAcross(picker, dir, share);
        await expectRest(picker, [share > 0 ? SEPTEMBER : 'July 2025', AUGUST]);
      },
    );

    // The browser leaves the months between two places in some tries alone.
    it.each([
      [2, 1],
      [2, 2],
      [2, 3],
      [2, 4],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
    ])(
      'should end at a month after a wheel across and one downward %d frames later, try %d',
      async (count) => {
        const picker = await openPicker({ attributes: { ...VALUE, dir } });
        await turnAcross(picker, dir, 0.4);
        await frames(count);
        await userEvent.wheel(part(picker, '.months'), { delta: { y: 60 } });
        await expectRest(picker, [AUGUST, SEPTEMBER]);
      },
    );
  });
});

describe('mx-modal-date-picker date that is shown while a scroll still ends (DP-66)', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it('should stay at the date that the page wrote when the months are moved once more', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      picker.host.value = FAR_DAY;
      await nextFrame();
      part(picker, '.months').scrollBy({
        left: dir === 'rtl' ? 360 : -360,
        behavior: 'instant',
      });
      await expectRest(picker, [FAR]);
    });

    it('should stay at the day of a key, with its focus, when the months are moved back', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      const scroller = part(picker, '.months');
      const { scrollLeft } = scroller;
      await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
      scroller.scrollTo({ left: scrollLeft, behavior: 'instant' });
      await expectRest(picker, ['August 2026']);

      expect(deepActiveElement()?.ariaLabel).toBe('Monday, August 17, 2026');
    });

    it('should leave the focus where the user moved it meanwhile', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      const scroller = part(picker, '.months');
      const { scrollLeft } = scroller;
      await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
      scroller.scrollTo({ left: scrollLeft, behavior: 'instant' });
      await frames(2);
      part(picker, '.year-button').focus();
      await expectRest(picker, ['August 2026']);

      expect(deepActiveElement()).toBe(part(picker, '.year-button'));
    });

    // Chromium alone goes on with the user's scroll after the jump.
    describe.runIf(server.browser === 'chromium').each([1, 5])(
      '%d frames after',
      (count) => {
        it('should show the date that the page wrote after a wheel', async () => {
          const picker = await openPicker({ attributes: { ...VALUE, dir } });
          await turnAcross(picker, dir, 0.4);
          await frames(count);
          picker.host.value = FAR_DAY;
          await expectRest(picker, [FAR]);
        });

        it('should show the date that the page wrote after a fast swipe', async () => {
          const picker = await openPicker({ attributes: { ...VALUE, dir } });
          await swipeFast(picker, dir);
          await frames(count);
          picker.host.value = FAR_DAY;
          await expectRest(picker, [FAR]);
        });
      },
    );
  });
});

describe('mx-modal-date-picker months that are scrolled at rest (DP-69)', () => {
  it.each(DIRECTIONS)(
    'should stay at the month that a scroll without a wheel or a finger shows, %s',
    async (dir) => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      await wait(500);
      part(picker, '.months').scrollBy({
        left: dir === 'rtl' ? -360 : 360,
        behavior: 'smooth',
      });
      await wait(1000);
      await expectRest(picker, [SEPTEMBER]);
    },
  );
});

describe('mx-modal-date-picker that the page hides (DP-67)', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it('should show its month in its place again', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      await hide(picker);
      await frames(2);

      expect(Math.abs(offsetOfMonth(picker))).toBeLessThan(1);
      await expectRest(picker, [AUGUST]);
    });

    it('should show the month that the button named, with no rest of its scroll', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      await startNext(picker);
      await hide(picker);
      await frames(2);

      expect(Math.abs(offsetOfMonth(picker))).toBeLessThan(1);
      await expectRest(picker, [SEPTEMBER]);
    });

    it('should show a month in its place after a wheel that the hiding stopped', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      await turnAcross(picker, dir, 0.4);
      await hide(picker);
      await expectRest(picker, [AUGUST, SEPTEMBER]);
    });

    it('should show the date that the page wrote meanwhile', async () => {
      const picker = await openPicker({ attributes: { ...VALUE, dir } });
      await hide(picker, () => {
        picker.host.value = FAR_DAY;
      });
      await expectRest(picker, [FAR]);
    });
  });
});
