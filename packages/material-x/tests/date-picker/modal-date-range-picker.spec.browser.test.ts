/**
 * `repo:RD-218`: `mx-modal-date-range-picker`'s visual contract against
 * `md.comp.date-picker.modal`, and its geometry, DP-24, DP-82 and DP-93 to DP-95
 * of `.plan/date-pickers-2/date-pickers-2-plan.md`, and DP-35, DP-36 and DP-60 of
 * `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import {
  clickCentre,
  expectedColor,
  paintedColor,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  deepActiveElement,
  frames,
  nativeButton,
  part,
  PHONE,
} from './modal-date-picker.fixtures.ts';
import {
  dayAt,
  isInView,
  nativeField,
  openRange,
  pressButton,
  RANGE,
  typeRange,
  type Range,
} from './modal-date-range-picker.fixtures.ts';

const PAGE = 'https://m3.material.io/components/date-pickers';
const DESKTOP = [900, 700] as const;
const WIDE = [1280, 720] as const;

/** A size or a place that a figure of the page states. */
const inFigure = (value: number, figure: string) => ({
  value,
  source: `${PAGE}/specs, ${figure}`,
  reviewed: '2027-01-01',
  reason: 'the set of the date picker has no token for it',
});

/** A value of the prototype, where the page's figures have another or none. */
const inPrototype = (value: number, reason: string) => ({
  value,
  source:
    'the prototype that the owner accepted (0de3726af, range.styles.css), whose values .plan/date-pickers-2/date-pickers-2-plan.md takes',
  reviewed: '2027-01-01',
  reason,
});

const RANGE_FIGURE = 'the figure of the date range selector’s measurements';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  // The close button's 48 and a space of 16.
  headerStart: inFigure(64, RANGE_FIGURE),
  // A space of 16, the text's 20 and a space of 12.
  monthTitle: inFigure(48, RANGE_FIGURE),
  titleStart: inFigure(36, `${RANGE_FIGURE}, measured in the drawing`),
  day: inFigure(48, RANGE_FIGURE),
  sides: inFigure(12, RANGE_FIGURE),
  basicSides: inFigure(24, 'the figure of the modal date input’s measurements'),
  fieldGap: inFigure(
    12,
    'the figure of the modal date input’s configurations, measured in the drawing',
  ),
  // The header's token is 4px lower than the figure's header, and so is the bar
  // than the figure's 60.
  bar: {
    value: 56,
    source: `md.comp.date-picker.modal.range-selection.header.container.height, 128, without the 72 under the bar in ${PAGE}/specs, ${RANGE_FIGURE}: the small text’s 20, a space of 8, the headline’s 28 and a space of 16`,
    reviewed: '2027-01-02',
    reason: 'the set of the date picker has no token for the bar alone',
  },
  rowSize: inFigure(52, 'the figure of the year selector’s measurements'),
  weekdays: inPrototype(48, 'the figure draws a row of 44 and a space of 16'),
  calendarWidth: inPrototype(
    412,
    'the figures show no window wider than a phone',
  ),
} as const;

/** Two weeks and a day: a first, a whole and a last week. */
const WEEKS = { start: '2025-08-07', end: '2025-08-19' };

type Values = Readonly<Record<string, string | number>>;

async function resolve(
  tokens: readonly string[],
  contract = 'date-picker.modal.range',
): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens,
  });

  return values;
}

/** The tokens of a text, and what an element draws for them. */
const TYPE = [
  ['font', 'font-family'],
  ['size', 'font-size'],
  ['weight', 'font-weight'],
  ['tracking', 'letter-spacing'],
  ['line-height', 'line-height'],
] as const;

async function expectType(element: Element, prefix: string): Promise<void> {
  const values = await resolve(TYPE.map(([name]) => `${prefix}.${name}`));
  const style = getComputedStyle(element);

  expect(TYPE.map(([, property]) => style.getPropertyValue(property))).toEqual(
    TYPE.map(([name, property]) =>
      resolveComputed(property, String(values[`${prefix}.${name}`])),
    ),
  );
}

const boxOf = (element: Element) => element.getBoundingClientRect();
const centerOf = (element: Element) => {
  const { left, right } = boxOf(element);

  return (left + right) / 2;
};

