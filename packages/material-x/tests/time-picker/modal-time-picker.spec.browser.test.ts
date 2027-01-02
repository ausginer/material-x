/**
 * `repo:RD-219`: the visual contract of `mx-modal-time-picker` with the scroll
 * fields against `md.comp.time-pickers`, and its geometry (T13). The looks of
 * the hour and the minute are `mx-scroll-field`'s, and those that the two
 * pickers share are read in `time-picker.spec.browser.test.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import {
  centreOf,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import {
  createModalPicker,
  nativeButton,
  open,
  openModalPicker as openPicker,
  type Picker,
  type PickerOptions,
} from './modal-time-picker.fixtures.ts';
import { getHour, getMinute, getRadios, part } from './time-picker.fixtures.ts';

const PAGE = 'https://m3.material.io/components/time-pickers';

const inFigure = (value: number) => ({
  value,
  source: `${PAGE}/specs, the figure of "Modal time picker (input & scroll)", read in the spec copy at release 2026-12-17_12-20-16`,
  reviewed: '2027-01-01',
  reason: 'no token of `md.comp.time-pickers` gives it',
});

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  width: inFigure(304),
  height: inFigure(200),
  periodHeight: inFigure(56),
  /** The place of the switch, whose button is 40px. */
  switchPlace: inFigure(48),
  switchSize: {
    value: 40,
    source: `${PAGE}/specs, the figure of "Inline time picker (input & scroll)", read in the spec copy at release 2026-12-17_12-20-16`,
    reviewed: '2027-01-01',
    reason: 'no token of `md.comp.time-pickers` gives the size of the switch',
  },
  target: {
    value: 48,
    source: `${PAGE}/accessibility, targets of 48dp, read in the spec copy at release 2026-12-17_12-20-16`,
    reviewed: '2027-01-01',
    reason: 'no token gives the size of a press target',
  },
  scrimOpacity: {
    value: 0.32,
    source: 'repo:RD-159 property 6: the scrim of the dialog layer',
    reviewed: '2027-01-01',
    reason:
      'no page of the spec copy states the scrim’s opacity, and no set of the store has one',
  },
} as const;

type Values = Readonly<Record<string, string | number>>;

async function resolve(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract: 'time-picker.modal',
    state: 'default',
    tokens,
  });

  return values;
}

/** An open picker with the scroll fields, unless `mode` is given. */
const openModalPicker = async ({
  attributes,
  ...options
}: PickerOptions = {}): Promise<Picker> =>
  await openPicker({
    ...options,
    attributes: { mode: 'scroll', ...attributes },
  });

const boxOf = (element: Element) => element.getBoundingClientRect();

/** AM and PM, as they are drawn. */
function getChoices({ host }: Picker): readonly [am: Element, pm: Element] {
  const [am, pm] = host.shadowRoot!.querySelectorAll('.choice');

  return [am!, pm!];
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await page.viewport(1280, 720);
});

