/**
 * `repo:RD-219`: the visual contract of `mx-modal-time-picker` with the dial
 * against `md.comp.time-pickers` and `md.comp.scroll-field`, and its geometry in
 * 12 and in 24 hours, vertical and horizontal (T13).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import {
  centreOf,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  finish,
  getNumber,
  nativeButton,
  openModalPicker,
  type Picker,
} from './modal-time-picker.fixtures.ts';
import { part } from './time-picker.fixtures.ts';

const PAGE = 'https://m3.material.io/components/time-pickers';

const inFigure = (value: number, figure: string) => ({
  value,
  source: `${PAGE}/specs, the figure of "${figure}", read in the spec copy at release 2026-12-17_12-20-16`,
  reviewed: '2027-01-02',
  reason: 'no token of `md.comp.time-pickers` gives it',
});

const VERTICAL = 'Dial time picker, vertical';
const HORIZONTAL = 'Dial time picker, horizontal';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  vertical: {
    width: inFigure(304, VERTICAL),
    height: inFigure(472, VERTICAL),
  },
  horizontal: {
    width: inFigure(572, HORIZONTAL),
    height: inFigure(376, HORIZONTAL),
  },
  horizontalPeriodHeight: inFigure(40, HORIZONTAL),
  outerRadius: inFigure(101, VERTICAL),
  innerRadius: inFigure(73, VERTICAL),
  hover: {
    value: 0.08,
    source: `${PAGE}/specs, the figure of the dial's states, read in the spec copy at release 2026-12-17_12-20-16`,
    reviewed: '2027-01-02',
    reason:
      'no token of `md.comp.time-pickers` gives the state layer’s opacity',
  },
  focusRing: {
    width: {
      value: 3,
      source: `${PAGE}/specs, the figure of the dial's states, read in the spec copy at release 2026-12-17_12-20-16`,
      reviewed: '2027-01-02',
      reason: 'no token of `md.comp.time-pickers` gives the indicator',
    },
    offset: {
      value: 2,
      source: `${PAGE}/specs, the figure of the dial's states, read in the spec copy at release 2026-12-17_12-20-16`,
      reviewed: '2027-01-02',
      reason: 'no token of `md.comp.time-pickers` gives the indicator',
    },
  },
} as const;

const CLOCKS = [
  ['12 hours', 'en-US'],
  ['24 hours', 'de'],
] as const;
const WINDOWS = {
  vertical: [412, 780],
  horizontal: [800, 600],
} as const;

type Orientation = keyof typeof WINDOWS;

async function resolve(
  contract: string,
  tokens: readonly string[],
): Promise<(token: string) => string> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens,
  });

  return (token) => String(values[token]!);
}

const boxOf = (element: Element) => element.getBoundingClientRect();

const openDial = async (orientation: Orientation, lang = 'en-US') =>
  await openModalPicker({
    attributes: { lang },
    window: WINDOWS[orientation],
  });

/** How far the middle of a number is from the centre of the dial. */
function radiusOf(picker: Picker, number: string): number {
  const [x, y] = centreOf(part(picker.host, '.dial'));
  const [left, top] = centreOf(getNumber(picker, number));

  return Math.hypot(left - x, top - y);
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await page.viewport(1280, 720);
});

