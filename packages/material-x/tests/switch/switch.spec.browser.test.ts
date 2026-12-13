/**
 * The switch's visual contract. Each row compares a part of the drawn switch
 * with the token of `md.comp.switch` that the package selects, through the
 * package's `effective`, in each selection and state. The handle's motion
 * compares with tproc's motion table. The press target's size compares with a
 * literal, `PRESS_TARGET_SIZE`.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame, pixels, resolveComputed, srgb } from '../browser.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

/**
 * The press target's least size in each axis, in px.
 *
 * source: `repo:RD-93` property 8.1, on the switch spec page's measurements
 *   table, which gives a 48dp target.
 * reviewed: 2026-12-02
 * reason: no token of `md.comp.switch` gives the target's size.
 */
const PRESS_TARGET_SIZE = 48;

const SELECTIONS = ['unselected', 'selected'] as const;
type Selection = (typeof SELECTIONS)[number];

const STATES = [
  'enabled',
  'hovered',
  'focused',
  'pressed',
  'disabled',
] as const;
type State = (typeof STATES)[number];

/** The token path's state segment of each interaction state. */
const STATE_SEGMENT: Readonly<Record<State, string>> = {
  enabled: '',
  hovered: 'hover.',
  focused: 'focus.',
  pressed: 'pressed.',
  disabled: '',
};

type Values = Readonly<Record<string, string | number>>;

async function resolveTokens(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract: 'switch',
    state: 'default',
    tokens,
  });

  return values;
}

const ICONS =
  '<mx-icon slot="selected-icon">check</mx-icon><mx-icon slot="unselected-icon">close</mx-icon>';

/** A switch after a button, which `Tab` moves focus from. */
function createSwitch(selection: Selection, withIcons = true): Switch {
  const before = document.createElement('button');
  const element = document.createElement('mx-switch');
  element.setAttribute('aria-label', 'Wi-Fi');
  element.style.margin = '24px';
  element.toggleAttribute('checked', selection === 'selected');

  if (withIcons) {
    element.innerHTML = ICONS;
  }

  document.body.append(before, element);
  before.focus();

  return element;
}

/**
 * Finishes the handle's transitions and the press's spring on the host, so the
 * handle's place and size are final.
 */
function settle(element: Switch): void {
  for (const animation of element.getAnimations()) {
    animation.finish();
  }

  for (const animation of element.shadowRoot!.getAnimations()) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    }
  }
}

async function enter(element: Switch, state: State): Promise<void> {
  await nextFrame();

  if (state === 'hovered') {
    await userEvent.hover(element);
  } else if (state === 'focused') {
    await userEvent.keyboard(TAB);
  } else if (state === 'pressed') {
    const { left, top, width, height } = element.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
  } else if (state === 'disabled') {
    element.disabled = true;
  }

  await nextFrame();
  settle(element);
}

async function createIn(
  selection: Selection,
  state: State,
  withIcons = true,
): Promise<Switch> {
  const element = createSwitch(selection, withIcons);
  await enter(element, state);
  return element;
}

afterEach(async () => {
  // A row that fails mid-press leaves the button down.
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

function handleOf(element: Switch): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.handle')!;
}

function rippleOf(element: Switch): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
}

function iconOf(element: Switch, selection: Selection): HTMLElement {
  return element.querySelector<HTMLElement>(`[slot=${selection}-icon]`)!;
}

/** A colour as sRGB channels, its alpha rounded to two places. */
function rounded(channels: readonly number[]): readonly number[] {
  return [...channels.slice(0, 3), Math.round(channels[3]! * 100) / 100];
}

/** A colour token at an opacity, resolved in the document. */
function expectedColor(
  color: string | number,
  opacity: string | number = 1,
): readonly number[] {
  const channels = srgb(resolveComputed('color', String(color)));

  return rounded([...channels.slice(0, 3), channels[3]! * Number(opacity)]);
}

function drawnColor(computed: string): readonly number[] {
  return rounded(srgb(computed));
}

/** The colour a part paints: its background at its own opacity. */
function paintedColor(style: CSSStyleDeclaration): readonly number[] {
  const channels = srgb(style.backgroundColor);

  return rounded([
    ...channels.slice(0, 3),
    channels[3]! * Number(style.opacity),
  ]);
}

