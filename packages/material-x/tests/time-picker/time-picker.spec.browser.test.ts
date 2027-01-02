/**
 * `repo:RD-219`: the visual contract of `mx-time-picker` against
 * `md.comp.time-pickers`, and its geometry (T13). The looks of the hour and the
 * minute are `mx-scroll-field`'s, whose own rows read them.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import {
  centreOf,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
  srgb,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  createPicker,
  getHour,
  getMinute,
  getRadios,
  getSwitcher,
  part,
  readDrawnMiddles,
  ROW,
  type Attributes,
} from './time-picker.fixtures.ts';

const PAGE = 'https://m3.material.io/components/time-pickers/specs';

const inFigure = (value: number, figure: string) => ({
  value,
  source: `${PAGE}, ${figure}, read in the spec copy at release 2026-12-17_12-20-16`,
  reviewed: '2027-01-01',
  reason:
    'no token of `md.comp.time-pickers` gives it for the picker in the page',
});

const INLINE_FIGURE = 'the figure of "Inline time picker (input & scroll)"';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  /** The least height of the fields in 12 hours. */
  height: inFigure(140, INLINE_FIGURE),
  periodHeight: inFigure(40, INLINE_FIGURE),
  switchSize: inFigure(40, INLINE_FIGURE),
  target: {
    value: 48,
    source:
      'https://m3.material.io/components/time-pickers/accessibility, targets of 48dp, read in the spec copy at release 2026-12-17_12-20-16',
    reviewed: '2027-01-01',
    reason: 'no token gives the size of a press target',
  },
} as const;

const H12: Attributes = { lang: 'en-US', value: '07:30' };
const H24: Attributes = { lang: 'de', value: '07:30' };

/** A text starts at a whole pixel, so two of them can be one apart. */
const DRAWN_PIXEL = 1;

type Values = Readonly<Record<string, string | number>>;

async function resolve(
  tokens: readonly string[],
  contract = 'time-picker.inline',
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
  ['font-name', 'font-family'],
  ['font-size', 'font-size'],
  ['font-weight', 'font-weight'],
  ['font-tracking', 'letter-spacing'],
] as const;

async function expectType(
  element: Element,
  prefix: string,
  contract?: string,
): Promise<void> {
  const values = await resolve(
    TYPE.map(([name]) => `${prefix}.${name}`),
    contract,
  );
  const style = getComputedStyle(element);

  expect(TYPE.map(([, property]) => style.getPropertyValue(property))).toEqual(
    TYPE.map(([name, property]) =>
      resolveComputed(property, String(values[`${prefix}.${name}`])),
    ),
  );
}

const boxOf = (element: Element) => element.getBoundingClientRect();

/** AM and PM, as they are drawn. */
function getChoices(
  picker: TimePicker,
): readonly [am: HTMLElement, pm: HTMLElement] {
  const [am, pm] = picker.shadowRoot!.querySelectorAll<HTMLElement>('.choice');

  return [am!, pm!];
}

