/**
 * `repo:RD-218` property 19: the ripple of a press on a day, on a year and on
 * the button for the years of `mx-modal-date-picker`, DP-68 of
 * `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  dayOf,
  openPicker,
  part,
  type Picker,
} from './modal-date-picker.fixtures.ts';

/** 5 August can be chosen, and 4 August can't. */
const ATTRIBUTES = { value: '2025-08-13', min: '2025-08-05' };

type Point = readonly [x: number, y: number];

const wait = async (time: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, time);
  });
};

/** The animations of the wave that `selector` draws. */
function waveOf(picker: Picker, selector: string): Animation[] {
  return part(picker, selector)
    .getAnimations({ subtree: true })
    .filter((animation) => !(animation instanceof CSSTransition));
}

/** The animations of every wave of the picker's own ripples. */
function waves(picker: Picker): Animation[] {
  return ['.months .ripple', '.years .ripple', '.year-button .ripple'].flatMap(
    (selector) => waveOf(picker, selector),
  );
}

/** Where the wave of `selector` starts, in the window. */
function startOf(picker: Picker, selector: string): Point {
  const { left, top } = part(picker, selector).getBoundingClientRect();
  const frames = waveOf(picker, selector).map(
    ({ effect }) => (effect as KeyframeEffect).getKeyframes()[0]!,
  );
  const radius =
    parseFloat(String(frames.find(({ width }) => width)!['width'])) / 2;
  const [x, y] = String(frames.find(({ translate }) => translate)!['translate'])
    .split(' ')
    .map(parseFloat);

  return [left + x! + radius, top + y! + radius];
}

/** The box of an element: its middle and its size. */
function boxOf(element: Element): readonly number[] {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2, width, height].map(
    (value) => Math.round(value * 10) / 10,
  );
}

/** A whole point of `element`, 8px and 5px from its middle. */
function pointOf(element: Element): Point {
  const [x, y] = boxOf(element);
  return [Math.round(x! + 8), Math.round(y! + 5)];
}

/**
 * Whether a wave grows in any frame until `act` has ended. A press that ends
 * before its wave starts a fade alone, which draws nothing.
 */
async function sawWave(
  picker: Picker,
  act: () => Promise<void>,
): Promise<boolean> {
  const end = new AbortController();
  let hasSeen = false;
  const watch = async () => {
    while (!end.signal.aborted) {
      hasSeen ||= waves(picker).some(({ effect }) =>
        (effect as KeyframeEffect).getKeyframes().some(({ scale }) => scale),
      );
      // oxlint-disable-next-line no-await-in-loop -- one frame after another
      await nextFrame();
    }
  };
  const watching = watch();
  await act();
  end.abort();
  await watching;

  return hasSeen;
}

/** How long a touch waits before it starts a wave, in milliseconds. */
const TOUCH_WAIT = 150;

type Swipe = Readonly<{
  /** The time from the `pointerdown` to the `pointercancel`, in milliseconds. */
  time: number;
  hasWave: boolean;
}>;

/** Swipes the months of a new picker by 200px with a finger, from a day. */
async function swipeFromDay(): Promise<Swipe> {
  const picker = await openPicker({ attributes: ATTRIBUTES });
  const [x, y] = pointOf(dayOf(picker, 15));
  const times: number[] = [];

  // The window hears of both events before the ripple does. The clock is read
  // here, because an event's own time is that of the input, and a busy page
  // hears of it later.
  for (const type of ['pointerdown', 'pointercancel']) {
    window.addEventListener(
      type,
      () => {
        times.push(performance.now());
      },
      { capture: true, once: true },
    );
  }

  const hasWave = await sawWave(picker, async () => {
    // The first move doesn't wait until the page has handled the touch's start,
    // which takes most of the ripple's wait.
    await Promise.all([
      commands.touch('touchStart', [x, y]),
      commands.touch('touchMove', [x - 25, y]),
    ]);

    for (let step = 2; step <= 8; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one move after another
      await commands.touch('touchMove', [x - step * 25, y]);
    }

    await commands.touch('touchEnd');
    await wait(300);
  });
  picker.host.remove();

  return { time: times[1]! - times[0]!, hasWave };
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await commands.touch('touchCancel').catch(() => {});
});

