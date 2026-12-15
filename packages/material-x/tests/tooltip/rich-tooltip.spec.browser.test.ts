/**
 * `repo:RD-155`: `mx-rich-tooltip`'s visual contract, rows T2, T3, T4's rich
 * row and T7 of `.plan/tooltip-1/tooltip-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server } from 'vitest/browser';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  resolveComputed,
  settleAnimations,
} from '../browser.ts';
import {
  actionsOf,
  boxOf,
  createRichTooltip,
  isMisplacedByFirefox,
  popoverOf,
  tab,
  tabOnto,
  type RichOptions,
  type RichTooltipElement,
} from './tooltip.fixtures.ts';

const SPECS = 'https://m3.material.io/components/tooltips/specs';
const COMPOSE =
  'androidx-main 601f27cca030, compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Tooltip.kt';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  padding: {
    value: { top: 12, inline: 16, bottom: 12, bottomWithAction: 8 },
    source: `${SPECS}, Rich tooltip measurements: Top padding 12dp, Bottom padding 8dp, Left and right padding 16dp; figure specs-7, configurations 3 and 4: 12dp below the supporting text without actions`,
    reviewed: '2026-12-10',
    reason: 'no token of md.comp.rich-tooltip gives the container’s padding',
  },
  spaces: {
    value: { subheadText: 4, textActions: 12, actions: 0 },
    source: `${SPECS}, figure specs-6: 4dp between the subhead and the supporting text, 12dp between the supporting text and the action; figure specs-7, configurations 1 and 5: the labels 16dp from the edge and 33dp apart, so the text buttons' boxes touch`,
    reviewed: '2026-12-10',
    reason:
      'no token of md.comp.rich-tooltip gives the spaces between its parts',
  },
  maxWidth: {
    value: 320,
    source: `${COMPOSE}: richTooltipMaxWidth = 320.dp`,
    reviewed: '2026-12-10',
    reason: 'no token of md.comp.rich-tooltip gives the container’s width',
  },
  gap: {
    value: 4,
    source: `${COMPOSE}: SpacingBetweenTooltipAndAnchor = 4.dp`,
    reviewed: '2026-12-10',
    reason:
      'md.comp.rich-tooltip has no gap token, and the page states no distance',
  },
} as const;

/** The supporting text of figure `specs-7`, which wraps at 320px. */
const TEXT =
  'Rich tooltips bring attention to a particular element of feature that warrants a person’s focus.';

/** Figure `specs-7`'s configurations: a subhead or none, and 0 to 2 actions. */
const CONFIGURATIONS = [
  ['1: subhead, text, two actions', 'Rich tooltip', ['Action', 'Action']],
  ['2: subhead, text, one action', 'Rich tooltip', ['Action']],
  ['3: subhead and text', 'Rich tooltip', []],
  ['4: text and one action', null, ['Action']],
  ['5: text and two actions', null, ['Action', 'Action']],
] as const;

const ACTION = 'md.comp.rich-tooltip.action';

type Values = Readonly<Record<string, string | number>>;

async function resolve(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract: 'rich-tooltip',
    state: 'default',
    tokens,
  });

  return values;
}

async function resolveMaterial(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveMaterialTokens({ tokens });

  return values;
}

/**
 * A layout position within 0.05px of `value`. Firefox returns positions such
 * as 255.99997 for 256, a difference that no engine draws.
 */
function drawn(value: number): unknown {
  return expect.closeTo(value, 1);
}

type Place = Readonly<{
  block?: 'start' | 'end';
  inline?: 'start' | 'end';
}>;

/**
 * A rich tooltip in a fixed box, 200px from the window's edges or at the
 * edges that `place` names, shown, with its entry settled.
 */
async function showRich(
  options: RichOptions = {},
  { block = 'start', inline = 'start' }: Place = {},
): Promise<RichTooltipElement> {
  const frame = document.createElement('div');
  frame.dir = options.dir ?? 'ltr';
  frame.style.cssText = [
    'position: fixed',
    block === 'start' ? 'top: 200px' : 'bottom: 0',
    inline === 'start' ? 'inset-inline-start: 200px' : 'inset-inline-end: 0',
  ].join(';');
  document.body.append(frame);
  const host = await createRichTooltip({ text: TEXT, ...options }, frame);
  host.show();
  await settleAnimations(host);

  return host;
}