describe('The sizes of the dialog with the dial (T13)', () => {
  it.each(
    (['vertical', 'horizontal'] as const).flatMap((orientation) =>
      CLOCKS.map(([clock, lang]) => ({ orientation, clock, lang })),
    ),
  )(
    'should be Material’s, $orientation in $clock, in the middle of the window',
    async ({ orientation, lang }) => {
      const { dialog } = await openDial(orientation, lang);
      const { left, top, width, height } = boxOf(dialog);
      const size = LITERALS[orientation];

      expect([width, height]).toEqual([size.width.value, size.height.value]);
      expect([left, top]).toEqual([
        (WINDOWS[orientation][0] - width) / 2,
        (WINDOWS[orientation][1] - height) / 2,
      ]);
      expect([dialog.scrollWidth, dialog.scrollHeight]).toEqual([
        dialog.clientWidth,
        dialog.clientHeight,
      ]);
    },
  );

  it.each(CLOCKS)(
    'should place the parts of the vertical one by the tokens, in %s',
    async (_, lang) => {
      const token = await resolve('time-picker.modal', [
        'padding.horizontal',
        'padding.vertical',
        'scroll-field.container.width',
        'scroll-field.container.height',
        'dial.vertical.scroll-field.container.width',
        'separator.width',
        'dial.gap.vertical',
        'dial.face.container.size',
      ]);
      const size = (name: string) => pixels(token(name));
      const picker = await openDial('vertical', lang);
      const dialog = boxOf(picker.dialog);
      const [hour, minute, dial] = [
        '.hour-toggle',
        '.minute-toggle',
        '.dial',
      ].map((selector) => boxOf(part(picker.host, selector)));
      const actions = boxOf(part(picker.host, '.actions'));
      const width = size(
        lang === 'de'
          ? 'dial.vertical.scroll-field.container.width'
          : 'scroll-field.container.width',
      );

      expect({
        fields: [hour!.width, minute!.width, hour!.height, minute!.height],
        start: hour!.left - dialog.left,
        top: hour!.top - dialog.top,
        betweenFields: minute!.left - hour!.right,
        aboveDial: dial!.top - hour!.bottom,
        dial: [dial!.width, dial!.height, dial!.left - dialog.left],
        belowDial: actions.top - dial!.bottom,
        bottom: dialog.bottom - actions.bottom,
      }).toEqual({
        fields: [
          width,
          width,
          size('scroll-field.container.height'),
          size('scroll-field.container.height'),
        ],
        start: size('padding.horizontal'),
        top: size('padding.vertical'),
        betweenFields: size('separator.width'),
        aboveDial: size('dial.gap.vertical'),
        dial: [
          size('dial.face.container.size'),
          size('dial.face.container.size'),
          (dialog.width - size('dial.face.container.size')) / 2,
        ],
        belowDial: size('dial.gap.vertical'),
        bottom: size('padding.vertical'),
      });
    },
  );

  it.each(CLOCKS)(
    'should place the parts of the horizontal one by the tokens, in %s',
    async (_, lang) => {
      const token = await resolve('time-picker.modal', [
        'dial.horizontal.padding.horizontal',
        'dial.horizontal.padding.vertical',
        'dial.horizontal.gap.horizontal',
        'dial.horizontal.gap.vertical',
        'dial.horizontal.gap.fields-periods',
        'dial.horizontal.period-selector.width',
        'dial.horizontal.period-selector.gap',
        'dial.horizontal.period-selector.selected.shape',
        'scroll-field.container.width',
        'scroll-field.container.height',
        'dial.face.container.size',
      ]);
      const size = (name: string) => pixels(token(name));
      const picker = await openDial('horizontal', lang);
      const dialog = boxOf(picker.dialog);
      const [hour, minute, dial, actions] = [
        '.hour-toggle',
        '.minute-toggle',
        '.dial',
        '.actions',
      ].map((selector) => boxOf(part(picker.host, selector)));

      expect({
        fields: [hour!.width, minute!.width, hour!.height],
        start: hour!.left - dialog.left,
        dial: [
          dial!.top - dialog.top,
          dialog.right - dial!.right,
          dial!.left - minute!.right,
          dial!.width,
        ],
        belowDial: actions!.top - dial!.bottom,
        bottom: dialog.bottom - actions!.bottom,
      }).toEqual({
        fields: [
          size('scroll-field.container.width'),
          size('scroll-field.container.width'),
          size('scroll-field.container.height'),
        ],
        start: size('dial.horizontal.padding.horizontal'),
        dial: [
          size('dial.horizontal.padding.vertical'),
          size('dial.horizontal.padding.horizontal'),
          size('dial.horizontal.gap.horizontal'),
          size('dial.face.container.size'),
        ],
        belowDial: size('dial.horizontal.gap.vertical'),
        bottom: size('dial.horizontal.padding.vertical'),
      });

      const middle = (dial!.top + dial!.bottom) / 2;

      if (lang === 'de') {
        expect((hour!.top + hour!.bottom) / 2).toBe(middle);
        return;
      }

      const choices = [...picker.host.shadowRoot!.querySelectorAll('.choice')];
      const [am, pm] = choices.map(boxOf);

      expect({
        sizes: [am!.width, pm!.width, am!.height, pm!.height],
        gaps: [pm!.left - am!.right, am!.top - hour!.bottom],
        sameRow: am!.top === pm!.top,
        middle: (hour!.top + am!.bottom) / 2,
        corner: getComputedStyle(choices[0]!).borderRadius,
      }).toEqual({
        sizes: [
          size('dial.horizontal.period-selector.width'),
          size('dial.horizontal.period-selector.width'),
          LITERALS.horizontalPeriodHeight.value,
          LITERALS.horizontalPeriodHeight.value,
        ],
        gaps: [
          size('dial.horizontal.period-selector.gap'),
          size('dial.horizontal.gap.fields-periods'),
        ],
        sameRow: true,
        middle,
        corner: token('dial.horizontal.period-selector.selected.shape'),
      });
    },
  );

  it.each([
    [599, 'auto', 'vertical'],
    [600, 'auto', 'horizontal'],
    [599, 'horizontal', 'horizontal'],
    [800, 'vertical', 'vertical'],
  ] as const)(
    'should be, in a window of %ipx with orientation %s, the %s one',
    async (width, orientation, drawn) => {
      const { dialog, host } = await openModalPicker({
        attributes: { orientation },
        window: [width, 600],
      });
      const first = boxOf(dialog).width;
      host.orientation = drawn === 'vertical' ? 'horizontal' : 'vertical';
      const second = boxOf(dialog).width;

      expect([first, second]).toEqual(
        drawn === 'vertical'
          ? [LITERALS.vertical.width.value, LITERALS.horizontal.width.value]
          : [LITERALS.horizontal.width.value, LITERALS.vertical.width.value],
      );
    },
  );

  it.each(['vertical', 'horizontal'] as const)(
    'should grow for a long text of a button, and the dial should not, when it is %s',
    async (orientation) => {
      const token = await resolve('time-picker.modal', [
        'dial.face.container.size',
      ]);
      const picker = await openModalPicker({
        attributes: { orientation, lang: 'de' },
        texts: {
          cancel: 'Отменить все эти изменения времени будильника',
          confirm: 'Подтвердить выбранное время будильника',
        },
        window: [900, 600],
      });
      const { width, height } = boxOf(part(picker.host, '.dial'));
      const size = pixels(token('dial.face.container.size'));

      expect(boxOf(picker.dialog).width).toBeGreaterThan(
        LITERALS[orientation].width.value,
      );
      expect([width, height]).toEqual([size, size]);
    },
  );

  it('should put the numbers of both rings at their radii', async () => {
    const picker = await openDial('vertical', 'de');

    for (const [numbers, { value }] of [
      [['00', '1', '4', '11'], LITERALS.outerRadius],
      [['12', '13', '16', '23'], LITERALS.innerRadius],
    ] as const) {
      for (const number of numbers) {
        expect(radiusOf(picker, number)).toBeCloseTo(value, 1);
      }
    }
  });
});