describe('mx-modal-date-picker ripple (DP-68)', () => {
  it.each(['ltr', 'rtl'])(
    'should start a wave at the press inside the circle of the day, and end it after the release, %s',
    async (dir) => {
      const picker = await openPicker({ attributes: { ...ATTRIBUTES, dir } });
      const day = dayOf(picker, 6);
      const point = pointOf(day);
      const [x, y] = boxOf(day);
      await commands.pointerPress(...point);

      const ripple = part(picker, '.months .ripple');
      const { overflow, borderRadius } = getComputedStyle(ripple);
      const [startX, startY] = startOf(picker, '.months .ripple');

      expect(boxOf(ripple)).toEqual([x, y, 40, 40]);
      expect([overflow, borderRadius]).toEqual(['hidden', '50%']);
      expect(startX).toBeCloseTo(point[0], 0);
      expect(startY).toBeCloseTo(point[1], 0);
      expect(waves(picker)).toHaveLength(2);

      await commands.pointerRelease();
      await expect.poll(() => waves(picker)).toEqual([]);
    },
  );

  it('should draw the wave to its end where a press selects the day', async () => {
    const picker = await openPicker({ attributes: ATTRIBUTES });
    const day = dayOf(picker, 6);
    const box = boxOf(day).slice(0, 2);
    await commands.pointerPress(...pointOf(day));
    const started = waves(picker);
    await commands.pointerRelease();

    expect(day.ariaSelected).toBe('true');
    expect(started).toHaveLength(2);
    expect(waves(picker)).toEqual(expect.arrayContaining(started));
    expect(boxOf(part(picker, '.months .ripple')).slice(0, 2)).toEqual(box);
    await expect.poll(() => waves(picker)).toEqual([]);
  });

  it('should start a wave at the press inside the pill of a year', async () => {
    const picker = await openPicker({ attributes: ATTRIBUTES });
    part(picker, '.year-button').click();
    await expect.poll(() => waves(picker)).toEqual([]);
    const year = part(picker, '.year[aria-selected=true]').nextElementSibling!;
    const point = pointOf(year);
    await commands.pointerPress(...point);

    const [startX, startY] = startOf(picker, '.years .ripple');

    expect(boxOf(part(picker, '.years .ripple'))).toEqual(boxOf(year));
    expect(startX).toBeCloseTo(point[0], 0);
    expect(startY).toBeCloseTo(point[1], 0);
    expect(waves(picker)).toHaveLength(2);
  });

  it('should start a wave at the press inside the button for the years', async () => {
    const picker = await openPicker({ attributes: ATTRIBUTES });
    const button = part(picker, '.year-button');
    const point = pointOf(button);
    await commands.pointerPress(...point);

    const [startX, startY] = startOf(picker, '.year-button .ripple');

    expect(boxOf(part(picker, '.year-button .ripple'))).toEqual(boxOf(button));
    expect(startX).toBeCloseTo(point[0], 0);
    expect(startY).toBeCloseTo(point[1], 0);
    expect(waves(picker)).toHaveLength(2);
  });

  it('should draw no wave for a press on a disabled day', async () => {
    const picker = await openPicker({ attributes: ATTRIBUTES });

    await expect(
      sawWave(picker, async () => {
        await commands.pointerPress(...pointOf(dayOf(picker, 4)));
        await wait(200);
        await commands.pointerRelease();
        await wait(100);
      }),
    ).resolves.toBe(false);
  });

  it('should draw no wave for a key or a script’s click on a day', async () => {
    const picker = await openPicker({ attributes: ATTRIBUTES });

    await expect(
      sawWave(picker, async () => {
        await userEvent.keyboard('{ArrowRight}{Enter}');
        dayOf(picker, 7).click();
        await wait(100);
      }),
    ).resolves.toBe(false);
  });

  // Playwright sends a finger's events through the protocol of Chromium alone.
  describe.runIf(server.browser === 'chromium')('with a finger', () => {
    it('should draw no wave for a swipe that starts on a day', async () => {
      let swipe = await swipeFromDay();

      // On a busy machine, the browser can take the swipe for a scroll only
      // after the touch's wait. The finger has then rested on the day for so
      // long that a wave is right.
      for (
        let attempt = 0;
        attempt < 9 && swipe.time >= TOUCH_WAIT;
        attempt += 1
      ) {
        // oxlint-disable-next-line no-await-in-loop -- one dialog after another
        swipe = await swipeFromDay();
      }

      expect(swipe.time).toBeLessThan(TOUCH_WAIT);
      expect(swipe.hasWave).toBe(false);
    });

    it('should keep the wave of a day in its place when a finger comes down on another', async () => {
      const picker = await openPicker({ attributes: ATTRIBUTES });
      const first = dayOf(picker, 6);
      const second = dayOf(picker, 21);
      const box = boxOf(first).slice(0, 2);
      await commands.touch('touchStart', pointOf(first));
      await commands.touch('touchEnd');
      await commands.touch('touchStart', pointOf(second));
      const ripple = part(picker, '.months .ripple');

      expect(waves(picker).length).toBeGreaterThan(0);
      expect(boxOf(ripple).slice(0, 2)).toEqual(box);
      await expect
        .poll(() => boxOf(ripple).slice(0, 2))
        .toEqual(boxOf(second).slice(0, 2));
      await commands.touch('touchEnd');
    });
  });
});
