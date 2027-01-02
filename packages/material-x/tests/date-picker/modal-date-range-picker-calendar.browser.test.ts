/**
 * `repo:RD-218` properties 10, 11, 17 and 19: the months, the keys, the roles,
 * the fade and the ripple of `mx-modal-date-range-picker`, DP-79, DP-80, DP-96
 * and DP-97 of `.plan/date-pickers-2/date-pickers-2-plan.md`, and DP-16, DP-17, DP-48, DP-67
 * and DP-68 of `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { clickCentre, nextFrame } from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  closingAt,
  deepActiveElement,
  finish,
  frames,
  hasBox,
  LOW,
  nativeButton,
  part,
  pressScrim,
  wait,
} from './modal-date-picker.fixtures.ts';
import {
  dayAt,
  drawnDays,
  ends,
  headline,
  isInView,
  monthsInView,
  nameOf,
  openRange,
  pressButton,
  pressDay,
  RANGE,
  stopped,
  tabStops,
  type Range,
} from './modal-date-range-picker.fixtures.ts';

const DIRECTIONS = ['ltr', 'rtl'] as const;
const MONTH = 336;

const scrollerOf = (picker: Range) => part(picker, '.months');
const focusedDay = () => deepActiveElement()?.ariaLabel;

/**
 * Whether the focused day is in view. After a month of four weeks, a low window
 * can show no whole day, and any day is right then.
 */
const hasFocusInView = (picker: Range) =>
  isInView(picker, deepActiveElement()!) ||
  !drawnDays(picker).some((day) => isInView(picker, day, 0));

/** Turns the wheel over the months by `distance` pixels, and waits for it. */
async function turnBy(picker: Range, distance: number): Promise<void> {
  const scroller = scrollerOf(picker);
  const start = scroller.scrollTop;
  await userEvent.wheel(scroller, { delta: { y: distance } });
  await expect
    .poll(() => Math.round(scroller.scrollTop - start))
    .toBe(distance);
}