/** The left and the right edge of what a day draws of the range's indicator. */
function indicatorOf(day: Element): readonly [left: number, right: number] {
  const { left } = boxOf(day);
  const { content, width, left: inset } = getComputedStyle(day, '::before');

  return content === 'none'
    ? [0, 0]
    : [left + pixels(inset), left + pixels(inset) + pixels(width)];
}

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe('mx-modal-date-range-picker layouts (DP-82)', () => {
  it.each([PHONE, WIDE])(
    'should fill a window of %d by %d with no corners and no shadow by default',
    async (width, height) => {
      const { dialog } = await openRange({
        attributes: RANGE,
        window: [width, height],
      });
      const { borderRadius, backgroundColor } = getComputedStyle(dialog);
      const values = await resolve(['container.color'], 'date-picker.modal');
      const box = boxOf(dialog);

      expect([
        [box.left, box.top, box.width, box.height],
        borderRadius,
        srgb(backgroundColor),
      ]).toEqual([
        [0, 0, width, height],
        '0px',
        expectedColor(values['container.color']!),
      ]);
    },
  );

  it.each([PHONE, DESKTOP])(
    'should be a dialog of the tokens’ width and corners with the layout basic, in a window of %d by %d',
    async (width, height) => {
      const values = await resolve(
        ['container.width', 'container.shape'],
        'date-picker.modal',
      );
      const { dialog } = await openRange({
        attributes: { ...RANGE, layout: 'basic' },
        window: [width, height],
      });
      const box = boxOf(dialog);

      expect([
        box.width,
        getComputedStyle(dialog).borderRadius,
        Math.abs(box.left - (width - box.right)) < 1,
      ]).toEqual([
        pixels(values['container.width']!),
        resolveComputed('border-radius', String(values['container.shape'])),
        true,
      ]);
    },
  );

  it.each([
    ['full-screen', [true, true, false], 'above'],
    ['basic', [false, true, true], 'below'],
  ])(
    'should draw the close button, the confirm and the cancel action with the layout %s',
    async (layout, drawn, side) => {
      const picker = await openRange({
        attributes: { layout },
        window: PHONE,
      });
      const confirm = nativeButton(picker, '.confirm');

      expect([
        ['.close', '.confirm', '.cancel'].map((name) =>
          nativeButton(picker, name).checkVisibility(),
        ),
        boxOf(confirm).top < boxOf(part(picker, '.label')).top
          ? 'above'
          : 'below',
      ]).toEqual([drawn, side]);
    },
  );

  it('should change its layout while it is open', async () => {
    const picker = await openRange({ window: PHONE });
    picker.host.layout = 'basic';
    const basic = boxOf(picker.dialog).width;
    picker.host.layout = 'full-screen';

    expect([basic < PHONE[0], boxOf(picker.dialog).width]).toEqual([
      true,
      PHONE[0],
    ]);
  });
});