describe('The look of the dial (T13)', () => {
  it('should draw the face, the hand and the numbers by the tokens', async () => {
    const token = await resolve('time-picker.modal', [
      'dial.face.container.color',
      'dial.selector.track.color',
      'dial.selector.track.width',
      'dial.selector.center.container.color',
      'dial.selector.center.container.size',
      'dial.selector.handle.container.color',
      'dial.selector.handle.container.size',
      'dial.hour.selected.label-text.color',
      'dial.hour.unselected.label-text.color',
      'dial.hour.label-text.type.font-size',
      'dial.hour.label-text.type.font-weight',
      'dial.hour.label-text.type.line-height',
      'dial.hour.label-text.type.font-tracking',
    ]);
    const picker = await openDial('vertical');
    const [dial, hand, handle] = ['.dial', '.hand', '.handle'].map((selector) =>
      part(picker.host, selector),
    );
    const number = getComputedStyle(getNumber(picker, '3'));
    const track = getComputedStyle(hand!, '::before');
    const centre = getComputedStyle(hand!, '::after');
    const box = boxOf(handle!);

    expect({
      face: srgb(getComputedStyle(dial!).backgroundColor),
      track: [srgb(track.backgroundColor), track.width, track.height],
      centre: [srgb(centre.backgroundColor), centre.width, centre.height],
      handle: [srgb(getComputedStyle(handle!).backgroundColor), box.width],
      numbers: [
        paintedColor(getNumber(picker, '3'), 'color'),
        paintedColor(handle!.querySelector<HTMLElement>('i')!, 'color'),
      ],
      text: [
        number.fontSize,
        number.fontWeight,
        number.lineHeight,
        number.letterSpacing,
      ],
    }).toEqual({
      face: expectedColor(token('dial.face.container.color')),
      track: [
        expectedColor(token('dial.selector.track.color')),
        token('dial.selector.track.width'),
        `${LITERALS.outerRadius.value}px`,
      ],
      centre: [
        expectedColor(token('dial.selector.center.container.color')),
        token('dial.selector.center.container.size'),
        token('dial.selector.center.container.size'),
      ],
      handle: [
        expectedColor(token('dial.selector.handle.container.color')),
        expect.closeTo(
          // The handle turns with the hand, so its box is that of a turned square.
          pixels(token('dial.selector.handle.container.size')) *
            (Math.sin(Math.PI / 6) + Math.cos(Math.PI / 6)),
          1,
        ),
      ],
      numbers: [
        expectedColor(token('dial.hour.unselected.label-text.color')),
        expectedColor(token('dial.hour.selected.label-text.color')),
      ],
      text: [
        token('dial.hour.label-text.type.font-size'),
        resolveComputed(
          'font-weight',
          token('dial.hour.label-text.type.font-weight'),
        ),
        token('dial.hour.label-text.type.line-height'),
        token('dial.hour.label-text.type.font-tracking'),
      ],
    });
  });

  it('should draw the hour and the minute as a scroll field, and the pressed one as a typed field', async () => {
    const token = await resolve('time-picker.toggle', [
      'container.color',
      'container.shape',
      'item.selected.color',
      'item.selected.label-text.type.font-size',
      'item.selected.label-text.type.font-weight',
      'active.item.selected.color',
      'active.container.outline.color',
      'active.container.outline.width',
    ]);
    const picker = await openDial('vertical');
    await commands.pointerMove(0, 0, 1);
    const read = (selector: string) => {
      const toggle = part(picker.host, selector);
      const style = getComputedStyle(toggle);
      const [color, width] =
        /^(.*\)) 0px 0px 0px ([\d.]+px) inset$/u
          .exec(style.boxShadow)
          ?.slice(1) ?? [];

      return {
        container: [srgb(style.backgroundColor), style.borderRadius],
        color: paintedColor(toggle, 'color'),
        text: [style.fontSize, style.fontWeight],
        outline: color ? [srgb(color), width] : null,
      };
    };
    const common = {
      container: [
        expectedColor(token('container.color')),
        token('container.shape'),
      ],
      text: [
        token('item.selected.label-text.type.font-size'),
        resolveComputed(
          'font-weight',
          token('item.selected.label-text.type.font-weight'),
        ),
      ],
    };

    expect([read('.hour-toggle'), read('.minute-toggle')]).toEqual([
      {
        ...common,
        color: expectedColor(token('active.item.selected.color')),
        outline: [
          expectedColor(token('active.container.outline.color')),
          token('active.container.outline.width'),
        ],
      },
      {
        ...common,
        color: expectedColor(token('item.selected.color')),
        outline: null,
      },
    ]);
  });

  it('should draw the hover on a number, and on the hand’s handle', async () => {
    const picker = await openDial('vertical');
    const number = getNumber(picker, '3');
    const handle = part(picker.host, '.handle');
    const readHover = () => [
      Number(getComputedStyle(number, '::before').opacity),
      getComputedStyle(handle).backgroundImage !== 'none',
    ];
    await commands.pointerMove(0, 0, 1);
    const states = [readHover()];

    for (const element of [number, handle]) {
      // oxlint-disable-next-line no-await-in-loop -- one place after another
      await commands.pointerMove(...centreOf(element), 1);
      states.push(readHover());
    }

    expect(states).toEqual([
      [0, false],
      [LITERALS.hover.value, false],
      [0, true],
    ]);
  });

  it('should draw the keyboard focus around the hand’s handle', async () => {
    const picker = await openDial('vertical');

    for (let stop = 0; stop < 3; stop += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      await userEvent.keyboard(TAB);
    }

    await finish(picker);
    await nextFrame();
    const style = getComputedStyle(part(picker.host, '.handle'));

    expect([
      style.outlineStyle,
      style.outlineWidth,
      style.outlineOffset,
      nativeButton(picker, '.switch').matches(':focus-visible'),
    ]).toEqual([
      'solid',
      `${LITERALS.focusRing.width.value}px`,
      `${LITERALS.focusRing.offset.value}px`,
      false,
    ]);
  });
});
