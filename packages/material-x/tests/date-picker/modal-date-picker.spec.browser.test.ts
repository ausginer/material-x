/**
 * `repo:RD-218`: `mx-modal-date-picker`'s visual contract against
 * `md.comp.date-picker.modal` and `md.comp.date-input.modal`, and its
 * geometry, DP-31, DP-32, DP-35, DP-36, DP-50's scrim, DP-51, DP-57's places and
 * DP-60 of `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import {
  clickCentre,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  createPicker,
  dayOf,
  deepActiveElement,
  LOW,
  nativeButton,
  nativeInput,
  open,
  openPicker,
  part,
  PHONE,
  selectedDays,
  shownDays,
  type Picker,
} from './modal-date-picker.fixtures.ts';

const PAGE = 'https://m3.material.io/components/date-pickers';
const DESKTOP = [900, 700] as const;

/** A size or a place that a figure of the page states. */
const inFigure = (value: number, figure: string) => ({
  value,
  source: `${PAGE}/specs, ${figure}`,
  reviewed: '2026-12-28',
  reason: 'the sets of the date pickers have no token for it',
});

const CALENDAR_FIGURE = 'the figure of the modal date picker’s measurements';
const YEARS_FIGURE = 'the figure of the year selector’s measurements';
const INPUT_FIGURE = 'the figure of the modal date input’s measurements';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  headerStart: inFigure(24, CALENDAR_FIGURE),
  aboveLabel: inFigure(16, CALENDAR_FIGURE),
  belowHeadline: inFigure(12, CALENDAR_FIGURE),
  target: inFigure(48, CALENDAR_FIGURE),
  targetEnd: inFigure(12, CALENDAR_FIGURE),
  buttonDistance: inFigure(48, CALENDAR_FIGURE),
  monthButtonHeight: inFigure(40, CALENDAR_FIGURE),
  calendarStart: inFigure(12, CALENDAR_FIGURE),
  actionHeight: inFigure(40, CALENDAR_FIGURE),
  aboveActions: inFigure(8, CALENDAR_FIGURE),
  betweenActions: inFigure(8, CALENDAR_FIGURE),
  aroundActions: inFigure(12, CALENDAR_FIGURE),
  yearColumns: inFigure(3, YEARS_FIGURE),
  yearsDivider: inFigure(1, YEARS_FIGURE),
  inputSides: inFigure(24, INPUT_FIGURE),
  yearsHeight: {
    value: 336,
    source:
      'repo:RD-218 property 17: the years have the height of the calendar, seven rows of 48px, where the figure has 288',
    reviewed: '2026-12-28',
    reason: 'the sets of the date pickers have no token for it',
  },
  switchCenter: {
    value: 36,
    source:
      'repo:RD-218 property 10: the switch stands over the last column of days, also in the input view',
    reviewed: '2026-12-28',
    reason: 'the sets of the date pickers have no token for it',
  },
  day: {
    value: 48,
    source: `${PAGE}/specs, the modal date picker's measurements: a cell of 48dp`,
    reviewed: '2026-12-26',
    reason: 'the token of the date’s container gives the circle of 40dp',
  },
  disabledOpacity: {
    value: 0.38,
    source: 'repo:RD-218 property 3: 38% of the enabled day’s color',
    reviewed: '2026-12-26',
    reason: 'no token of the date pickers gives a disabled date',
  },
  scrimOpacity: {
    value: 0.32,
    source: 'repo:RD-159 property 6: the scrim of the dialog layer',
    reviewed: '2026-12-26',
    reason:
      'no page of the spec copy states the scrim’s opacity, and no set of the store has one',
  },
} as const;

const VALUE = { value: '2025-08-17' };
/** August 2026 has six weeks in `en-US`. */
const SIX_WEEKS = { value: '2026-08-12' };

type Values = Readonly<Record<string, string | number>>;