describe('mx-modal-date-range-picker measurements', () => {
  it.each(['full-screen', 'basic'])(
    'should have a header of the token’s height, over the weekdays and the first month, with the layout %s',
    async (layout) => {
      const values = await resolve(['range-selection.header.container.height']);
      const picker = await openRange({
        attributes: { ...RANGE, layout },
        window: PHONE,
      });
      const { top, left } = boxOf(picker.dialog);
      const names = boxOf(part(picker, '.names'));
      const list = part(picker, '.months');
      const [title] = [...list.querySelectorAll('.title')].filter(
        (element) => boxOf(element).top === boxOf(list).top,
      );
      const day = boxOf(dayAt(picker, RANGE.start));

      expect({
        header: names.top - top,
        weekdays: names.height,
        title: title && boxOf(title).height,
        text: boxOf(part(picker, '.date')).left - left,
        day: day.height,
        // The first column starts after the side of the calendar.
        side: day.left - names.left,
      }).toEqual({
        header: pixels(values['range-selection.header.container.height']!),
        weekdays: LITERALS.weekdays.value,
        title: LITERALS.monthTitle.value,
        text:
          layout === 'basic'
            ? LITERALS.basicSides.value
            : LITERALS.headerStart.value,
        day: LITERALS.day.value,
        side: LITERALS.sides.value,
      });
    },
  );

  it.each([
    ['full-screen', 'ltr'],
    ['full-screen', 'rtl'],
    ['basic', 'ltr'],
    ['basic', 'rtl'],
  ])(
    'should start the title of a month at its place in the figure, with the layout %s, %s (DP-93)',
    async (layout, dir) => {
      const picker = await openRange({ attributes: { ...RANGE, layout, dir } });
      const calendar = boxOf(part(picker, '.calendar'));
      const text = document.createRange();
      text.selectNodeContents(part(picker, '.title'));
      const title = text.getBoundingClientRect();

      expect(
        dir === 'ltr'
          ? title.left - calendar.left
          : calendar.right - title.right,
      ).toBeCloseTo(LITERALS.titleStart.value, 0);
    },
  );

  it('should center the close button and the confirm action in the bar of the full-screen dialog', async () => {
    const picker = await openRange({ window: PHONE });
    const centers = ['.close', '.confirm'].map((name) => {
      const { top, bottom } = boxOf(nativeButton(picker, name));

      return (top + bottom) / 2;
    });

    expect(centers).toEqual([LITERALS.bar.value / 2, LITERALS.bar.value / 2]);
  });

  it('should keep the calendar of a wide window as wide as a phone’s, in the middle', async () => {
    const picker = await openRange({ attributes: RANGE, window: WIDE });
    const calendar = boxOf(part(picker, '.calendar'));

    expect([calendar.width, calendar.left]).toEqual([
      LITERALS.calendarWidth.value,
      (WIDE[0] - LITERALS.calendarWidth.value) / 2,
    ]);
  });

  it.each(['ltr', 'rtl'])(
    'should put each weekday over its column, %s',
    async (dir) => {
      const picker = await openRange({ attributes: { ...RANGE, dir } });
      const columns = [
        ...part(picker, '.names').querySelectorAll('.weekday'),
      ].map(centerOf);
      const week = [
        '2025-08-17',
        '2025-08-18',
        '2025-08-19',
        '2025-08-20',
        '2025-08-21',
        '2025-08-22',
        '2025-08-23',
      ].map((date) => centerOf(dayAt(picker, date)));

      expect(week).toEqual(
        columns.map((column): unknown => expect.closeTo(column, 1)),
      );
    },
  );

  it.each(['full-screen', 'basic'])(
    'should put its two fields side by side, at the same height with an error, with the layout %s',
    async (layout) => {
      const picker = await openRange({
        attributes: { mode: 'input', layout },
        window: PHONE,
      });
      await typeRange(picker, '08/17/2025', '08/16/2025');
      await userEvent.keyboard('{Enter}');
      const dialog = boxOf(picker.dialog);
      const [start, end] = ['.start', '.end'].map((name) =>
        boxOf(part(picker, name)),
      );
      const [first, second] = (['start', 'end'] as const).map((name) =>
        boxOf(nativeField(picker, name)),
      );

      expect({
        start: start!.left - dialog.left,
        gap: end!.left - start!.right,
        end: dialog.right - end!.right,
        tops: first!.top - second!.top,
        heights: first!.height - second!.height,
      }).toEqual({
        start: LITERALS.basicSides.value,
        gap: LITERALS.fieldGap.value,
        end: LITERALS.basicSides.value,
        tops: 0,
        heights: 0,
      });
    },
  );

  it.each([
    [320, 180],
    [568, 320],
  ])(
    'should reach each of its parts in a window of %d by %d',
    async (...window) => {
      const picker = await openRange({
        attributes: { ...RANGE, layout: 'basic' },
        window,
      });
      const { dialog } = picker;
      dialog.scrollTop = dialog.scrollHeight;
      const { bottom } = boxOf(nativeButton(picker, '.confirm'));
      const isReached = bottom <= innerHeight;
      dayAt(picker, RANGE.start).focus();

      expect([isReached, isInView(picker, deepActiveElement()!)]).toEqual([
        true,
        true,
      ]);
    },
  );
});