/** A state layer as a fill of one color. */
function layerOf(color: string | number, opacity: string | number): string {
  return resolveComputed(
    'background-image',
    `linear-gradient(color-mix(in srgb, ${color} ${Number(opacity) * 100}%, transparent) 0 0)`,
  );
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe('mx-time-picker sizes (T13)', () => {
  it('should place the fields, the periods and the switch in 12 hours', async () => {
    const values = await resolve([
      'scroll-field.container.width',
      'separator.width',
      'gap.fields-periods',
      'inline.period-selector.width',
      'period-selector.gap',
      'inline.gap.periods-input-toggle',
    ]);
    const picker = await createPicker(H12);
    picker.style.inlineSize = 'min-content';
    await nextFrame();
    const [hour, minute] = [getHour(picker), getMinute(picker)].map(boxOf);
    const [am, pm] = getChoices(picker).map(boxOf);
    const switcher = boxOf(getSwitcher(picker));

    expect({
      fields: [hour!.width, minute!.width, hour!.height, minute!.height],
      betweenFields: minute!.left - hour!.right,
      besideFields: am!.left - minute!.right,
      periods: [am!.width, pm!.width, am!.height, pm!.height],
      betweenPeriods: pm!.top - am!.bottom,
      aboveSwitch: switcher.top - pm!.bottom,
      switch: [switcher.width, switcher.height],
    }).toEqual({
      fields: [
        pixels(values['scroll-field.container.width']!),
        pixels(values['scroll-field.container.width']!),
        LITERALS.height.value,
        LITERALS.height.value,
      ],
      betweenFields: pixels(values['separator.width']!),
      besideFields: pixels(values['gap.fields-periods']!),
      periods: [
        pixels(values['inline.period-selector.width']!),
        pixels(values['inline.period-selector.width']!),
        LITERALS.periodHeight.value,
        LITERALS.periodHeight.value,
      ],
      betweenPeriods: pixels(values['period-selector.gap']!),
      aboveSwitch: pixels(values['inline.gap.periods-input-toggle']!),
      switch: [LITERALS.switchSize.value, LITERALS.switchSize.value],
    });
  });

  it('should be as high in 24 hours as the token, with the switch at the bottom', async () => {
    const values = await resolve([
      'scroll-field.container.width',
      'scroll-field.container.height',
    ]);
    const picker = await createPicker(H24);
    picker.style.inlineSize = 'min-content';
    await nextFrame();
    const [hour, minute] = [getHour(picker), getMinute(picker)].map(boxOf);

    expect([
      [hour!.width, hour!.height],
      [minute!.width, minute!.height],
      boxOf(getSwitcher(picker)).bottom,
    ]).toEqual([
      [
        pixels(values['scroll-field.container.width']!),
        pixels(values['scroll-field.container.height']!),
      ],
      [
        pixels(values['scroll-field.container.width']!),
        pixels(values['scroll-field.container.height']!),
      ],
      hour!.bottom,
    ]);
  });

  it.each([
    ['12', H12],
    ['24', H24],
  ])(
    'should share a wider container evenly between the fields in %s hours',
    async (_, attributes) => {
      const values = await resolve([
        'separator.width',
        'gap.fields-periods',
        'inline.period-selector.width',
      ]);
      const picker = await createPicker(attributes);
      picker.style.inlineSize = '500px';
      await nextFrame();
      const width =
        (500 -
          pixels(values['separator.width']!) -
          pixels(values['gap.fields-periods']!) -
          pixels(values['inline.period-selector.width']!)) /
        2;

      expect([
        boxOf(getHour(picker)).width,
        boxOf(getMinute(picker)).width,
      ]).toEqual([width, width]);
    },
  );

  it('should draw its least width in a narrower container', async () => {
    const values = await resolve(['gap.fields-periods']);
    const picker = await createPicker(H12);
    picker.style.inlineSize = '150px';
    await nextFrame();

    expect(
      boxOf(getChoices(picker)[0]).left - boxOf(getMinute(picker)).right,
    ).toBe(pixels(values['gap.fields-periods']!));
  });

  it('should give its fields the height that the page gives it', async () => {
    const picker = await createPicker(H12);
    picker.style.blockSize = '260px';
    await nextFrame();

    expect([
      boxOf(getHour(picker)).height,
      boxOf(getMinute(picker)).height,
    ]).toEqual([260, 260]);
  });

  it('should set the distance between two numbers of a field', async () => {
    const values = await resolve(['inline.scroll-field.items.gap']);
    const apart = (field: HTMLElement) => {
      const [first, second] = [
        ...field.shadowRoot!.querySelectorAll(
          '.scroller > :not([hidden], .chosen)',
        ),
      ]
        .map((number) => boxOf(number).top)
        .toSorted((a, b) => a - b);

      return second! - first!;
    };
    const picker = await createPicker(H12);
    const alone = document.createElement('mx-scroll-field');
    alone.max = 59;
    alone.loop = true;
    // The same field with no gap at all.
    alone.style.setProperty('--_items-gap', '0px');
    picker.after(alone);
    await nextFrame();
    await nextFrame();
    const gap = pixels(values['inline.scroll-field.items.gap']!);

    expect([
      apart(getHour(picker)) - apart(alone),
      apart(getMinute(picker)) - apart(alone),
    ]).toEqual([gap, gap]);
    alone.remove();
  });

  describe.each(['above', 'below', 'before', 'after'] as const)(
    'a press near the edge %s',
    (side) => {
      const reach = LITERALS.target.value / 2 - 1;
      const [dx, dy] = {
        above: [0, -reach],
        below: [0, reach],
        before: [-reach, 0],
        after: [reach, 0],
      }[side] as [number, number];

      async function pressBeside(element: Element): Promise<void> {
        const [x, y] = centreOf(element);
        await commands.pointerPress(x + dx, y + dy);
        await commands.pointerRelease();
        await nextFrame();
      }

      it.each([
        ['AM', 0, '19:30'],
        ['PM', 1, '07:30'],
      ] as const)('should choose %s', async (_, index, value) => {
        const picker = await createPicker({ ...H12, value });
        await pressBeside(getChoices(picker)[index]);

        expect(getRadios(picker)[index]!.checked).toBe(true);
      });

      it('should switch the mode', async () => {
        const picker = await createPicker(H12);
        await pressBeside(getSwitcher(picker));

        expect(getHour(picker).mode).toBe('input');
      });
    },
  );
});

describe('mx-time-picker periods (T13)', () => {
  /** AM is chosen. */
  const PERIODS = [
    ['selected', 0],
    ['unselected', 1],
  ] as const;

  it.each(PERIODS)(
    'should draw the %s period in its color and its type',
    async (kind, index) => {
      const prefix = `period-selector.${kind}`;
      const values = await resolve([
        `${prefix}.container.color`,
        `${prefix}.label-text.color`,
      ]);
      const choice = getChoices(await createPicker(H12))[index];

      expect([
        srgb(getComputedStyle(choice).backgroundColor),
        paintedColor(choice, 'color'),
      ]).toEqual([
        expectedColor(values[`${prefix}.container.color`]!),
        expectedColor(values[`${prefix}.label-text.color`]!),
      ]);
      await expectType(choice, `${prefix}.label-text.type`);
    },
  );

  // "States" of the specs page draws the other period as a circle, and with the
  // corners of the chosen one while it is pressed. The set has no token for it.
  it('should give the chosen and the pressed period the corners of the token, and the other one full ones', async () => {
    const values = await resolve(['inline.period-selector.selected.shape']);
    const picker = await createPicker(H12);
    const [am, pm] = getChoices(picker);
    const radiusOf = (choice: Element) => getComputedStyle(choice).borderRadius;
    const atRest = [am, pm].map(radiusOf);
    await commands.pointerPress(...centreOf(pm));
    await settleAnimations(picker);

    expect([...atRest, radiusOf(pm)]).toEqual([
      values['inline.period-selector.selected.shape'],
      `${boxOf(pm).height / 2}px`,
      values['inline.period-selector.selected.shape'],
    ]);
  });

  it('should move the corners with the fast spatial spring', async () => {
    const [am] = getChoices(await createPicker(H12));
    const style = getComputedStyle(am);

    expect([
      style.transitionProperty,
      style.transitionDuration,
      style.transitionTimingFunction,
    ]).toEqual([
      'border-radius',
      resolveComputed(
        'transition-duration',
        motionEffects['expressive.fast-spatial.duration'],
      ),
      resolveComputed(
        'transition-timing-function',
        motionEffects['expressive.fast-spatial'],
      ),
    ]);
  });

  // The set has no color for a state layer, and "States" draws it in the label's.
  it.each(PERIODS)(
    'should draw the state layers of the %s period in the color of its label',
    async (kind, index) => {
      const color = `period-selector.${kind}.label-text.color`;
      const values = await resolve([
        color,
        'hovered.state-layer.opacity',
        'pressed.state-layer.opacity',
      ]);
      const choice = getChoices(await createPicker(H12))[index];
      await userEvent.hover(choice);
      await nextFrame();
      const hovered = getComputedStyle(choice).backgroundImage;
      await commands.pointerPress(...centreOf(choice));
      await nextFrame();
      const wave = getComputedStyle(
        choice.querySelector('.ripple')!,
        '::after',
      );

      expect([
        hovered,
        srgb(wave.backgroundColor),
        Number(wave.opacity),
      ]).toEqual([
        layerOf(values[color]!, values['hovered.state-layer.opacity']!),
        expectedColor(values[color]!),
        Number(values['pressed.state-layer.opacity']),
      ]);
    },
  );

  it('should draw the indicator and the state layer of the keyboard focus', async () => {
    const values = await resolve([
      'focused.indicator.color',
      'focused.indicator.thickness',
      'focused.indicator.outline.offset',
      'focused.state-layer.opacity',
      'period-selector.selected.label-text.color',
    ]);
    const picker = await createPicker(H12);
    getMinute(picker).focus();
    await userEvent.keyboard(TAB);
    await nextFrame();
    const style = getComputedStyle(getChoices(picker)[0]);

    expect([
      srgb(style.outlineColor),
      style.outlineWidth,
      style.outlineOffset,
      style.backgroundImage,
    ]).toEqual([
      expectedColor(values['focused.indicator.color']!),
      values['focused.indicator.thickness'],
      values['focused.indicator.outline.offset'],
      layerOf(
        values['period-selector.selected.label-text.color']!,
        values['focused.state-layer.opacity']!,
      ),
    ]);
  });
});

describe('mx-time-picker texts (T13)', () => {
  const SUPPORT = 'time-picker.support';

  async function createSupported(
    attributes: Attributes = {},
  ): Promise<TimePicker> {
    const picker = await createPicker({ ...H12, ...attributes });
    picker.innerHTML = '<span slot="support">Every weekday</span>';
    await nextFrame();

    return picker;
  }

  it('should draw the separator', async () => {
    const values = await resolve(['separator.color']);
    const separator = part(await createPicker(H12), '.separator');

    expect(paintedColor(separator, 'color')).toEqual(
      expectedColor(values['separator.color']!),
    );
    await expectType(separator, 'separator.label-text.type');
  });

  it.each(
    [
      { clock: '12', lang: 'en-US' },
      { clock: '24', lang: 'de' },
    ].flatMap(({ clock, lang }) =>
      ['scroll', 'input'].map((mode) => ({ clock, lang, mode })),
    ),
  )(
    'should draw the dots of the separator in the middle of the digits in $clock hours in $mode',
    async ({ lang, mode }) => {
      const { hour, separator, minute } = await readDrawnMiddles(
        await createPicker({ lang, value: '11:11', mode }),
        ROW / 2,
      );

      expect(Math.abs(separator - hour)).toBeLessThanOrEqual(DRAWN_PIXEL);
      expect(Math.abs(separator - minute)).toBeLessThanOrEqual(DRAWN_PIXEL);
    },
  );

  it('should draw the support text as a text field does, below the fields', async () => {
    const values = await resolve(
      [
        'supporting-text.color',
        'supporting-text.padding.horizontal',
        'gap.container-supporting-text',
      ],
      SUPPORT,
    );
    const picker = await createSupported();
    const text = picker.querySelector('span')!;

    expect([
      paintedColor(text, 'color'),
      boxOf(text).left - boxOf(picker).left,
      boxOf(part(picker, '.support')).top - boxOf(getHour(picker)).bottom,
    ]).toEqual([
      expectedColor(values['supporting-text.color']!),
      pixels(values['supporting-text.padding.horizontal']!),
      pixels(values['gap.container-supporting-text']!),
    ]);
    await expectType(text, 'supporting-text.type', SUPPORT);
  });

  it('should take no space for a support text that the page doesn’t give', async () => {
    const picker = await createPicker(H12);

    expect(boxOf(picker).bottom).toBe(boxOf(getHour(picker)).bottom);
  });

  it('should draw the support text of an error in its color', async () => {
    const values = await resolve(['error.supporting-text.color'], SUPPORT);
    const picker = await createSupported({ error: '' });

    expect(paintedColor(picker.querySelector('span')!, 'color')).toEqual(
      expectedColor(values['error.supporting-text.color']!),
    );
  });

  // "States" draws the disabled state with no number, so the opacity is that of
  // the scroll field's numbers beside it.
  it('should draw the disabled texts and periods at the opacity of a disabled number', async () => {
    const { values: opacities } = await commands.resolveMaterialTokens({
      tokens: ['md.comp.scroll-field.item.disabled.opacity'],
    });
    const opacity = opacities['md.comp.scroll-field.item.disabled.opacity']!;
    const values = await resolve([
      'separator.color',
      'period-selector.selected.label-text.color',
      'period-selector.unselected.label-text.color',
    ]);
    const support = await resolve(['supporting-text.color'], SUPPORT);
    const picker = await createSupported({ disabled: '' });
    const [am, pm] = getChoices(picker);

    expect(
      [part(picker, '.separator'), am, pm, picker.querySelector('span')!].map(
        (element) => paintedColor(element, 'color'),
      ),
    ).toEqual([
      expectedColor(values['separator.color']!, opacity),
      expectedColor(
        values['period-selector.selected.label-text.color']!,
        opacity,
      ),
      expectedColor(
        values['period-selector.unselected.label-text.color']!,
        opacity,
      ),
      expectedColor(support['supporting-text.color']!, opacity),
    ]);
  });
});