async function resolve(
  tokens: readonly string[],
  contract = 'date-picker.modal',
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

/** A state layer as a fill of one color. */
function layerOf(color: string | number, opacity: string | number): string {
  const mixed = `color-mix(in srgb, ${color} calc(${opacity} * 100%), transparent)`;

  return resolveComputed(
    'background-image',
    `linear-gradient(${mixed}, ${mixed})`,
  );
}

const circleOf = (day: Element) => getComputedStyle(day, '::after');
const boxOf = (element: Element) => element.getBoundingClientRect();
/** The element that takes the presses of an icon button of the shadow tree. */
const targetOf = (picker: Picker, selector: string) =>
  part(picker, selector).shadowRoot!.querySelector('.press-target')!;
const centerOf = (element: Element) => {
  const { left, right } = boxOf(element);

  return (left + right) / 2;
};

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await page.viewport(1280, 720);
});

describe('mx-modal-date-picker container', () => {
  it('should render the container’s color, shape, shadow and width', async () => {
    const values = await resolve([
      'container.color',
      'container.shape',
      'container.elevation',
      'container.width',
    ]);
    const { dialog } = await openPicker({ window: DESKTOP });
    const style = getComputedStyle(dialog);
    const [, penumbra] = [
      ...style.boxShadow.matchAll(/\) (-?[\d.]+)px (-?[\d.]+)px/gu),
    ];

    expect([
      style.backgroundColor,
      style.borderRadius,
      style.width,
      Number(penumbra![2]),
    ]).toEqual([
      resolveComputed('background-color', String(values['container.color'])),
      resolveComputed('border-radius', String(values['container.shape'])),
      String(values['container.width']),
      // The penumbra is offset by 0.75px for each level.
      Number(values['container.elevation']) * 0.75,
    ]);
  });

  it('should be as wide as the date input’s container in the input view', async () => {
    const values = await resolve(
      ['input.container.width'],
      'date-picker.modal.input',
    );
    const { dialog } = await openPicker({
      attributes: { mode: 'input' },
      window: DESKTOP,
    });

    expect(getComputedStyle(dialog).width).toBe(
      values['input.container.width'],
    );
  });

  it('should draw the header’s texts, height and divider', async () => {
    const values = await resolve([
      'header.container.height',
      'header.headline.color',
      'header.supporting-text.color',
      'divider.color',
    ]);
    const picker = await openPicker({ attributes: VALUE, window: DESKTOP });
    const headline = part(picker, '.headline');
    const label = part(picker, '.label');

    expect([
      boxOf(part(picker, '.toolbar')).top - boxOf(picker.dialog).top,
      paintedColor(headline, 'color'),
      paintedColor(label, 'color'),
      srgb(getComputedStyle(picker.dialog, '::before').backgroundColor),
    ]).toEqual([
      pixels(values['header.container.height']!),
      expectedColor(values['header.headline.color']!),
      expectedColor(values['header.supporting-text.color']!),
      expectedColor(values['divider.color']!),
    ]);
    await expectType(headline, 'header.headline');
    await expectType(label, 'header.supporting-text');
  });

  it('should draw the scrim in the page’s --md-sys-color-scrim at its opacity (DP-50)', async () => {
    const picker = await createPicker();
    picker.host.style.setProperty('--md-sys-color-scrim', 'rgb(10 20 30)');
    await open(picker);

    expect(
      srgb(getComputedStyle(picker.layer, '::backdrop').backgroundColor),
    ).toEqual([10, 20, 30, expect.closeTo(LITERALS.scrimOpacity.value, 2)]);
  });
});

/** The line of an inline element's one line of text, as high as the type says. */
function lineOf(element: Element) {
  const { top, bottom, left } = boxOf(element);
  const height = pixels(getComputedStyle(element).lineHeight);
  const middle = (top + bottom) / 2;

  return {
    left,
    top: middle - height / 2,
    bottom: middle + height / 2,
    height,
  };
}