describe('mx-modal-date-range-picker texts', () => {
  it('should draw the headline and a month’s title in their types and colors', async () => {
    const [range, modal] = await Promise.all([
      resolve(['range-selection.month.subhead.color']),
      resolve(['header.headline.color'], 'date-picker.modal'),
    ]);
    const picker = await openRange({ attributes: RANGE });
    const headline = part(picker, '.headline');
    const title = part(picker, '.title');

    expect([
      paintedColor(headline, 'color'),
      paintedColor(title, 'color'),
    ]).toEqual([
      expectedColor(modal['header.headline.color']!),
      expectedColor(range['range-selection.month.subhead.color']!),
    ]);
    await expectType(headline, 'range-selection.header.headline');
    await expectType(title, 'range-selection.month.subhead');
  });
});

describe('mx-modal-date-range-picker indicator (DP-24)', () => {
  it('should draw the indicator, the days between and the ends in the tokens’ colors and height', async () => {
    const values = await resolve([
      'range-selection.active-indicator.container.color',
      'range-selection.active-indicator.container.height',
      'range-selection.date.in-range.label-text.color',
    ]);
    const modal = await resolve(
      ['date.selected.container.color', 'date.selected.label-text.color'],
      'date-picker.modal',
    );
    const picker = await openRange({ attributes: WEEKS });
    const between = dayAt(picker, '2025-08-12');
    const indicator = getComputedStyle(between, '::before');

    expect([
      srgb(indicator.backgroundColor),
      indicator.height,
      paintedColor(between, 'color'),
    ]).toEqual([
      expectedColor(
        values['range-selection.active-indicator.container.color']!,
      ),
      values['range-selection.active-indicator.container.height'],
      expectedColor(values['range-selection.date.in-range.label-text.color']!),
    ]);

    for (const date of [WEEKS.start, WEEKS.end]) {
      const day = dayAt(picker, date);

      expect([
        srgb(getComputedStyle(day, '::after').backgroundColor),
        paintedColor(day, 'color'),
      ]).toEqual([
        expectedColor(modal['date.selected.container.color']!),
        expectedColor(modal['date.selected.label-text.color']!),
      ]);
    }
  });

  it.each(['ltr', 'rtl'])(
    'should run from the center of the first day to the edges of the list, and to the center of the last day, %s',
    async (dir) => {
      const picker = await openRange({ attributes: { ...WEEKS, dir } });
      const list = boxOf(part(picker, '.months'));
      const [lineStart, lineEnd] =
        dir === 'ltr' ? [list.left, list.right] : [list.right, list.left];
      const weeks = [
        ['2025-08-07', '2025-08-08', '2025-08-09'],
        [
          '2025-08-10',
          '2025-08-11',
          '2025-08-12',
          '2025-08-13',
          '2025-08-14',
          '2025-08-15',
          '2025-08-16',
        ],
        ['2025-08-17', '2025-08-18', '2025-08-19'],
      ].map((week) => {
        const edges = week.map((date) => indicatorOf(dayAt(picker, date)));
        const inLine = edges.map(([left, right]) =>
          dir === 'ltr' ? [left, right] : [right, left],
        );

        return {
          start: inLine[0]![0],
          end: inLine.at(-1)![1],
          // The days of a week leave no space between their parts.
          gaps: inLine
            .slice(1)
            .filter(
              ([start], index) => Math.abs(start! - inLine[index]![1]!) > 0.1,
            ).length,
        };
      });
      const near = (value: number): unknown => expect.closeTo(value, 0);

      expect(weeks).toEqual([
        {
          start: near(centerOf(dayAt(picker, WEEKS.start))),
          end: near(lineEnd),
          gaps: 0,
        },
        { start: near(lineStart), end: near(lineEnd), gaps: 0 },
        {
          start: near(lineStart),
          end: near(centerOf(dayAt(picker, WEEKS.end))),
          gaps: 0,
        },
      ]);
    },
  );

  it.each([
    ['one day', { start: '2025-08-07', end: '2025-08-07' }],
    ['a first date alone', { start: '2025-08-07' }],
  ])('should draw no indicator for %s', async (_name, attributes) => {
    const picker = await openRange({ attributes });

    expect(indicatorOf(dayAt(picker, '2025-08-07'))).toEqual([0, 0]);
  });
});