/** An element of the shadow tree. */
function part(host: RichTooltipElement, selector: string): DOMRect {
  return host.shadowRoot!.querySelector(selector)!.getBoundingClientRect();
}

/** The box of an element's text. */
function textBox(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);

  return range.getBoundingClientRect();
}

/** The inline span of a box from the container's start, in its direction. */
function span(
  rect: DOMRect,
  container: DOMRect,
  dir: 'ltr' | 'rtl',
): readonly [start: number, end: number] {
  return dir === 'rtl'
    ? [container.right - rect.right, container.right - rect.left]
    : [rect.left - container.left, rect.right - container.left];
}

/** The type that an element renders. */
function typeOf(element: Element): unknown {
  const style = getComputedStyle(element);

  return {
    color: style.color,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  };
}

/** The type that the tokens under `prefix` give, `color` beside `type`. */
function expectedType(values: Values, prefix: string): unknown {
  const value = (token: string): string => String(values[`${prefix}.${token}`]);

  return {
    color: resolveComputed('color', value('color')),
    fontFamily: resolveComputed('font-family', value('type.font-name')),
    fontSize: resolveComputed('font-size', value('type.font-size')),
    fontWeight: resolveComputed('font-weight', value('type.font-weight')),
    lineHeight: resolveComputed('line-height', value('type.line-height')),
    letterSpacing: resolveComputed(
      'letter-spacing',
      value('type.font-tracking'),
    ),
  };
}

function typeTokens(prefix: string): string[] {
  return [
    'color',
    'type.font-name',
    'type.font-size',
    'type.font-weight',
    'type.line-height',
    'type.font-tracking',
  ].map((token) => `${prefix}.${token}`);
}

/**
 * The y offsets of a box shadow's layers, in px. The elevation's layers are
 * offset by a multiple of its level: the penumbra by 0.75, as
 * `core/styles/elevation/tokens.ts` draws them.
 */
function shadowOffsets(shadow: string): number[] {
  return [...shadow.matchAll(/\) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/gu)].map(
    ([, , y]) => Number(y),
  );
}

/** The native `<button>` of a slotted `mx-button`. */
function nativeOf(action: HTMLElement): HTMLElement {
  return action.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** The ripple of a slotted `mx-button`, whose pseudo-elements are its layers. */
function rippleOf(action: HTMLElement): HTMLElement {
  return action.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await page.viewport(1280, 720);
  await commands.emulateForcedColors(false);
});

describe('mx-rich-tooltip container (T2)', () => {
  it('should render the container colour and shape', async () => {
    const values = await resolve(['container.color', 'container.shape']);
    const style = getComputedStyle(popoverOf(await showRich()));

    expect([
      style.backgroundColor,
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ]).toEqual([
      resolveComputed('background-color', String(values['container.color'])),
      ...Array.from({ length: 4 }, () => String(values['container.shape'])),
    ]);
  });

  it('should cast the shadow of its elevation level', async () => {
    const values = await resolve(['container.elevation']);
    const host = await showRich();

    expect(shadowOffsets(getComputedStyle(popoverOf(host)).boxShadow)[1]).toBe(
      Number(values['container.elevation']) * 0.75,
    );
  });

  it('should render the subhead’s type and colour', async () => {
    const values = await resolve(typeTokens('subhead'));
    const host = await showRich();

    expect(typeOf(host.querySelector('[slot="subhead"]')!)).toEqual(
      expectedType(values, 'subhead'),
    );
  });

  it('should render the supporting text’s type and colour', async () => {
    const values = await resolve(typeTokens('supporting-text'));
    const host = await showRich();

    expect(typeOf(host.querySelector('[slot="supporting-text"]')!)).toEqual(
      expectedType(values, 'supporting-text'),
    );
  });
});