/** The inset outline, from the host's `box-shadow`: its colour and width. */
function outlineOf(element: Switch): Readonly<{
  color: readonly number[];
  width: number;
}> {
  const shadow = getComputedStyle(element).boxShadow;
  const color = /^(rgba?\([^)]*\)|color\([^)]*\))/u.exec(shadow)![1]!;
  const lengths = shadow.slice(color.length).match(/-?[\d.]+px/gu)!;

  return { color: drawnColor(color), width: parseFloat(lengths[3]!) };
}

/** The token of a part's colour in a selection and state. */
function colorToken(part: string, selection: Selection, state: State): string {
  return state === 'disabled'
    ? `disabled.${selection}.${part}.color`
    : `${selection}.${STATE_SEGMENT[state]}${part}.color`;
}

describe('mx-switch track contract', () => {
  it('should be the track’s width and height', async () => {
    const values = await resolveTokens(['track.width', 'track.height']);
    const { width, height } =
      createSwitch('unselected').getBoundingClientRect();

    expect([width, height]).toStrictEqual([
      pixels(values['track.width']!),
      pixels(values['track.height']!),
    ]);
  });

  // `track.shape` is full: half the rendered block size.
  it('should round the track fully', () => {
    const element = createSwitch('unselected');
    const radius = getComputedStyle(element).borderStartStartRadius;

    expect(parseFloat(radius)).toBe(element.getBoundingClientRect().height / 2);
  });

  it('should draw the unselected outline at its width', async () => {
    const values = await resolveTokens(['track.outline.width']);

    expect(outlineOf(createSwitch('unselected')).width).toBe(
      pixels(values['track.outline.width']!),
    );
  });

  it.each(
    SELECTIONS.flatMap((selection) =>
      STATES.map((state) => [selection, state] as const),
    ),
  )('should fill the %s track in its %s colour', async (selection, state) => {
    const token = colorToken('track', selection, state);
    const values = await resolveTokens([token, 'disabled.track.opacity']);
    const element = await createIn(selection, state);

    expect(drawnColor(getComputedStyle(element).backgroundColor)).toStrictEqual(
      expectedColor(
        values[token]!,
        state === 'disabled' ? values['disabled.track.opacity'] : 1,
      ),
    );
  });

  it.each(STATES)(
    'should outline the unselected track in its %s outline colour',
    async (state) => {
      const token =
        state === 'disabled'
          ? 'disabled.unselected.track.outline.color'
          : `unselected.${STATE_SEGMENT[state]}track.outline.color`;
      const values = await resolveTokens([token, 'disabled.track.opacity']);
      const element = await createIn('unselected', state);

      expect(outlineOf(element).color).toStrictEqual(
        expectedColor(
          values[token]!,
          state === 'disabled' ? values['disabled.track.opacity'] : 1,
        ),
      );
    },
  );

  it.each(STATES)(
    'should draw no outline on the selected track while %s',
    async (state) => {
      const element = await createIn('selected', state);

      expect(outlineOf(element).color[3]).toBe(0);
    },
  );
});

