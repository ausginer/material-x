/**
 * `repo:RD-218` properties 10 and 11: the months, the keys and the roles of
 * `mx-modal-date-picker`'s calendar, and its years, DP-14 to DP-17 and DP-57's
 * presses of `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  centreOf,
  clickCentre,
  nextFrame,
  setReducedMotion,
} from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  dayOf,
  deepActiveElement,
  LOW,
  monthName,
  nativeButton,
  openPicker,
  part,
  PHONE,
  scrolled,
  selectedDays,
  shownDays,
  shownMonth,
  type Picker,
} from './modal-date-picker.fixtures.ts';

const VALUE = { value: '2025-08-17' };
const DIRECTIONS = ['ltr', 'rtl'] as const;

/** The full date of the day that has focus. */
const focusedDay = () => deepActiveElement()?.ariaLabel;
const fullDate = (date: string) =>
  Temporal.PlainDate.from(date).toLocaleString('en-US', { dateStyle: 'full' });
/** The days that Tab can reach, in every month that an element draws. */
const tabStops = ({ host }: Picker) =>
  [...host.shadowRoot!.querySelectorAll<HTMLElement>('.month')]
    .filter((month) => !month.inert && !month.hidden)
    .flatMap((month) => [
      ...month.querySelectorAll<HTMLElement>('.day[tabindex="0"]'),
    ])
    .map((day) => day.ariaLabel);

type MonthTurn = Readonly<{
  picker: Picker;
  /** Whether the browser moved the months back to August. */
  isUndone: boolean;
}>;

/** Turns the wheel by one month over a new picker at rest in August. */
async function turnByMonth(): Promise<MonthTurn> {
  const picker = await openPicker({ attributes: VALUE });
  const scroller = part(picker, '.months');
  // The picker moves its months by this call alone.
  const scrollTo = vi.spyOn(scroller, 'scrollTo');
  let hasTurned = false;
  scroller.addEventListener('scroll', () => {
    hasTurned ||= monthName(picker) === 'September 2025';
  });
  await userEvent.wheel(scroller, { delta: { x: scroller.clientWidth } });
  await expect.poll(() => hasTurned).toBe(true);
  await scrolled(picker);

  return {
    picker,
    isUndone:
      monthName(picker) === 'August 2025' && scrollTo.mock.calls.length === 0,
  };
}

function findAll(tree: AccessibilityNode, role: string): AccessibilityNode[] {
  return [
    ...(tree.role === role ? [tree] : []),
    ...tree.children.flatMap((child) => findAll(child, role)),
  ];
}