describe('mx-modal-date-picker measurements', () => {
  it('should place the header’s texts and the switch (Modal header)', async () => {
    const values = await resolve([
      'header.headline.line-height',
      'header.supporting-text.line-height',
    ]);
    const picker = await openPicker({ attributes: VALUE, window: DESKTOP });
    const dialog = boxOf(picker.dialog);
    const label = lineOf(picker.host.querySelector('[slot=label]')!);
    const headline = lineOf(part(picker, '.date'));
    const target = boxOf(targetOf(picker, '.switch'));

    expect({
      labelStart: label.left - dialog.left,
      aboveLabel: label.top - dialog.top,
      labelHeight: label.height,
      headlineStart: headline.left - dialog.left,
      headlineHeight: headline.height,
      belowHeadline: boxOf(part(picker, '.toolbar')).top - headline.bottom,
      targetWidth: target.width,
      targetEnd: dialog.right - target.right,
    }).toEqual({
      labelStart: LITERALS.headerStart.value,
      aboveLabel: LITERALS.aboveLabel.value,
      labelHeight: pixels(values['header.supporting-text.line-height']!),
      headlineStart: LITERALS.headerStart.value,
      headlineHeight: pixels(values['header.headline.line-height']!),
      belowHeadline: LITERALS.belowHeadline.value,
      targetWidth: LITERALS.target.value,
      targetEnd: LITERALS.targetEnd.value,
    });
  });

  it('should place the month’s buttons and the actions (Modal calendar)', async () => {
    const picker = await openPicker({ attributes: VALUE, window: DESKTOP });
    const dialog = boxOf(picker.dialog);
    const monthButton = boxOf(part(picker, '.year-button'));
    const cancel = boxOf(nativeButton(picker, '.cancel'));
    const confirm = boxOf(nativeButton(picker, '.confirm'));

    expect({
      monthButtonHeight: monthButton.height,
      monthButtonStart: monthButton.left - dialog.left,
      buttonDistance:
        centerOf(nativeButton(picker, '.next')) -
        centerOf(nativeButton(picker, '.previous')),
      targetEnd: dialog.right - boxOf(targetOf(picker, '.next')).right,
      actionHeights: [cancel.height, confirm.height],
      aboveActions: confirm.top - boxOf(part(picker, '.months')).bottom,
      betweenActions: confirm.left - cancel.right,
      belowActions: dialog.bottom - confirm.bottom,
      actionsEnd: dialog.right - confirm.right,
    }).toEqual({
      monthButtonHeight: LITERALS.monthButtonHeight.value,
      monthButtonStart: LITERALS.calendarStart.value,
      buttonDistance: LITERALS.buttonDistance.value,
      targetEnd: LITERALS.targetEnd.value,
      actionHeights: [LITERALS.actionHeight.value, LITERALS.actionHeight.value],
      aboveActions: LITERALS.aboveActions.value,
      // The width of a text puts an action at a fraction of a pixel in Firefox.
      betweenActions: expect.closeTo(LITERALS.betweenActions.value, 2),
      belowActions: LITERALS.aroundActions.value,
      actionsEnd: expect.closeTo(LITERALS.aroundActions.value, 2),
    });
  });

  it('should draw the years in three columns, as high as the calendar, over a divider (Years)', async () => {
    const values = await resolve(['divider.color']);
    const picker = await openPicker({ attributes: VALUE, window: DESKTOP });
    await clickCentre(part(picker, '.year-button'));
    const years = part(picker, '.years');
    const { borderBottomWidth, borderBottomStyle, borderBottomColor } =
      getComputedStyle(years);
    const columns = new Set(
      [...years.querySelectorAll('.year:not([hidden])')].map(centerOf),
    );

    expect([
      columns.size,
      boxOf(years).height,
      borderBottomWidth,
      borderBottomStyle,
      srgb(borderBottomColor),
      boxOf(nativeButton(picker, '.confirm')).top - boxOf(years).bottom,
    ]).toEqual([
      LITERALS.yearColumns.value,
      LITERALS.yearsHeight.value,
      `${LITERALS.yearsDivider.value}px`,
      'solid',
      expectedColor(values['divider.color']!),
      LITERALS.aboveActions.value,
    ]);
  });

  it('should place its one text field between the sides (Input view)', async () => {
    const picker = await openPicker({
      attributes: { mode: 'input' },
      window: DESKTOP,
    });
    const dialog = boxOf(picker.dialog);
    const fields = picker.dialog.querySelectorAll('mx-text-field');
    const { left, right } = boxOf(fields[0]!);

    expect([fields.length, left - dialog.left, dialog.right - right]).toEqual([
      1,
      LITERALS.inputSides.value,
      LITERALS.inputSides.value,
    ]);
  });

  describe.each(['ltr', 'rtl'])('%s', (dir) => {
    it.each([
      ['above', PHONE],
      ['beside', LOW],
    ])(
      'should center the previous and the next button over the last two columns, with the header %s (DP-57)',
      async (_place, window) => {
        const picker = await openPicker({
          attributes: { ...VALUE, dir },
          window,
        });
        const columns = [
          ...part(picker, '.month:not([inert])').querySelectorAll('.weekday'),
        ].map(centerOf);

        expect(
          ['.previous', '.next'].map((button) =>
            centerOf(nativeButton(picker, button)),
          ),
        ).toEqual(
          columns.slice(-2).map((column): unknown => expect.closeTo(column, 1)),
        );
      },
    );

    it('should center the switch over the last column in both views (DP-57)', async () => {
      const picker = await openPicker({
        attributes: { ...VALUE, dir },
        window: DESKTOP,
      });
      const fromEnd = () => {
        const { left, right } = boxOf(picker.dialog);
        const center = centerOf(nativeButton(picker, '.switch'));

        return dir === 'ltr' ? right - center : center - left;
      };
      const inCalendar = fromEnd();
      await clickCentre(nativeButton(picker, '.switch'));

      expect([inCalendar, fromEnd()]).toEqual([
        LITERALS.switchCenter.value,
        LITERALS.switchCenter.value,
      ]);
    });
  });
});