describe.each(['ltr', 'rtl'] as const)(
  'mx-rich-tooltip configurations, %s (T2)',
  (dir) => {
    it.each(CONFIGURATIONS)(
      'should keep its paddings and spaces in configuration %s',
      async (_, subhead, actions) => {
        const host = await showRich({ dir, subhead, actions });
        const box = popoverOf(host).getBoundingClientRect();
        const text = part(host, '.supporting-text');
        const first = subhead === null ? text : part(host, '.subhead');
        const last = actions.length ? part(host, '.action') : text;
        const { padding, spaces } = LITERALS;

        expect({
          top: first.top - box.top,
          inline: span(text, box, dir),
          subheadText: subhead === null ? null : text.top - first.bottom,
          textActions: actions.length ? last.top - text.bottom : null,
          bottom: box.bottom - last.bottom,
        }).toEqual({
          top: drawn(padding.value.top),
          inline: [
            drawn(padding.value.inline),
            drawn(box.width - padding.value.inline),
          ],
          subheadText:
            subhead === null ? null : drawn(spaces.value.subheadText),
          textActions: actions.length ? drawn(spaces.value.textActions) : null,
          bottom: drawn(
            actions.length
              ? padding.value.bottomWithAction
              : padding.value.bottom,
          ),
        });
      },
    );

    it('should be at most 320px wide', async () => {
      const host = await showRich({ dir });

      expect(popoverOf(host).getBoundingClientRect().width).toBe(
        LITERALS.maxWidth.value,
      );
    });
  },
);

describe.each(['ltr', 'rtl'] as const)(
  'mx-rich-tooltip actions, %s (T3)',
  (dir) => {
    it.each([1, 2])(
      'should start the first of %i actions’ labels at the text’s start, with no space between the boxes',
      async (count) => {
        const host = await showRich({
          dir,
          actions: ['Learn more', 'Dismiss'].slice(0, count),
        });
        const box = popoverOf(host).getBoundingClientRect();
        const actions = actionsOf(host);
        const [first, second] = actions.map((action) => boxOf(action));

        expect({
          label: span(textBox(actions[0]!), box, dir)[0],
          between:
            second === undefined
              ? null
              : span(second, box, dir)[0] - span(first!, box, dir)[1],
        }).toEqual({
          label: drawn(span(part(host, '.supporting-text'), box, dir)[0]),
          between:
            second === undefined ? null : drawn(LITERALS.spaces.value.actions),
        });
      },
    );

    it('should draw the label in the action’s type and colour', async () => {
      const values = await resolveMaterial(typeTokens(`${ACTION}.label-text`));
      const host = await showRich({ dir });

      expect(typeOf(nativeOf(actionsOf(host)[0]!))).toEqual(
        expectedType(values, `${ACTION}.label-text`),
      );
    });

    it('should draw the hovered state layer and label in the action’s colours', async () => {
      const values = await resolveMaterial([
        `${ACTION}.hover.label-text.color`,
        `${ACTION}.hover.state-layer.color`,
        `${ACTION}.hover.state-layer.opacity`,
      ]);
      const action = actionsOf(await showRich({ dir }))[0]!;
      const { left, top, width, height } = boxOf(action);
      await commands.pointerMove(left + width / 2, top + height / 2, 1);
      await settleAnimations(action);

      expect({
        label: getComputedStyle(nativeOf(action)).color,
        layer: paintedColor(rippleOf(action), 'background-color', '::before'),
      }).toEqual({
        label: resolveComputed(
          'color',
          String(values[`${ACTION}.hover.label-text.color`]),
        ),
        layer: expectedColor(
          values[`${ACTION}.hover.state-layer.color`]!,
          values[`${ACTION}.hover.state-layer.opacity`],
        ),
      });
    });

    it('should draw the focused state layer and label in the action’s colours on a focus from the keyboard', async () => {
      const values = await resolveMaterial([
        `${ACTION}.focus.label-text.color`,
        `${ACTION}.focus.state-layer.color`,
        `${ACTION}.focus.state-layer.opacity`,
      ]);
      const host = await createRichTooltip({ dir, text: TEXT });
      await tabOnto(host);
      await tab();
      const action = actionsOf(host)[0]!;
      await settleAnimations(host);

      expect({
        focused: nativeOf(action).matches(':focus-visible'),
        label: getComputedStyle(nativeOf(action)).color,
        layer: paintedColor(rippleOf(action), 'background-color', '::before'),
      }).toEqual({
        focused: true,
        label: resolveComputed(
          'color',
          String(values[`${ACTION}.focus.label-text.color`]),
        ),
        layer: expectedColor(
          values[`${ACTION}.focus.state-layer.color`]!,
          values[`${ACTION}.focus.state-layer.opacity`],
        ),
      });
    });

    it('should draw the pressed state layer and label in the action’s colours', async () => {
      const values = await resolveMaterial([
        `${ACTION}.pressed.label-text.color`,
        `${ACTION}.pressed.state-layer.color`,
        `${ACTION}.pressed.state-layer.opacity`,
      ]);
      const action = actionsOf(await showRich({ dir, persistent: true }))[0]!;
      const { left, top, width, height } = boxOf(action);
      await commands.pointerPress(left + width / 2, top + height / 2);
      await nextFrame();
      const wave = getComputedStyle(rippleOf(action), '::after');

      expect({
        label: getComputedStyle(nativeOf(action)).color,
        color: wave.backgroundColor,
        opacity: Number(wave.opacity),
      }).toEqual({
        label: resolveComputed(
          'color',
          String(values[`${ACTION}.pressed.label-text.color`]),
        ),
        color: resolveComputed(
          'background-color',
          String(values[`${ACTION}.pressed.state-layer.color`]),
        ),
        opacity: Number(values[`${ACTION}.pressed.state-layer.opacity`]),
      });
    });
  },
);