describe('mx-modal-date-picker months', () => {
  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each([
      ['.next', 'January 2026'],
      ['.previous', 'March 2025'],
    ])(
      'should end five months on after five quick presses of %s (DP-14)',
      async (button, name) => {
        const picker = await openPicker({ attributes: { ...VALUE, dir } });
        const native = nativeButton(picker, button);

        for (let index = 0; index < 5; index += 1) {
          native.click();
        }

        const atOnce = monthName(picker);
        await scrolled(picker);

        expect([
          atOnce,
          monthName(picker),
          shownMonth(picker).ariaLabel,
        ]).toEqual([name, name, name]);
      },
    );
  });

  it('should name the previous and next buttons by the months that they go to', async () => {
    const picker = await openPicker({ attributes: VALUE });

    expect([
      nativeButton(picker, '.previous').ariaLabel,
      nativeButton(picker, '.next').ariaLabel,
    ]).toEqual(['July 2025', 'September 2025']);
  });

  describe.each(DIRECTIONS)('%s', (dir) => {
    it.each([
      ['above', PHONE],
      ['beside', LOW],
    ])(
      'should take the presses of the previous and the next button in the 48px of each, with the header %s (DP-57)',
      async (_place, window) => {
        const picker = await openPicker({
          attributes: { ...VALUE, dir },
          window,
        });
        const names: string[] = [];

        for (const button of ['.previous', '.next']) {
          const [x, y] = centreOf(nativeButton(picker, button));

          // 3px inside each end of the target.
          for (const offset of [-21, 21]) {
            // oxlint-disable-next-line no-await-in-loop -- one press after another
            await commands.pointerPress(x + offset, y);
            // oxlint-disable-next-line no-await-in-loop -- the same
            await commands.pointerRelease();
            names.push(monthName(picker));
          }
        }

        expect(names).toEqual([
          'July 2025',
          'June 2025',
          'July 2025',
          'August 2025',
        ]);
      },
    );
  });

  it('should move the focus to the month’s name when a button reaches the last month', async () => {
    const picker = await openPicker({
      attributes: { ...VALUE, max: '2025-09-30' },
    });
    nativeButton(picker, '.next').focus();
    await userEvent.keyboard('{Enter}');

    expect([
      nativeButton(picker, '.next').disabled,
      deepActiveElement(),
    ]).toEqual([true, part(picker, '.year-button')]);
  });

  it(
    'should change the month at once under reduced motion',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      const picker = await openPicker({ attributes: VALUE });
      nativeButton(picker, '.next').click();
      // Read in the task of the press, before a smooth scroll moves anything.
      // Firefox places the month at a fraction of a pixel.
      const distance = Math.abs(
        shownMonth(picker).getBoundingClientRect().left -
          part(picker, '.months').getBoundingClientRect().left,
      );
      const name = shownMonth(picker).ariaLabel;
      await setReducedMotion(false);

      expect(name).toBe('September 2025');
      expect(distance).toBeLessThan(1);
    },
  );

  it('should give the shown month its name and the tab stop after a scroll by the wheel (DP-15)', async () => {
    let { picker, isUndone } = await turnByMonth();

    // On a busy machine, the browser can undo a turn of the wheel, which is a
    // known limit.
    for (let attempt = 0; attempt < 9 && isUndone; attempt += 1) {
      picker.host.remove();
      // oxlint-disable-next-line no-await-in-loop -- one dialog after another
      ({ picker, isUndone } = await turnByMonth());
    }

    expect([
      shownMonth(picker).ariaLabel,
      tabStops(picker),
      focusedDay(),
    ]).toEqual([
      'September 2025',
      [fullDate('2025-09-17')],
      fullDate('2025-09-17'),
    ]);
  });

  it('should bring the shown month’s days in reach of a press after a scroll', async () => {
    const picker = await openPicker({ attributes: VALUE });
    nativeButton(picker, '.next').click();
    await scrolled(picker);
    await clickCentre(dayOf(picker, 5));

    expect(selectedDays(picker)).toEqual([fullDate('2025-09-05')]);
  });

  it.runIf(server.browser === 'chromium')(
    'should expose the shown month alone (DP-15)',
    async () => {
      const picker = await openPicker({ attributes: VALUE });
      nativeButton(picker, '.next').click();
      await scrolled(picker);
      const grids = findAll(
        await commands.readAccessibilityTree('html'),
        'grid',
      );

      expect(grids.map(({ name }) => name)).toEqual(['September 2025']);
    },
  );
});

type KeyRow = readonly [keys: string, ltr: string, rtl: string];

const same = (keys: string, date: string): KeyRow => [keys, date, date];

describe('mx-modal-date-picker keys (DP-16)', () => {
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
      'should move the focus and the one tab stop by %s',
      async (keys, ltr, rtl) => {
        const picker = await openPicker({
          attributes: { value: '2025-01-31', dir },
        });
        await userEvent.keyboard(keys);
        const date = fullDate(dir === 'ltr' ? ltr : rtl);

        expect(focusedDay()).toBe(date);
        await scrolled(picker);
        expect([focusedDay(), tabStops(picker)]).toEqual([date, [date]]);
      },
    );
  });

  it('should keep up with quick keys across months', async () => {
    const picker = await openPicker({ attributes: { value: '2025-01-31' } });
    await userEvent.keyboard('{PageDown}{PageDown}{PageDown}{ArrowDown}');
    await scrolled(picker);

    expect([focusedDay(), monthName(picker)]).toEqual([
      fullDate('2025-05-05'),
      'May 2025',
    ]);
  });

  it('should stop at the first and the last day', async () => {
    const picker = await openPicker({
      attributes: { ...VALUE, min: '2025-08-15', max: '2025-08-19' },
    });
    await userEvent.keyboard('{PageDown}');
    const last = focusedDay();
    await userEvent.keyboard('{ArrowUp}');

    expect([last, focusedDay(), picker.host.open]).toEqual([
      fullDate('2025-08-19'),
      fullDate('2025-08-15'),
      true,
    ]);
  });

  it.each(['{Enter}', ' '])(
    'should select by "%s", and confirm the selected day by Enter alone',
    async (key) => {
      const picker = await openPicker({ attributes: VALUE });
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard(key);
      const selected = [selectedDays(picker), focusedDay()];
      await userEvent.keyboard(' ');
      const { open } = picker.host;
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => picker.events).toEqual(['change', 'close']);
      const date = fullDate('2025-08-18');

      expect([selected, open, String(picker.host.value)]).toEqual([
        [[date], date],
        true,
        '2025-08-18',
      ]);
    },
  );

  it('should open the years by Shift+Y', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await userEvent.keyboard('{Shift>}y{/Shift}');

    expect([
      deepActiveElement()?.textContent,
      deepActiveElement()?.role,
      part(picker, '.year-button').ariaExpanded,
    ]).toEqual(['2025', 'option', 'true']);
  });
});