describe('mx-modal-date-picker days', () => {
  it('should draw a weekday and a day in their types and colors', async () => {
    const values = await resolve([
      'weekdays.label-text.color',
      'date.unselected.label-text.color',
    ]);
    const picker = await openPicker({ attributes: VALUE });
    const weekday = part(picker, '.month:not([inert]) .weekday');
    const day = dayOf(picker, 5);

    expect([
      paintedColor(weekday, 'color'),
      paintedColor(day, 'color'),
    ]).toEqual([
      expectedColor(values['weekdays.label-text.color']!),
      expectedColor(values['date.unselected.label-text.color']!),
    ]);
    await expectType(weekday, 'weekdays.label-text');
    await expectType(day, 'date.label-text');
  });

  it('should fill the selected day, and draw a line around today', async () => {
    const values = await resolve([
      'date.state-layer.height',
      'date.selected.container.color',
      'date.selected.label-text.color',
      'date.today.container.outline.width',
      'date.today.container.outline.color',
      'date.today.label-text.color',
    ]);
    const picker = await openPicker({ attributes: VALUE });
    const selected = circleOf(dayOf(picker, 17));
    const today = circleOf(dayOf(picker, 20));

    expect([
      [selected.width, selected.height, selected.borderRadius],
      srgb(selected.backgroundColor),
      paintedColor(dayOf(picker, 17), 'color'),
      today.borderTopWidth,
      srgb(today.borderTopColor),
      paintedColor(dayOf(picker, 20), 'color'),
    ]).toEqual([
      [
        values['date.state-layer.height'],
        values['date.state-layer.height'],
        '50%',
      ],
      expectedColor(values['date.selected.container.color']!),
      expectedColor(values['date.selected.label-text.color']!),
      values['date.today.container.outline.width'],
      expectedColor(values['date.today.container.outline.color']!),
      expectedColor(values['date.today.label-text.color']!),
    ]);
  });

  it.each([
    ['unselected', 5],
    ['today', 20],
    ['selected', 17],
  ] as const)(
    'should draw the hover layer and the ripple of a day that is %s',
    async (kind, number) => {
      const color = `date.${kind}.hover.state-layer.color`;
      const values = await resolve([
        color,
        'date.hover.state-layer.opacity',
        'date.pressed.state-layer.opacity',
      ]);
      const picker = await openPicker({ attributes: VALUE });
      // The focus is elsewhere, so that no focus layer is read.
      part(picker, '.year-button').focus();
      const day = dayOf(picker, number);
      await userEvent.hover(day);
      const hovered = circleOf(day).backgroundImage;
      const { left, top } = boxOf(day);
      await commands.pointerPress(left + 24, top + 24);
      const wave = getComputedStyle(part(picker, '.months .ripple'), '::after');

      expect([
        hovered,
        srgb(wave.backgroundColor),
        Number(wave.opacity),
      ]).toEqual([
        layerOf(values[color]!, values['date.hover.state-layer.opacity']!),
        expectedColor(values[color]!),
        Number(values['date.pressed.state-layer.opacity']),
      ]);
    },
  );

  it('should draw the focus indicator inside the cell, and the focus layer, under keyboard focus', async () => {
    const values = await resolve([
      'focus.indicator.thickness',
      'focus.indicator.color',
      'date.focus.state-layer.opacity',
      'date.selected.hover.state-layer.color',
    ]);
    const picker = await openPicker({ attributes: VALUE });
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}');
    const day = dayOf(picker, 17);
    const circle = circleOf(day);
    const width = pixels(circle.outlineWidth);

    expect([
      deepActiveElement(),
      circle.outlineStyle,
      circle.outlineWidth,
      srgb(circle.outlineColor),
      circle.backgroundImage,
      // The ring's outer edge is the cell's.
      pixels(circle.width) + 2 * (pixels(circle.outlineOffset) + width),
    ]).toEqual([
      day,
      'solid',
      values['focus.indicator.thickness'],
      expectedColor(values['focus.indicator.color']!),
      layerOf(
        values['date.selected.hover.state-layer.color']!,
        values['date.focus.state-layer.opacity']!,
      ),
      LITERALS.day.value,
    ]);
  });

  it.each([
    ['an ordinary day', 'unselected', 5],
    ['today', 'today', 20],
  ] as const)(
    'should draw %s at 38% of its enabled color when it is disabled (DP-32)',
    async (_name, kind, number) => {
      const token = `date.${kind}.label-text.color`;
      const values = await resolve([token]);
      const picker = await createPicker({ attributes: VALUE });
      picker.host.style.color = 'rgb(255 0 0)';
      picker.host.isDateDisabled = ({ day }) => day === number;
      await open(picker);
      const day = dayOf(picker, number);

      expect([day.ariaDisabled, paintedColor(day, 'color')]).toEqual([
        'true',
        expectedColor(values[token]!, LITERALS.disabledOpacity.value),
      ]);
    },
  );
});