describe('mx-switch handle contract', () => {
  it.each(
    SELECTIONS.flatMap((selection) =>
      STATES.map((state) => [selection, state] as const),
    ),
  )('should fill the %s handle in its %s colour', async (selection, state) => {
    const token = colorToken('handle', selection, state);
    const opacity = `disabled.${selection}.handle.opacity`;
    const values = await resolveTokens([token, opacity]);
    const element = await createIn(selection, state);

    expect(
      drawnColor(
        getComputedStyle(handleOf(element), '::before').backgroundColor,
      ),
    ).toStrictEqual(
      expectedColor(values[token]!, state === 'disabled' ? values[opacity] : 1),
    );
  });

  const SIZES: ReadonlyArray<
    readonly [string, Selection, State, boolean, string]
  > = [
    [
      'unselected without an icon',
      'unselected',
      'enabled',
      false,
      'unselected',
    ],
    ['unselected with an icon', 'unselected', 'enabled', true, 'with-icon'],
    ['selected without an icon', 'selected', 'enabled', false, 'selected'],
    ['selected with an icon', 'selected', 'enabled', true, 'selected'],
    ['unselected and pressed', 'unselected', 'pressed', false, 'pressed'],
    ['selected and pressed', 'selected', 'pressed', true, 'pressed'],
  ];

  it.each(SIZES)(
    'should size the handle %s',
    async (_, selection, state, withIcons, prefix) => {
      const values = await resolveTokens([
        `${prefix}.handle.width`,
        `${prefix}.handle.height`,
      ]);
      const element = await createIn(selection, state, withIcons);
      const style = getComputedStyle(handleOf(element), '::before');

      expect([
        parseFloat(style.inlineSize),
        parseFloat(style.blockSize),
      ]).toStrictEqual([
        pixels(values[`${prefix}.handle.width`]!),
        pixels(values[`${prefix}.handle.height`]!),
      ]);
    },
  );

  // A press is also `Space` held on the focused switch (`RD-93` property 7).
  it.each(
    SELECTIONS.flatMap((selection) =>
      [false, true].map((withIcons) => [selection, withIcons] as const),
    ),
  )(
    'should size the %s handle pressed while Space is held, with an icon: %s',
    async (selection, withIcons) => {
      const values = await resolveTokens([
        'pressed.handle.width',
        'pressed.handle.height',
      ]);
      const element = createSwitch(selection, withIcons);

      element.focus();
      await userEvent.keyboard('{Space>}');
      await nextFrame();
      settle(element);
      const style = getComputedStyle(handleOf(element), '::before');
      const size = [parseFloat(style.inlineSize), parseFloat(style.blockSize)];
      await userEvent.keyboard('{/Space}');

      expect(size).toStrictEqual([
        pixels(values['pressed.handle.width']!),
        pixels(values['pressed.handle.height']!),
      ]);
    },
  );

  // `handle.shape` is full: a circle on the square handle.
  it('should round the handle fully', () => {
    const style = getComputedStyle(
      handleOf(createSwitch('unselected')),
      '::before',
    );

    expect([style.borderStartStartRadius, style.inlineSize]).toStrictEqual([
      '50%',
      style.blockSize,
    ]);
  });
});

describe('mx-switch icon contract', () => {
  it.each(
    SELECTIONS.flatMap((selection) =>
      STATES.map((state) => [selection, state] as const),
    ),
  )('should colour the %s icon in its %s colour', async (selection, state) => {
    const token = colorToken('icon', selection, state);
    const opacity = `disabled.${selection}.icon.opacity`;
    const values = await resolveTokens([token, opacity]);
    const element = await createIn(selection, state);

    expect(
      drawnColor(getComputedStyle(iconOf(element, selection)).color),
    ).toStrictEqual(
      expectedColor(values[token]!, state === 'disabled' ? values[opacity] : 1),
    );
  });

  it.each(SELECTIONS)('should size the %s icon', async (selection) => {
    const token = `${selection}.icon.size`;
    const values = await resolveTokens([token]);
    const element = await createIn(selection, 'enabled');
    const { width, height } = iconOf(
      element,
      selection,
    ).getBoundingClientRect();

    expect([width, height]).toStrictEqual([
      pixels(values[token]!),
      pixels(values[token]!),
    ]);
  });

  it.each(SELECTIONS)(
    'should centre the %s icon on the handle',
    async (selection) => {
      const element = await createIn(selection, 'enabled');
      const icon = iconOf(element, selection).getBoundingClientRect();
      const handle = handleOf(element).getBoundingClientRect();

      expect([
        icon.left + icon.width / 2,
        icon.top + icon.height / 2,
      ]).toStrictEqual([
        handle.left + handle.width / 2,
        handle.top + handle.height / 2,
      ]);
    },
  );
});