function findAll(tree: AccessibilityNode, role: string): AccessibilityNode[] {
  return [
    ...(tree.role === role ? [tree] : []),
    ...tree.children.flatMap((child) => findAll(child, role)),
  ];
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe('mx-modal-date-range-picker months (DP-79)', () => {
  it('should stay where a wheel by a part of a month leaves them', async () => {
    const picker = await openRange({ attributes: RANGE });
    const scroller = scrollerOf(picker);
    const start = scroller.scrollTop;
    await turnBy(picker, 130);
    await wait(500);

    expect([scroller.scrollTop - start, focusedDay(), ends(picker)]).toEqual([
      130,
      nameOf(RANGE.start),
      [nameOf(RANGE.start), nameOf(RANGE.end)],
    ]);
  });

  it('should take a press on a day of each month in view', async () => {
    const picker = await openRange();
    await turnBy(picker, 230);
    const months = monthsInView(picker);
    const selected: unknown[] = [];

    // Each day is earlier than the one before, so that it starts again.
    for (const date of ['2025-10-04', '2025-09-15', '2025-08-27']) {
      // oxlint-disable-next-line no-await-in-loop -- one press after another
      await pressDay(picker, date);
      selected.push(headline(picker));
    }

    expect([months, selected]).toEqual([
      ['August 2025', 'September 2025', 'October 2025'],
      ['Oct 4', 'Sep 15', 'Aug 27'],
    ]);
  });

  it.runIf(server.browser === 'chromium')(
    'should expose the days of each month in view',
    async () => {
      const picker = await openRange();
      await turnBy(picker, 130);
      const tree = await commands.readAccessibilityTree('html');
      const grids = findAll(tree, 'grid').map(({ name }) => name);
      const days = findAll(tree, 'gridcell').map(({ name }) => name);

      expect(grids).toEqual(expect.arrayContaining(monthsInView(picker)));
      expect(days).toEqual(
        expect.arrayContaining(['2025-08-15', '2025-09-15'].map(nameOf)),
      );
    },
  );

  it.each([
    ['in an upright window', [412, 780]],
    ['in a low window', LOW],
  ] as const)(
    'should give the tab stop and the focus to a day in view at the scroll event that takes their day away, and at no other, %s',
    async (_name, window) => {
      const picker = await openRange({ attributes: RANGE, window });
      const scroller = scrollerOf(picker);
      let stop = focusedDay();
      let moves = 0;
      /** What is wrong after each event, whose number depends on the engine. */
      const faults: unknown[] = [];

      // The picker's own listener has run before this one.
      scroller.addEventListener('scroll', () => {
        const focused = deepActiveElement()!;
        const isDrawn = drawnDays(picker).some(
          ({ ariaLabel }) => ariaLabel === stop,
        );
        const isRight = isDrawn
          ? focused.ariaLabel === stop
          : hasFocusInView(picker);

        if (!isRight || String(tabStops(picker)) !== focused.ariaLabel) {
          faults.push([scroller.scrollTop, stop, tabStops(picker)]);
        }

        moves += isDrawn ? 0 : 1;
        stop = focusedDay();
      });
      // The next month gets to the top, and an element still draws the day.
      await turnBy(picker, MONTH - (scroller.scrollTop % MONTH) + 20);
      const movesNearby = moves;
      // It ends at a part of a month, above which the same day of the month at
      // the top is.
      await turnBy(picker, 13 * MONTH + 230);

      expect([movesNearby, moves > 0, faults]).toEqual([0, true, []]);
      expect(scroller.scrollTop % MONTH).toBeGreaterThan(200);
    },
  );

  it.each(['2025-08-17', '2025-08-31'])(
    'should give the focus from %s to a day in view wherever the list of a low window stops',
    async (start) => {
      const picker = await openRange({ attributes: { start }, window: LOW });
      const scroller = scrollerOf(picker);
      const faults: unknown[] = [];

      // The view cuts each of a month's seven rows by 1px and by its half. Each
      // place is so far from the one before that no element draws the day with
      // the focus.
      for (let index = 0; index < 14; index += 1) {
        scroller.scrollTop =
          (1000 + ((index * 37) % 1400)) * MONTH +
          Math.floor(index / 2) * 48 +
          (index % 2 ? 24 : 1);
        // oxlint-disable-next-line no-await-in-loop -- one scroll after another
        await frames(2);

        if (!hasFocusInView(picker)) {
          faults.push([scroller.scrollTop, focusedDay()]);
        }
      }

      expect(faults).toEqual([]);
    },
  );

  it('should leave the focus where the user moved it', async () => {
    const picker = await openRange({ attributes: RANGE });
    nativeButton(picker, '.switch').focus();
    await turnBy(picker, 14 * MONTH);

    expect([deepActiveElement(), tabStops(picker).length]).toEqual([
      nativeButton(picker, '.switch'),
      1,
    ]);
  });
});

describe('mx-modal-date-range-picker month titles (DP-96)', () => {
  it('should draw the name of each grid over it, after scrolls by a month and by ten years', async () => {
    const picker = await openRange({ attributes: RANGE });
    const read = () =>
      [
        ...picker.host.shadowRoot!.querySelectorAll('.section:not([hidden])'),
      ].map((section) => [
        section.querySelector('.title')!.textContent,
        section.querySelector('.month')!.ariaLabel,
      ]);
    const places = [read()];

    for (const months of [1, 120]) {
      scrollerOf(picker).scrollTop += months * MONTH;
      // oxlint-disable-next-line no-await-in-loop -- one scroll after another
      await frames(3);
      places.push(read());
    }

    expect(places.flat().filter(([title, name]) => title !== name)).toEqual([]);
    // Each scroll has brought other months.
    expect(new Set(places.map(String)).size).toBe(3);
  });
});

describe('mx-modal-date-range-picker scrollbar (DP-97)', () => {
  /*
   * WebKit alone draws a scrollbar that takes room here, once a sheet styles
   * `::-webkit-scrollbar`, as the row of the tabs' bar says. A page can't reach
   * the list's, so the row adopts the sheet into the shadow root.
   */
  it('should leave the whole width of the list to the months', async () => {
    const picker = await openRange({ attributes: RANGE });
    const { shadowRoot, style } = picker.host;
    const classicScrollbar = new CSSStyleSheet();
    classicScrollbar.replaceSync('.months::-webkit-scrollbar { width: 12px }');
    shadowRoot!.adoptedStyleSheets = [
      ...shadowRoot!.adoptedStyleSheets,
      classicScrollbar,
    ];
    // WebKit applies a scrollbar's new style when it builds the box again.
    const list = scrollerOf(picker);
    style.display = 'none';
    list.getBoundingClientRect();
    style.display = '';
    await nextFrame();

    expect([list.clientWidth, list.getBoundingClientRect().width]).toEqual([
      412, 412,
    ]);
  });
});

describe('mx-modal-date-range-picker months in a high window (DP-80)', () => {
  /** How far the drawn months are from both edges of the list, where they end inside. */
  const gaps = (picker: Range) => {
    const list = scrollerOf(picker).getBoundingClientRect();
    const boxes = [
      ...picker.host.shadowRoot!.querySelectorAll('.section:not([hidden])'),
    ].map((section) => section.getBoundingClientRect());

    return [
      Math.max(0, Math.min(...boxes.map(({ top }) => top)) - list.top),
      Math.max(0, list.bottom - Math.max(...boxes.map(({ bottom }) => bottom))),
    ];
  };

  it.each([2200, 2900])(
    'should fill the calendar at the opening, and after scrolls by ten years and by parts of a month, in a window of 412 by %d',
    async (height) => {
      const picker = await openRange({
        attributes: RANGE,
        window: [412, height],
      });
      const scroller = scrollerOf(picker);
      const read = [gaps(picker)];

      for (const distance of [120 * MONTH, 0.3 * MONTH, 0.3 * MONTH]) {
        scroller.scrollTop += distance;
        // oxlint-disable-next-line no-await-in-loop -- one scroll after another
        await frames(3);
        read.push(gaps(picker));
      }

      scroller.scrollTop = scroller.scrollHeight;
      await frames(3);
      read.push(gaps(picker));

      expect(read).toEqual(Array.from({ length: 5 }, () => [0, 0]));
      expect(monthsInView(picker).at(-1)).toBe('December 2100');
    },
  );

  it('should reach the end of the dialog in a window of 412 by 2200', async () => {
    const picker = await openRange({ window: [412, 2200] });
    const { bottom } = scrollerOf(picker).getBoundingClientRect();

    expect(bottom).toBe(2200);
  });
});

describe('mx-modal-date-range-picker that the page hides (DP-67)', () => {
  /** Hides the picker for 300ms, and runs `meanwhile`. */
  async function hide(
    { host }: Range,
    meanwhile: () => void = () => {},
  ): Promise<void> {
    host.style.display = 'none';
    await wait(300);
    meanwhile();
    host.style.display = '';
    await frames(3);
  }

  it('should show the months that were in view again', async () => {
    const picker = await openRange({ attributes: RANGE });
    const scroller = scrollerOf(picker);
    await turnBy(picker, 20 * MONTH + 130);
    await stopped(picker);
    const before = [scroller.scrollTop, monthsInView(picker)];
    await hide(picker);

    expect([scroller.scrollTop, monthsInView(picker)]).toEqual(before);
  });

  it('should show the date that the page wrote meanwhile', async () => {
    const picker = await openRange({ attributes: RANGE });
    await hide(picker, () => {
      picker.host.end = '2027-03-09';
      picker.host.start = '2027-03-05';
    });

    expect(monthsInView(picker)[0]).toBe('March 2027');
  });
});

type KeyRow = readonly [keys: string, ltr: string, rtl: string];

const same = (keys: string, date: string): KeyRow => [keys, date, date];

describe('mx-modal-date-range-picker keys (DP-16)', () => {
  // 31 January 2025 is a Friday.
  const KEYS: readonly KeyRow[] = [
    ['{ArrowRight}', '2025-02-01', '2025-01-30'],
    ['{ArrowLeft}', '2025-01-30', '2025-02-01'],
    same('{ArrowDown}', '2025-02-07'),
    same('{ArrowUp}', '2025-01-24'),
    same('{Home}', '2025-01-26'),
    same('{End}', '2025-02-01'),
    same('{PageDown}', '2025-02-28'),
    same('{PageUp}', '2024-12-31'),
    same('{Shift>}{PageDown}{/Shift}', '2026-01-31'),
    same('{Shift>}{PageUp}{/Shift}', '2024-01-31'),
  ];

  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each(KEYS)(
      'should move the focus and the one tab stop by %s, into view',
      async (keys, ltr, rtl) => {
        const picker = await openRange({
          attributes: { start: '2025-01-31', layout: 'basic', dir },
        });
        await userEvent.keyboard(keys);
        const date = nameOf(dir === 'ltr' ? ltr : rtl);

        expect(focusedDay()).toBe(date);
        await stopped(picker);
        expect([
          focusedDay(),
          tabStops(picker),
          isInView(picker, deepActiveElement()!),
        ]).toEqual([date, [date], true]);
      },
    );
  });

  it('should keep the focused day in view in a window that is lower than a month', async () => {
    const picker = await openRange({ attributes: RANGE, window: LOW });
    const places = [isInView(picker, deepActiveElement()!)];

    for (const key of ['{ArrowDown}', '{ArrowDown}', '{ArrowDown}', '{End}']) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      await userEvent.keyboard(key);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await stopped(picker);
      places.push(isInView(picker, deepActiveElement()!));
    }

    expect([places, focusedDay()]).toEqual([
      [true, true, true, true, true],
      nameOf('2025-09-13'),
    ]);
  });

  it('should leave the months alone when a key moves to a month that is in view', async () => {
    const picker = await openRange({
      attributes: { start: '2025-09-30' },
      window: [412, 1200],
    });
    const { scrollTop } = scrollerOf(picker);
    await userEvent.keyboard('{ArrowRight}');
    await stopped(picker);

    expect([focusedDay(), scrollerOf(picker).scrollTop]).toEqual([
      nameOf('2025-10-01'),
      scrollTop,
    ]);
  });

  it.each(['{Enter}', ' '])(
    'should select by "%s", and never confirm',
    async (key) => {
      const picker = await openRange({ attributes: { start: '2025-08-06' } });
      await userEvent.keyboard(key);
      const oneDay = [headline(picker), picker.host.open];
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard(key);
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard(key);
      const range = ends(picker);
      await userEvent.keyboard(key);

      expect([oneDay, range, ends(picker), picker.events]).toEqual([
        ['Aug 6', true],
        [nameOf('2025-08-07'), nameOf('2025-08-08')],
        [nameOf('2025-08-08')],
        [],
      ]);
    },
  );

  it('should open the years by Shift+Y, and return to the chosen year', async () => {
    const picker = await openRange({ attributes: RANGE });
    await userEvent.keyboard('{Shift>}y{/Shift}');
    const year = [deepActiveElement()?.textContent, deepActiveElement()?.role];
    await userEvent.keyboard('{ArrowRight}{Enter}');

    expect([year, focusedDay(), monthsInView(picker)[0]]).toEqual([
      ['2025', 'option'],
      nameOf('2026-08-17'),
      'August 2026',
    ]);
  });
});