describe('mx-modal-date-picker years', () => {
  it('should draw a year and the marked one, and their state layers', async () => {
    const prefix = 'year-selection.year';
    const names = [
      'container.height',
      'container.width',
      'unselected.label-text.color',
      'unselected.hover.state-layer.color',
      'selected.label-text.color',
      'selected.container.color',
      'selected.hover.state-layer.color',
      'hover.state-layer.opacity',
    ].map((name) => `${prefix}.${name}`);
    const values = await resolve(names);
    const read = (name: string) => values[`${prefix}.${name}`]!;
    const picker = await openPicker({ attributes: VALUE });
    await clickCentre(part(picker, '.year-button'));
    const marked = deepActiveElement()!;
    const other = marked.nextElementSibling!;
    await userEvent.hover(other);
    const otherLayer = getComputedStyle(other).backgroundImage;
    // The focus layer of the marked year is another one.
    part(picker, '.year-button').focus();
    await userEvent.hover(marked);

    expect([
      [boxOf(other).width, boxOf(other).height],
      paintedColor(other, 'color'),
      otherLayer,
      paintedColor(marked, 'color'),
      srgb(getComputedStyle(marked).backgroundColor),
      getComputedStyle(marked).backgroundImage,
    ]).toEqual([
      [pixels(read('container.width')), pixels(read('container.height'))],
      expectedColor(read('unselected.label-text.color')),
      layerOf(
        read('unselected.hover.state-layer.color'),
        read('hover.state-layer.opacity'),
      ),
      expectedColor(read('selected.label-text.color')),
      expectedColor(read('selected.container.color')),
      layerOf(
        read('selected.hover.state-layer.color'),
        read('hover.state-layer.opacity'),
      ),
    ]);
    await expectType(other, `${prefix}.label-text`);
  });
});