describe('The sizes (T13)', () => {
  it.each(['scroll', 'input'])(
    'should be 304 by 200px in 12 hours, in the middle of the window, in %s',
    async (mode) => {
      const { dialog } = await openModalPicker({
        attributes: { mode },
        window: [800, 600],
      });
      const { left, top, width, height } = boxOf(dialog);

      expect([left, top, width, height]).toEqual([
        (800 - LITERALS.width.value) / 2,
        (600 - LITERALS.height.value) / 2,
        LITERALS.width.value,
        LITERALS.height.value,
      ]);
    },
  );

  it.each(['ltr', 'rtl'] as const)(
    'should place its parts by the tokens, in %s',
    async (dir) => {
      const values = await resolve([
        'padding.horizontal',
        'padding.vertical',
        'scroll-field.container.width',
        'scroll-field.container.height',
        'separator.width',
        'gap.fields-periods',
        'gap.actions',
        'modal.period-selector.width',
        'period-selector.gap',
      ]);
      const size = (token: string) => pixels(values[token]!);
      const picker = await openModalPicker({ attributes: { dir } });
      const { host } = picker;
      const isLeftToRight = dir === 'ltr';
      const dialog = boxOf(picker.dialog);
      const [hour, minute] = [getHour(host), getMinute(host)].map(boxOf);
      const [am, pm] = getChoices(picker).map(boxOf);
      const switcher = boxOf(nativeButton(picker, '.switch'));
      const confirm = boxOf(nativeButton(picker, '.confirm'));
      /** From the start edge of the dialog, and from its end edge. */
      const fromStart = (box: DOMRect) =>
        isLeftToRight ? box.left - dialog.left : dialog.right - box.right;
      const fromEnd = (box: DOMRect) =>
        isLeftToRight ? dialog.right - box.right : box.left - dialog.left;
      const aroundSwitch =
        (LITERALS.switchPlace.value - LITERALS.switchSize.value) / 2;

      expect({
        fields: [hour!.width, minute!.width, hour!.height, minute!.height],
        start: fromStart(isLeftToRight ? hour! : minute!),
        top: hour!.top - dialog.top,
        betweenFields: minute!.left - hour!.right,
        besideFields: isLeftToRight
          ? am!.left - minute!.right
          : hour!.left - am!.right,
        periods: [am!.width, pm!.width, am!.height, pm!.height],
        betweenPeriods: pm!.top - am!.bottom,
        end: [fromEnd(am!), fromEnd(confirm)],
        switch: [switcher.width, switcher.height, fromStart(switcher)],
        aboveSwitch: switcher.top - hour!.bottom,
        belowSwitch: dialog.bottom - switcher.bottom,
      }).toEqual({
        fields: [
          size('scroll-field.container.width'),
          size('scroll-field.container.width'),
          size('scroll-field.container.height'),
          size('scroll-field.container.height'),
        ],
        start: size('padding.horizontal'),
        top: size('padding.vertical'),
        betweenFields: size('separator.width'),
        besideFields: size('gap.fields-periods'),
        periods: [
          size('modal.period-selector.width'),
          size('modal.period-selector.width'),
          LITERALS.periodHeight.value,
          LITERALS.periodHeight.value,
        ],
        betweenPeriods: size('period-selector.gap'),
        end: [
          size('padding.horizontal'),
          // Firefox gives the edges of a button that follows a text as floats.
          expect.closeTo(size('padding.horizontal'), 3),
        ],
        switch: [
          LITERALS.switchSize.value,
          LITERALS.switchSize.value,
          size('padding.horizontal') + aroundSwitch,
        ],
        aboveSwitch: size('gap.actions') + aroundSwitch,
        belowSwitch: size('padding.vertical') + aroundSwitch,
      });
    },
  );

  it('should be narrower in 24 hours by the periods and the gap beside them', async () => {
    const values = await resolve([
      'modal.period-selector.width',
      'gap.fields-periods',
    ]);
    const { dialog } = await openModalPicker({ attributes: { lang: 'de' } });

    expect([boxOf(dialog).width, boxOf(dialog).height]).toEqual([
      LITERALS.width.value -
        pixels(values['modal.period-selector.width']!) -
        pixels(values['gap.fields-periods']!),
      LITERALS.height.value,
    ]);
  });

  it('should be as wide as long texts of the buttons need, with even fields', async () => {
    const picker = await openModalPicker({
      attributes: { lang: 'de' },
      texts: { cancel: 'Отменить изменения', confirm: 'Подтвердить' },
    });
    const [cancel, confirm] = ['.cancel', '.confirm'].map((button) =>
      boxOf(nativeButton(picker, button)),
    );

    expect(boxOf(picker.dialog).width).toBeGreaterThan(LITERALS.width.value);
    expect(cancel!.top).toBe(confirm!.top);
    expect(boxOf(getHour(picker.host)).width).toBeCloseTo(
      boxOf(getMinute(picker.host)).width,
      1,
    );
  });

  it('should put the confirm action above the other one in a window too narrow for both', async () => {
    const picker = await openModalPicker({
      texts: { cancel: 'Отменить изменения', confirm: 'Подтвердить выбор' },
      window: [320, 640],
    });
    const [cancel, confirm] = ['.cancel', '.confirm'].map((button) =>
      boxOf(nativeButton(picker, button)),
    );

    expect(cancel!.top).toBeGreaterThanOrEqual(confirm!.bottom);
    expect(picker.dialog.scrollWidth).toBe(picker.dialog.clientWidth);
  });

  it('should make AM and PM as wide as the longer text needs, wider than the token', async () => {
    const values = await resolve(['modal.period-selector.width']);
    const picker = await openModalPicker({
      attributes: { lang: 'lt', hourcycle: 'h12' },
    });
    const choices = getChoices(picker);
    const [am, pm] = choices.map(boxOf);

    expect(am!.width).toBe(pm!.width);
    expect(am!.width).toBeGreaterThan(
      pixels(values['modal.period-selector.width']!),
    );
    expect(
      choices.map((choice) => choice.scrollWidth <= choice.clientWidth),
    ).toEqual([true, true]);
  });

  it('should scroll in a window that is too small for it', async () => {
    const { dialog } = await openModalPicker({ window: [280, 160] });
    const { width, height } = boxOf(dialog);
    dialog.scrollTo({ left: 1000, top: 1000, behavior: 'instant' });

    expect([width, height]).toEqual([280, 160]);
    expect([dialog.scrollLeft > 0, dialog.scrollTop > 0]).toEqual([true, true]);
  });

  it.each([
    ['above', 0, -1],
    ['below', 0, 1],
    ['before', -1, 0],
    ['after', 1, 0],
  ] as const)(
    'should switch the mode at a press near the edge %s of its target',
    async (_, x, y) => {
      const reach = LITERALS.target.value / 2 - 1;
      const picker = await openModalPicker();
      const [left, top] = centreOf(nativeButton(picker, '.switch'));
      await commands.pointerPress(left + x * reach, top + y * reach);
      await commands.pointerRelease();
      await nextFrame();

      expect(getHour(picker.host).mode).toBe('input');
    },
  );

  it('should give AM and PM the whole of their boxes as targets', async () => {
    const picker = await openModalPicker();

    for (const [index, choice] of [
      ...getChoices(picker).entries(),
    ].toReversed()) {
      const { left, top, width, height } = boxOf(choice);
      // oxlint-disable-next-line no-await-in-loop -- one press after another
      await commands.pointerPress(left + width / 2, top + height - 1);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await commands.pointerRelease();

      expect([
        width >= LITERALS.target.value,
        height >= LITERALS.target.value,
        getRadios(picker.host)[index]!.checked,
      ]).toEqual([true, true, true]);
    }
  });
});