describe('mx-modal-date-range-picker roles (DP-17)', () => {
  it('should name each grid, its weekdays and its days', async () => {
    const picker = await openRange({ attributes: RANGE });
    const month = part(picker, '.month[aria-label="August 2025"]');

    expect([
      month.role,
      month.previousElementSibling!.textContent,
      [...month.querySelectorAll('[role=columnheader]')].map(
        ({ ariaLabel }) => ariaLabel,
      ),
      drawnDays(picker).every(({ role }) => role === 'gridcell'),
    ]).toEqual([
      'grid',
      'August 2025',
      [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ],
      true,
    ]);
  });

  it('should announce the ends, the days between them and today', async () => {
    const picker = await openRange({ attributes: RANGE });

    expect(
      [
        '2025-08-16',
        '2025-08-17',
        '2025-08-20',
        '2025-08-23',
        '2025-08-24',
      ].map((date) => {
        const { ariaSelected, ariaCurrent } = dayAt(picker, date);
        return [ariaSelected, ariaCurrent];
      }),
    ).toEqual([
      ['false', null],
      ['true', null],
      ['true', 'date'],
      ['true', null],
      ['false', null],
    ]);
  });
});

describe('mx-modal-date-range-picker closing (DP-48)', () => {
  it.each<readonly [string, string, (picker: Range) => Promise<void> | void]>([
    ['close()', 'full-screen', ({ host }) => host.close()],
    ['Escape', 'full-screen', async () => await userEvent.keyboard('{Escape}')],
    [
      'the confirm action',
      'full-screen',
      async (picker) => await pressButton(picker, '.confirm'),
    ],
    ['a press on the scrim', 'basic', pressScrim],
  ])(
    'should fade out on %s, over a page that takes presses, and then have no box',
    async (_way, layout, close) => {
      const picker = await openRange({ attributes: { ...RANGE, layout } });
      picker.host.style.setProperty('--_exit-duration', '2000ms');
      picker.host.style.setProperty('--_scrim-exit-duration', '2000ms');
      const below = document.createElement('button');
      below.style.cssText =
        'position: fixed; inset: 300px auto auto 150px; width: 100px; height: 40px;';
      document.body.append(below);
      let clicks = 0;
      below.addEventListener('click', () => {
        clicks += 1;
      });
      await close(picker);
      await closingAt(picker, 500);
      const drawn = [
        Number(getComputedStyle(picker.dialog).opacity),
        Number(getComputedStyle(picker.layer, '::backdrop').opacity),
      ];
      await expect.poll(() => picker.events.at(-1)).toBe('close');
      const state = [
        picker.host.open,
        hasBox(picker),
        picker.host.shadowRoot!.activeElement,
      ];
      await clickCentre(below);

      expect(drawn.every((opacity) => opacity > 0 && opacity < 1)).toBe(true);
      expect([state, clicks]).toEqual([[false, true, null], 1]);

      await finish(picker);
      await expect.poll(() => hasBox(picker)).toBe(false);
    },
  );
});