describe('mx-switch state layer contract', () => {
  it('should be a circle of its size', async () => {
    const values = await resolveTokens(['state-layer.size']);
    const handle = handleOf(createSwitch('unselected'));
    const { width, height } = handle.getBoundingClientRect();

    expect([
      width,
      height,
      getComputedStyle(handle).borderStartStartRadius,
    ]).toStrictEqual([
      pixels(values['state-layer.size']!),
      pixels(values['state-layer.size']!),
      '50%',
    ]);
  });

  it.each(
    SELECTIONS.flatMap((selection) =>
      (['hovered', 'focused'] as const).map(
        (state) => [selection, state] as const,
      ),
    ),
  )('should draw the %s %s state layer', async (selection, state) => {
    const prefix = `${selection}.${STATE_SEGMENT[state]}state-layer`;
    const values = await resolveTokens([
      `${prefix}.color`,
      `${prefix}.opacity`,
    ]);
    const element = await createIn(selection, state);

    expect(
      paintedColor(getComputedStyle(rippleOf(element), '::before')),
    ).toStrictEqual(
      expectedColor(values[`${prefix}.color`]!, values[`${prefix}.opacity`]),
    );
  });

  it.each(SELECTIONS)(
    'should draw the %s press wave in the pressed state layer',
    async (selection) => {
      const prefix = `${selection}.pressed.state-layer`;
      const values = await resolveTokens([
        `${prefix}.color`,
        `${prefix}.opacity`,
      ]);
      const element = await createIn(selection, 'enabled');

      expect(
        paintedColor(getComputedStyle(rippleOf(element), '::after')),
      ).toStrictEqual(
        expectedColor(values[`${prefix}.color`]!, values[`${prefix}.opacity`]),
      );
    },
  );

  it.each(SELECTIONS)(
    'should draw no state layer on a disabled %s switch',
    async (selection) => {
      const element = await createIn(selection, 'disabled');

      expect(getComputedStyle(rippleOf(element)).display).toBe('none');
    },
  );
});

describe('mx-switch focus indicator contract', () => {
  it('should outline the focused track by the indicator’s thickness, colour and offset', async () => {
    const tokens = [
      'focus.indicator.thickness',
      'focus.indicator.color',
      'focus.indicator.offset',
    ];
    const values = await resolveTokens(tokens);
    const style = getComputedStyle(await createIn('unselected', 'focused'));

    expect([
      style.outlineStyle,
      style.outlineWidth,
      drawnColor(style.outlineColor),
      style.outlineOffset,
    ]).toStrictEqual([
      'solid',
      values['focus.indicator.thickness'],
      expectedColor(values['focus.indicator.color']!),
      values['focus.indicator.offset'],
    ]);
  });

  // SW-T10 (`RD-93` property 12). Playwright emulates forced colours in
  // Chromium and Firefox, not WebKit. The switch connects first: WebKit keeps
  // a shared sheet's media result when no connected shadow root uses it.
  it.skipIf(server.browser === 'webkit' || server.provider !== 'playwright')(
    'should outline the focused track in Highlight in forced colours',
    async () => {
      const element = createSwitch('unselected');
      await commands.emulateForcedColors(true);

      try {
        await enter(element, 'focused');

        expect(getComputedStyle(element).outlineColor).toBe(
          resolveComputed('color', 'Highlight'),
        );
      } finally {
        await commands.emulateForcedColors(false);
      }
    },
  );

  it('should draw no outline while focused by a pointer', async () => {
    const element = createSwitch('unselected');

    await userEvent.click(element);

    expect(getComputedStyle(element).outlineStyle).toBe('none');
  });
});

describe('mx-switch motion contract', () => {
  it('should move the handle on the fast spatial curve and duration', () => {
    const style = getComputedStyle(handleOf(createSwitch('unselected')));

    expect([
      style.transitionTimingFunction,
      style.transitionDuration,
    ]).toStrictEqual([
      resolveComputed(
        'transition-timing-function',
        motionEffects['expressive.fast-spatial'],
      ),
      resolveComputed(
        'transition-duration',
        motionEffects['expressive.fast-spatial.duration'],
      ),
    ]);
  });
});

describe('mx-switch press target contract', () => {
  it('should take presses in a box of the target size across the track’s block axis and the track’s width', async () => {
    const values = await resolveTokens(['track.width']);
    const element = createSwitch('unselected');
    const target = element
      .shadowRoot!.querySelector('.press-target')!
      .getBoundingClientRect();
    const track = element.getBoundingClientRect();

    expect([
      target.width,
      target.height,
      target.top + target.height / 2,
    ]).toStrictEqual([
      Math.max(pixels(values['track.width']!), PRESS_TARGET_SIZE),
      PRESS_TARGET_SIZE,
      track.top + track.height / 2,
    ]);
  });
});