/** The tooltip's place against its anchor, in the tooltip's direction. */
function placeOf(host: RichTooltipElement, dir: 'ltr' | 'rtl'): unknown {
  const anchor = host.getBoundingClientRect();
  const box = popoverOf(host).getBoundingClientRect();
  const [anchorStart, anchorEnd] =
    dir === 'rtl' ? [anchor.right, anchor.left] : [anchor.left, anchor.right];
  const [boxStart, boxEnd] =
    dir === 'rtl' ? [box.right, box.left] : [box.left, box.right];

  return {
    inline:
      Math.abs(boxStart - anchorEnd) < 1
        ? 'end'
        : Math.abs(boxEnd - anchorStart) < 1
          ? 'start'
          : [boxStart, boxEnd, anchorStart, anchorEnd],
    block:
      Math.abs(box.top - anchor.bottom - LITERALS.gap.value) < 1
        ? 'below'
        : Math.abs(anchor.top - box.bottom - LITERALS.gap.value) < 1
          ? 'above'
          : [box.top, box.bottom, anchor.top, anchor.bottom],
  };
}

describe.each(['ltr', 'rtl'] as const)(
  'mx-rich-tooltip placement, %s (T7)',
  (dir) => {
    const itPlaced = isMisplacedByFirefox(dir) ? it.fails : it;

    itPlaced.each([
      ['in the window', {}, { inline: 'end', block: 'below' }],
      [
        'at the window’s inline-end edge',
        { inline: 'end' },
        { inline: 'start', block: 'below' },
      ],
      [
        'at the window’s bottom edge',
        { block: 'end' },
        { inline: 'end', block: 'above' },
      ],
      [
        'at the window’s bottom inline-end corner',
        { block: 'end', inline: 'end' },
        { inline: 'start', block: 'above' },
      ],
    ] as const)(
      'should be placed at the anchor’s corner with the anchor %s',
      async (_, place, expected) => {
        const host = await showRich({ dir }, place);

        expect(placeOf(host, dir)).toEqual(expected);
      },
    );
  },
);

// A page that is right-to-left throughout, which every engine places right.
describe('mx-rich-tooltip placement in a right-to-left page (T7)', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  it('should be placed at the anchor’s corner with the anchor in the window', async () => {
    document.documentElement.dir = 'rtl';
    const host = await showRich({ dir: 'rtl' });

    expect(placeOf(host, 'rtl')).toEqual({ inline: 'end', block: 'below' });
  });
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(
  server.browser === 'webkit' || server.provider !== 'playwright',
)('mx-rich-tooltip forced colors (T4)', () => {
  it('should draw a 1px CanvasText edge along the container', async () => {
    await commands.emulateForcedColors(true);
    const style = getComputedStyle(popoverOf(await showRich()));

    expect([
      style.outlineStyle,
      style.outlineWidth,
      style.outlineOffset,
      style.outlineColor,
    ]).toEqual([
      'solid',
      '1px',
      '-1px',
      resolveComputed('color', 'CanvasText'),
    ]);
  });
});