describe('mx-modal-date-range-picker ripple (DP-68)', () => {
  /** The animations of the wave over the months. */
  const waves = (picker: Range) =>
    part(picker, '.months .ripple')
      .getAnimations({ subtree: true })
      .filter((animation) => !(animation instanceof CSSTransition));

  it('should draw a wave in the circle of a pressed day after a scroll, and end it after the release', async () => {
    const picker = await openRange({ attributes: RANGE });
    await turnBy(picker, 130);
    const day = dayAt(picker, '2025-09-02').getBoundingClientRect();
    await commands.pointerPress(day.left + 20, day.top + 20);
    const ripple = part(picker, '.months .ripple').getBoundingClientRect();
    const count = waves(picker).length;
    await commands.pointerRelease();

    expect([ripple.width, ripple.height, count]).toEqual([40, 40, 2]);
    expect(ripple.left + 20).toBeCloseTo(day.left + day.width / 2, 0);
    expect(ripple.top + 20).toBeCloseTo(day.top + day.height / 2, 0);
    await expect.poll(() => waves(picker)).toEqual([]);
  });

  it('should draw no wave for a press on a disabled day', async () => {
    const picker = await openRange({
      attributes: { ...RANGE, min: '2025-08-10' },
    });
    const day = dayAt(picker, '2025-08-17').getBoundingClientRect();
    // The day above it in the same column, a week earlier.
    await commands.pointerPress(day.left + 20, day.top - 2 * 48 + 20);
    await nextFrame();

    expect(waves(picker)).toEqual([]);
  });
});