describe('mx-modal-date-picker roles (DP-17)', () => {
  it('should name the grid, its weekdays and its days', async () => {
    const picker = await openPicker({ attributes: VALUE });
    const month = shownMonth(picker);

    expect([
      month.role,
      month.ariaLabel,
      [...month.children].map(({ role }) => role),
      [...month.querySelectorAll('[role=columnheader]')].map(
        ({ ariaLabel, textContent }) => [ariaLabel, textContent],
      ),
      shownDays(picker).every(({ role }) => role === 'gridcell'),
      dayOf(picker, 1).ariaLabel,
    ]).toEqual([
      'grid',
      'August 2025',
      Array.from({ length: 7 }, () => 'row'),
      [
        ['Sunday', 'S'],
        ['Monday', 'M'],
        ['Tuesday', 'T'],
        ['Wednesday', 'W'],
        ['Thursday', 'T'],
        ['Friday', 'F'],
        ['Saturday', 'S'],
      ],
      true,
      fullDate('2025-08-01'),
    ]);
  });

  it('should mark the selected day and today', async () => {
    const picker = await openPicker({ attributes: VALUE });

    expect([
      dayOf(picker, 17).ariaSelected,
      dayOf(picker, 18).ariaSelected,
      dayOf(picker, 20).ariaCurrent,
      dayOf(picker, 17).ariaCurrent,
    ]).toEqual(['true', 'false', 'date', null]);
  });

  it.runIf(server.browser === 'chromium')(
    'should expose a dialog that the label names',
    async () => {
      await openPicker({ attributes: VALUE });
      const [dialog] = findAll(
        await commands.readAccessibilityTree('html'),
        'dialog',
      );

      expect(dialog!.name).toBe('Select date');
    },
  );
});

describe('mx-modal-date-picker years', () => {
  /** An open dialog that shows its years. */
  async function openYears(
    attributes: Readonly<Record<string, string>> = {},
  ): Promise<Picker> {
    const picker = await openPicker({
      attributes: { ...VALUE, ...attributes },
    });
    await clickCentre(part(picker, '.year-button'));

    return picker;
  }

  const focusedYear = () => deepActiveElement()?.textContent;

  it('should list the years with the shown one marked and in focus', async () => {
    const picker = await openYears();
    const marked = [
      ...picker.host.shadowRoot!.querySelectorAll('.year[aria-selected=true]'),
    ];
    const list = part(picker, '.years');

    expect([
      list.role,
      list.ariaLabel,
      marked.map(({ textContent }) => textContent),
      deepActiveElement(),
      marked[0]!.ariaPosInSet,
      marked[0]!.ariaSetSize,
      nativeButton(picker, '.next').checkVisibility(),
    ]).toEqual(['listbox', 'year', ['2025'], marked[0], '126', '201', false]);
  });

  it.each<KeyRow>([
    ['{ArrowRight}', '2026', '2024'],
    ['{ArrowLeft}', '2024', '2026'],
    same('{ArrowDown}', '2028'),
    same('{ArrowUp}', '2022'),
    same('{Home}', '1900'),
    same('{End}', '2100'),
  ])(
    'should move the focus by %s, in both directions',
    async (key, ltr, rtl) => {
      const years: unknown[] = [];

      for (const dir of DIRECTIONS) {
        // oxlint-disable-next-line no-await-in-loop -- one dialog after another
        const picker = await openYears({ dir });
        // oxlint-disable-next-line no-await-in-loop -- the same
        await userEvent.keyboard(key);
        years.push(focusedYear());
        picker.host.remove();
      }

      expect(years).toEqual([ltr, rtl]);
    },
  );

  it('should keep a focused year in view', async () => {
    const picker = await openYears();
    await userEvent.keyboard('{PageDown}{PageDown}');
    await nextFrame();
    const list = part(picker, '.years').getBoundingClientRect();
    const year = deepActiveElement()!.getBoundingClientRect();

    expect(year.top >= list.top && year.bottom <= list.bottom).toBe(true);
  });

  it.each<readonly [string, () => Promise<void>]>([
    ['a press', async () => await clickCentre(deepActiveElement()!)],
    ['Enter', async () => await userEvent.keyboard('{Enter}')],
  ])(
    'should return to the calendar in the chosen year by %s, with focus on the same day',
    async (_way, choose) => {
      const picker = await openYears({ value: '2024-02-29' });
      await userEvent.keyboard('{ArrowRight}');
      await choose();

      expect([
        monthName(picker),
        focusedDay(),
        part(picker, '.year-button').ariaExpanded,
        selectedDays(picker),
      ]).toEqual(['February 2025', fullDate('2025-02-28'), 'false', []]);
    },
  );
});