/** Whether the header is at the calendar's side, and not above it. */
const isBeside = (picker: Picker) =>
  boxOf(part(picker, '.months')).left > boxOf(part(picker, '.headline')).left &&
  boxOf(part(picker, '.toolbar')).top <= boxOf(part(picker, '.label')).top;

describe('mx-modal-date-picker in its window (DP-31)', () => {
  /**
   * The elements that aren't wholly in the window, by their text. Firefox places
   * a month that is far from the first by up to 0.04px beside its place.
   */
  const outside = (elements: readonly Element[]) =>
    elements
      .filter((element) => {
        const { top, right, bottom, left } = boxOf(element);

        return (
          Math.max(-left, -top, right - innerWidth, bottom - innerHeight) >= 0.1
        );
      })
      .map(({ textContent }) => textContent.trim());
  const scrolls = ({ dialog }: Picker) =>
    dialog.scrollHeight > dialog.clientHeight;
  const actions = (picker: Picker) => [
    nativeButton(picker, '.cancel'),
    nativeButton(picker, '.confirm'),
  ];

  it.each([
    [871, 361, true],
    [865, 303, true],
    [640, 293, true],
    [568, 320, true],
    [560, 280, true],
    [375, 553, false],
    [360, 452, false],
  ])(
    'should fit a window of %d by %d in each view, with the header beside: %s',
    async (width, height, beside) => {
      const picker = await openPicker({
        attributes: { ...SIX_WEEKS, max: '2026-08-31' },
        window: [width, height],
      });
      const calendar = [
        isBeside(picker),
        shownDays(picker).length,
        outside([...shownDays(picker), ...actions(picker)]),
        scrolls(picker),
      ];
      await clickCentre(part(picker, '.year-button'));
      const years = [
        outside([part(picker, '.years'), ...actions(picker)]),
        scrolls(picker),
      ];
      await clickCentre(nativeButton(picker, '.switch'));
      await userEvent.fill(nativeInput(picker), '09/01/2026');
      await userEvent.keyboard('{Enter}');
      const error = part(picker, '.error');
      const input = [
        error.checkVisibility(),
        outside([nativeInput(picker), error, ...actions(picker)]),
        scrolls(picker),
      ];

      expect([calendar, years, input]).toEqual([
        [beside, 31, [], false],
        [[], false],
        [true, [], false],
      ]);
    },
  );

  it.each([
    [360, 450],
    [360, 400],
    [360, 300],
    [320, 180],
  ])(
    'should scroll in a window of %d by %d, with the actions below the days, and take a press on each day (#1415)',
    async (width, height) => {
      const picker = await openPicker({
        attributes: SIX_WEEKS,
        window: [width, height],
      });
      const days = shownDays(picker);
      const isBelow =
        boxOf(part(picker, '.actions')).top >= boxOf(days.at(-1)!).bottom;
      const pressed: unknown[] = [];

      for (const day of days) {
        day.scrollIntoView({ block: 'nearest' });
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await clickCentre(day);
        pressed.push(...selectedDays(picker));
      }

      expect([isBelow, scrolls(picker), picker.events]).toEqual([
        true,
        true,
        [],
      ]);
      expect(pressed).toEqual(days.map(({ ariaLabel }) => ariaLabel));
    },
  );

  it('should keep the actions below the years in a window of 360 by 300 (#1415)', async () => {
    const picker = await openPicker({ window: [360, 300] });
    await clickCentre(part(picker, '.year-button'));

    expect(boxOf(part(picker, '.actions')).top).toBeGreaterThanOrEqual(
      boxOf(part(picker, '.years')).bottom,
    );
  });

  it('should keep the actions below the text field in a window of 360 by 200 (#1415)', async () => {
    const picker = await openPicker({
      attributes: { mode: 'input' },
      window: [360, 200],
    });

    expect(boxOf(part(picker, '.actions')).top).toBeGreaterThanOrEqual(
      boxOf(part(picker, 'mx-text-field')).bottom,
    );
  });

  it('should draw a day of 48px and the header above in a window with room', async () => {
    const picker = await openPicker({
      attributes: SIX_WEEKS,
      window: DESKTOP,
    });
    const { width, height } = boxOf(dayOf(picker, 12));

    expect([width, height, isBeside(picker)]).toEqual([
      LITERALS.day.value,
      LITERALS.day.value,
      false,
    ]);
  });
});