describe('mx-modal-date-range-picker places', () => {
  it.each([PHONE, DESKTOP])(
    'should keep the top edge of the basic dialog at the switch, in a window of %d by %d (DP-35)',
    async (...window) => {
      const picker = await openRange({
        attributes: { layout: 'basic' },
        window,
      });
      const { top } = boxOf(picker.dialog);
      await pressButton(picker, '.switch');

      expect([
        boxOf(picker.dialog).top,
        nativeField(picker, 'start').checkVisibility(),
      ]).toEqual([top, true]);
    },
  );

  it('should put long actions one above the other, with Tab to the cancel action first (DP-36)', async () => {
    const picker = await openRange({
      attributes: { ...RANGE, layout: 'basic' },
      texts: {
        cancel: 'Leave without the dates',
        confirm: 'Take the chosen dates',
      },
    });
    const cancel = nativeButton(picker, '.cancel');
    const confirm = nativeButton(picker, '.confirm');
    const stops: unknown[] = [];

    for (let index = 0; index < 8 && stops.length < 2; index += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard(TAB);
      const active = deepActiveElement();

      if (active === cancel || active === confirm) {
        stops.push(active);
      }
    }

    expect([boxOf(confirm).bottom <= boxOf(cancel).top, stops]).toEqual([
      true,
      [cancel, confirm],
    ]);
  });

  it('should draw the marked year in view, and return to the calendar at a press on another', async () => {
    const picker = await openRange({ attributes: RANGE, window: PHONE });
    await userEvent.keyboard('{Shift>}y{/Shift}');
    const years = part(picker, '.years');
    const marked = boxOf(deepActiveElement()!);

    expect(
      marked.top >= boxOf(years).top && marked.bottom <= boxOf(years).bottom,
    ).toBe(true);
    await clickCentre(deepActiveElement()!.nextElementSibling!);
    expect(part(picker, '.calendar').hidden).toBe(false);
  });
});

describe('mx-modal-date-range-picker years (DP-94)', () => {
  /** How far the drawn rows are from both edges of the list, where they end inside. */
  const gaps = (list: Element) => {
    const box = boxOf(list);
    const tops = [...list.querySelectorAll('.year:not([hidden])')].map(
      (year) => boxOf(year).top,
    );
    // A pill is in the middle of its row.
    const space = (LITERALS.rowSize.value - 36) / 2;

    return [
      Math.max(0, Math.min(...tops) - space - box.top),
      Math.max(
        0,
        box.bottom - Math.max(...tops) + space - LITERALS.rowSize.value,
      ),
    ];
  };

  it.each([780, 2200])(
    'should draw the years down to the end of a window of 412 by %d, with no line, wherever the list is scrolled',
    async (height) => {
      const picker = await openRange({
        attributes: RANGE,
        window: [412, height],
      });
      await userEvent.keyboard('{Shift>}y{/Shift}');
      const list = part(picker, '.years');
      const read = [gaps(list)];

      for (const rows of [-10, -0.4, -0.2, -0.3]) {
        list.scrollTop += rows * LITERALS.rowSize.value;
        // oxlint-disable-next-line no-await-in-loop -- one scroll after another
        await frames(3);
        read.push(gaps(list));
      }

      list.scrollTop = list.scrollHeight;
      await frames(3);
      const last = [...list.querySelectorAll('.year')].find(
        ({ textContent }) => textContent === '2100',
      )!;

      expect(read).toEqual(Array.from({ length: 5 }, () => [0, 0]));
      expect([
        boxOf(list).bottom,
        getComputedStyle(list).borderBottomWidth,
        boxOf(last).bottom <= height && boxOf(last).top > height - 52,
      ]).toEqual([height, '0px', true]);
    },
  );

  it('should end the list at its line, over the actions of the basic dialog', async () => {
    const picker = await openRange({
      attributes: { ...RANGE, layout: 'basic' },
    });
    await userEvent.keyboard('{Shift>}y{/Shift}');
    const list = part(picker, '.years');
    const { borderBottomStyle, borderBottomColor, borderBottomWidth } =
      getComputedStyle(list);
    const values = await resolve(
      ['divider.color', 'divider.thickness'],
      'date-picker.modal',
    );

    expect([
      boxOf(list).bottom,
      borderBottomStyle,
      srgb(borderBottomColor),
      borderBottomWidth,
    ]).toEqual([
      boxOf(part(picker, '.actions')).top,
      'solid',
      expectedColor(values['divider.color']!),
      values['divider.thickness'],
    ]);
  });
});