describe('The look (T13)', () => {
  it('should draw the container’s color, shape and shadow', async () => {
    const values = await resolve([
      'modal.container.color',
      'modal.container.shape',
      'container.elevation',
    ]);
    const { dialog } = await openModalPicker();
    const style = getComputedStyle(dialog);
    const [, penumbra] = [
      ...style.boxShadow.matchAll(/\) (-?[\d.]+)px (-?[\d.]+)px/gu),
    ];

    expect([
      srgb(style.backgroundColor),
      style.borderRadius,
      Number(penumbra![2]),
    ]).toEqual([
      expectedColor(values['modal.container.color']!),
      resolveComputed('border-radius', String(values['modal.container.shape'])),
      // The penumbra is offset by 0.75px for each level.
      Number(values['container.elevation']) * 0.75,
    ]);
  });

  it('should draw the scrim in the page’s --md-sys-color-scrim at its opacity', async () => {
    const picker = await createModalPicker();
    picker.host.style.setProperty('--md-sys-color-scrim', 'rgb(10 20 30)');
    await open(picker);

    expect(
      srgb(getComputedStyle(picker.layer, '::backdrop').backgroundColor),
    ).toEqual([10, 20, 30, expect.closeTo(LITERALS.scrimOpacity.value, 2)]);
  });

  it('should draw the periods and the separator in their colors, with the corners of the modal picker', async () => {
    const values = await resolve([
      'period-selector.selected.container.color',
      'period-selector.selected.label-text.color',
      'period-selector.unselected.container.color',
      'period-selector.unselected.label-text.color',
      'modal.period-selector.selected.shape',
      'separator.color',
    ]);
    const picker = await openModalPicker();
    const [am, pm] = getChoices(picker);
    const read = (choice: Element) => [
      srgb(getComputedStyle(choice).backgroundColor),
      paintedColor(choice, 'color'),
      getComputedStyle(choice).borderRadius,
    ];

    expect([
      read(am),
      read(pm),
      paintedColor(part(picker.host, '.separator'), 'color'),
    ]).toEqual([
      [
        expectedColor(values['period-selector.selected.container.color']!),
        expectedColor(values['period-selector.selected.label-text.color']!),
        values['modal.period-selector.selected.shape'],
      ],
      [
        expectedColor(values['period-selector.unselected.container.color']!),
        expectedColor(values['period-selector.unselected.label-text.color']!),
        // `modal.period-selector.unselected.shape` is a full corner.
        `${LITERALS.periodHeight.value / 2}px`,
      ],
      expectedColor(values['separator.color']!),
    ]);
  });
});