describe('mx-modal-date-picker in the window’s present size (DP-51)', () => {
  it.each([
    ['turns on its side', PHONE, LOW, true],
    ['turns upright', LOW, PHONE, false],
  ] as const)(
    'should lay out a new dialog and one that joins again by a window that %s before',
    async (_change, before, after, beside) => {
      const first = await openPicker({ window: before });
      const start = isBeside(first);
      first.host.close();
      first.host.remove();
      const second = await openPicker({ window: after });
      const joined = isBeside(second);
      second.host.remove();
      document.body.append(first.host);
      await open(first);

      expect([start, joined, isBeside(first)]).toEqual([
        !beside,
        beside,
        beside,
      ]);
    },
  );
});

describe('mx-modal-date-picker places', () => {
  it.each([PHONE, DESKTOP])(
    'should keep its top edge at the switch, in a window of %d by %d (DP-35)',
    async (...window) => {
      const picker = await openPicker({ window });
      const { top } = boxOf(picker.dialog);
      await clickCentre(nativeButton(picker, '.switch'));

      expect([
        boxOf(picker.dialog).top,
        nativeInput(picker).checkVisibility(),
      ]).toEqual([top, true]);
    },
  );

  it.each([
    ['side by side', {}, false],
    [
      'one above the other, the confirm action above',
      { cancel: 'Leave without a date', confirm: 'Take the chosen date' },
      true,
    ],
  ])(
    'should put its actions %s, with Tab to the cancel action first (DP-36)',
    async (_places, texts, stacked) => {
      const picker = await openPicker({
        attributes: VALUE,
        texts,
        window: LOW,
      });
      const cancel = nativeButton(picker, '.cancel');
      const confirm = nativeButton(picker, '.confirm');
      const dialog = boxOf(picker.dialog);
      const [first, second] = [boxOf(cancel), boxOf(confirm)];
      const stops: unknown[] = [];

      for (let index = 0; index < 8 && stops.length < 2; index += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one key press at a time
        await userEvent.keyboard(TAB);
        const active = deepActiveElement();

        if (active === cancel || active === confirm) {
          stops.push(active);
        }
      }

      expect([
        [first, second].every(
          ({ left, right, bottom }) =>
            left >= dialog.left &&
            right <= dialog.right &&
            bottom <= dialog.bottom,
        ),
        stacked ? second.bottom <= first.top : second.left >= first.right,
        stops,
      ]).toEqual([true, true, [cancel, confirm]]);
    },
  );
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-modal-date-picker forced colors',
  { tags: ['playwright'] },
  () => {
    it('should draw its edge, the selected day and a disabled day in system colors', async () => {
      await commands.emulateForcedColors(true);
      const picker = await createPicker({ attributes: VALUE });
      picker.host.isDateDisabled = ({ day }) => day === 5;
      await open(picker);
      await nextFrame();
      const edge = getComputedStyle(picker.dialog);
      const drawn = [
        edge.outlineStyle,
        edge.outlineColor,
        circleOf(dayOf(picker, 17)).backgroundColor,
        getComputedStyle(dayOf(picker, 17)).color,
        getComputedStyle(dayOf(picker, 5)).color,
      ];
      const expected = [
        'solid',
        resolveComputed('color', 'CanvasText'),
        resolveComputed('background-color', 'Highlight'),
        resolveComputed('color', 'HighlightText'),
        resolveComputed('color', 'GrayText'),
      ];
      await commands.emulateForcedColors(false);

      expect(drawn).toEqual(expected);
    });

    it('should draw the browser’s focus ring in place of its edge while it has the focus (DP-60)', async () => {
      await commands.emulateForcedColors(true);
      // The dialog scrolls in this window, so Tab stops at it.
      const picker = await openPicker({
        attributes: VALUE,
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

      const focused = deepActiveElement();
      const [ring] = read();
      await commands.emulateForcedColors(false);

      expect([edge, focused, ring]).toEqual([
        ['solid', '1px'],
        picker.dialog,
        'auto',
      ]);
    });
  },
);