describe('mx-modal-date-range-picker line over the actions (DP-95)', () => {
  const lineOf = (picker: Range) =>
    getComputedStyle(part(picker, '.calendar'), '::after');

  it.each([
    [412, 780, 572],
    [412, 400, 400],
    // The dialog scrolls here.
    [412, 260, 260],
  ])(
    'should be between the months and the actions, as wide as the dialog, in a window of %d by %d, whose dialog is %dpx high',
    async (width, height, size) => {
      const values = await resolve(
        ['divider.color', 'divider.thickness'],
        'date-picker.modal',
      );
      const picker = await openRange({
        attributes: { ...RANGE, layout: 'basic' },
        window: [width, height],
      });
      const line = lineOf(picker);
      const calendar = boxOf(part(picker, '.calendar'));

      expect({
        color: srgb(line.backgroundColor),
        thickness: line.height,
        width: pixels(line.width),
        end: calendar.bottom,
        dialog: boxOf(picker.dialog).height,
      }).toEqual({
        color: expectedColor(values['divider.color']!),
        thickness: values['divider.thickness'],
        width: picker.dialog.clientWidth,
        end: boxOf(part(picker, '.actions')).top,
        dialog: size,
      });
    },
  );

  it('should not be drawn full-screen, or with the text fields in view', async () => {
    const full = await openRange({ attributes: RANGE });
    const { content } = lineOf(full);
    full.host.close();
    const picker = await openRange({
      attributes: { ...RANGE, layout: 'basic', mode: 'input' },
    });

    expect([content, part(picker, '.calendar').checkVisibility()]).toEqual([
      'none',
      false,
    ]);
  });
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-modal-date-range-picker forced colors',
  { tags: ['playwright'] },
  () => {
    afterEach(async () => {
      await commands.emulateForcedColors(false);
    });

    it('should draw the ends, the days between and today each in a way of its own', async () => {
      await commands.emulateForcedColors(true);
      const picker = await openRange({ attributes: WEEKS });
      const read = (date: string) => {
        const day = dayAt(picker, date);
        const circle = getComputedStyle(day, '::after');
        const line = getComputedStyle(day, '::before');

        return [
          circle.backgroundColor,
          circle.borderTopStyle,
          line.content === 'none'
            ? null
            : [line.borderTopStyle, line.borderTopColor],
        ];
      };
      const highlight = resolveComputed('background-color', 'Highlight');
      const lines = ['solid', resolveComputed('color', 'Highlight')];
      const [end, between, today] = [WEEKS.end, '2025-08-12', '2025-08-20'].map(
        read,
      );

      expect([end![0], end![2], between![2], today![1], today![2]]).toEqual([
        highlight,
        lines,
        lines,
        'solid',
        null,
      ]);
      expect([between![0], today![0]]).not.toContain(highlight);
    });

    it('should draw the browser’s focus ring in place of its edge while it has the focus (DP-60)', async () => {
      await commands.emulateForcedColors(true);
      // The dialog scrolls in this window, so Tab stops at it.
      const picker = await openRange({
        attributes: { ...RANGE, layout: 'basic' },
        window: [320, 180],
      });
      const read = () => {
        const { outlineStyle, outlineWidth } = getComputedStyle(picker.dialog);

        return [outlineStyle, outlineWidth];
      };
      const edge = read();

      for (
        let index = 0;
        index < 12 && deepActiveElement() !== picker.dialog;
        index += 1
      ) {
        // oxlint-disable-next-line no-await-in-loop -- one key press at a time
        await userEvent.keyboard(TAB);
      }

      expect([edge, deepActiveElement(), read()[0]]).toEqual([
        ['solid', '1px'],
        picker.dialog,
        'auto',
      ]);
    });
  },
);
