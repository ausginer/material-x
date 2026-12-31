import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import {
  centreOf,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import { expectedLayers, renderedLayers } from '../support/elevation-layers.ts';
import { describeButtonColors, describeButtonStates } from './button-colors.ts';
import { control, iconButton, renderToolbar } from './toolbar.fixtures.ts';

afterEach(() => {
  document.body.replaceChildren();
});

/**
 * An item's target in the toolbar's axis.
 *
 * source: https://m3.material.io/components/toolbars/guidelines, Anatomy:
 *   "All elements need a minimum 48x48dp target area", and the figures
 *   specs-7 and specs-10 of /specs, Measurements, which space the items by it.
 * reviewed: 2026-12-20
 * reason: no toolbar token gives the target.
 */
const TARGET = 48;

type Layout = 'horizontal' | 'vertical';

async function resolve(
  contract: string,
  tokens: readonly string[],
  state = 'default',
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens,
  });
  return values;
}

/** The shadow color of the elevation package, which the floating set doesn't name. */
async function shadowColor(): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({
    tokens: ['md.sys.color.shadow'],
  });
  return values['md.sys.color.shadow']!;
}

async function iconButtonSize(): Promise<number> {
  const values = await resolve('button.size.small', ['container.height']);
  return pixels(values['container.height']!);
}

const THREE = ['A', 'B', 'C'].map((name) => iconButton(name)).join('');
const FAB =
  '<mx-fab slot="fab" aria-label="Add"><mx-icon slot="icon">add</mx-icon></mx-fab>';

function container(toolbar: Element): HTMLElement {
  return toolbar.shadowRoot!.querySelector<HTMLElement>('[part=container]')!;
}

function layoutAttributes(layout: Layout, dir = 'ltr'): string {
  return `dir="${dir}" ${layout === 'vertical' ? 'layout="vertical"' : ''}`;
}

/**
 * Each item's box along the axis, as its distance from the container's start:
 * the inline start in its direction, or the top.
 */
function spans(
  toolbar: Element,
  layout: Layout,
  selector = 'mx-icon-button',
): Array<readonly [number, number]> {
  const frame = container(toolbar).getBoundingClientRect();
  const rtl = getComputedStyle(toolbar).direction === 'rtl';

  return [...toolbar.querySelectorAll(selector)].map((element) => {
    const box = control(element).getBoundingClientRect();

    if (layout === 'vertical') {
      return [box.top - frame.top, box.bottom - frame.top];
    }

    return rtl
      ? [frame.right - box.right, frame.right - box.left]
      : [box.left - frame.left, box.right - frame.left];
  });
}

function spaces(items: ReadonlyArray<readonly [number, number]>): number[] {
  return items.slice(1).map(([start], index) => start - items[index]![1]);
}

describe('mx-floating-toolbar container', () => {
  describe.each(['ltr', 'rtl'])('horizontal, %s', (dir) => {
    it("should be as wide as its content and as tall as the set's horizontal height", async () => {
      const values = await resolve('toolbar.floating', [
        'horizontal.container.height',
        'container.leading-space',
        'container.trailing-space',
        'container.between-space',
      ]);
      const size = await iconButtonSize();
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        THREE,
        `dir="${dir}"`,
        600,
      );
      const { width, height } = container(toolbar).getBoundingClientRect();

      expect([width, height]).toEqual([
        pixels(values['container.leading-space']!) +
          pixels(values['container.trailing-space']!) +
          2 * pixels(values['container.between-space']!) +
          3 * TARGET,
        pixels(values['horizontal.container.height']!),
      ]);
      expect(size).toBeLessThan(TARGET);
    });

    it('should put its first and last targets at its leading and trailing spaces, and its between space between targets', async () => {
      const values = await resolve('toolbar.floating', [
        'container.leading-space',
        'container.trailing-space',
        'container.between-space',
      ]);
      const allowance = (TARGET - (await iconButtonSize())) / 2;
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        THREE,
        `dir="${dir}"`,
      );
      const items = spans(toolbar, 'horizontal');
      const { width } = container(toolbar).getBoundingClientRect();

      expect([items[0]![0], width - items.at(-1)![1], spaces(items)]).toEqual([
        pixels(values['container.leading-space']!) + allowance,
        pixels(values['container.trailing-space']!) + allowance,
        Array(2).fill(
          pixels(values['container.between-space']!) + 2 * allowance,
        ),
      ]);
    });
  });

  it("should exchange the axes when vertical: the set's vertical width, the spaces along the block axis, and items centred in the inline axis", async () => {
    const values = await resolve('toolbar.floating', [
      'vertical.container.width',
      'container.leading-space',
      'container.trailing-space',
      'container.between-space',
    ]);
    const allowance = (TARGET - (await iconButtonSize())) / 2;
    const toolbar = await renderToolbar(
      'mx-floating-toolbar',
      THREE,
      'layout="vertical"',
    );
    const frame = container(toolbar).getBoundingClientRect();
    const items = spans(toolbar, 'vertical');
    const first = control(
      toolbar.querySelector('mx-icon-button')!,
    ).getBoundingClientRect();

    expect([
      frame.width,
      items[0]![0],
      frame.height - items.at(-1)![1],
      spaces(items),
      first.left - frame.left,
    ]).toEqual([
      pixels(values['vertical.container.width']!),
      pixels(values['container.leading-space']!) + allowance,
      pixels(values['container.trailing-space']!) + allowance,
      Array(2).fill(pixels(values['container.between-space']!) + 2 * allowance),
      frame.right - first.right,
    ]);
  });

  it('should round its container fully: a radius of half its block size', async () => {
    const toolbar = await renderToolbar('mx-floating-toolbar', THREE);
    const box = container(toolbar);
    const radius = pixels(getComputedStyle(box).borderTopLeftRadius);

    expect(Math.min(radius, box.getBoundingClientRect().height / 2)).toBe(
      box.getBoundingClientRect().height / 2,
    );
  });

  it.each(['horizontal', 'vertical'] as const)(
    "should draw the set's container elevation (%s)",
    async (layout) => {
      const values = await resolve('toolbar.floating', ['container.elevation']);
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        THREE,
        layoutAttributes(layout),
      );

      expect(renderedLayers(container(toolbar))).toEqual(
        expectedLayers(values['container.elevation']!, await shadowColor()),
      );
    },
  );

  it("should draw no layer of its elevation with the documentation's rule for a toolbar without a shadow", async () => {
    const style = document.createElement('style');
    style.textContent =
      'mx-floating-toolbar::part(container) { box-shadow: none; }';
    document.head.append(style);
    onTestFinished(() => style.remove());
    const toolbar = await renderToolbar('mx-floating-toolbar', THREE);

    expect(renderedLayers(container(toolbar))).toEqual({
      penumbra: 'none',
      umbra: 'none',
      ambient: 'none',
    });
  });

  it("should be over the item that follows the toolbar in a page's flex container", async () => {
    const toolbar = await renderToolbar('mx-floating-toolbar', THREE);
    const { height } = container(toolbar).getBoundingClientRect();
    const next = document.createElement('div');
    next.style.cssText = `block-size: ${height}px; margin-block-start: ${-height / 2}px; background: white;`;
    toolbar.parentElement!.style.cssText =
      'display: flex; flex-direction: column;';
    toolbar.after(next);
    const { left, bottom, width } = container(toolbar).getBoundingClientRect();

    // A point of the container under its buttons, which the item overlaps.
    expect(document.elementFromPoint(left + width / 2, bottom - 1)).toBe(
      toolbar,
    );
  });

  it.each(['standard', 'vibrant'] as const)(
    "should fill its container with the %s set's container color",
    async (set) => {
      const values = await resolve(`toolbar.floating.color.${set}`, [
        'container.color',
      ]);
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        THREE,
        set === 'vibrant' ? 'color="vibrant"' : '',
      );

      expect(paintedColor(container(toolbar), 'background-color')).toEqual(
        expectedColor(values['container.color']!),
      );
    },
  );
});

describe('mx-floating-toolbar spaces between targets', () => {
  describe.each(['horizontal', 'vertical'] as const)('%s', (layout) => {
    it('should give each box under the target half the difference on each side, and the wide one none', async () => {
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        [
          iconButton('N', 'width="narrow"'),
          iconButton('D'),
          iconButton('W', 'width="wide"'),
        ].join(''),
        layoutAttributes(layout),
      );
      const property = layout === 'vertical' ? 'height' : 'width';
      const measures = [...toolbar.querySelectorAll('mx-icon-button')].map(
        (button) => {
          const box = control(button).getBoundingClientRect();
          const style = getComputedStyle(control(button));
          const [start, end] =
            layout === 'vertical'
              ? [style.marginTop, style.marginBottom]
              : [style.marginInlineStart, style.marginInlineEnd];
          return [box[property], pixels(start), pixels(end)] as const;
        },
      );

      expect(measures.map(([, start, end]) => [start, end])).toEqual(
        measures.map(([size]) => {
          const allowance = Math.max(0, (TARGET - size) / 2);
          return [allowance, allowance];
        }),
      );

      if (layout === 'horizontal') {
        expect(measures[2]![0]).toBeGreaterThan(TARGET);
      }
    });

    it('should leave an mx-button with a label its own box', async () => {
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        `${iconButton('A')}<mx-button>Save</mx-button>`,
        layoutAttributes(layout),
      );
      const style = getComputedStyle(
        control(toolbar.querySelector('mx-button')!),
      );

      expect([
        style.marginTop,
        style.marginRight,
        style.marginBottom,
        style.marginLeft,
      ]).toEqual(['0px', '0px', '0px', '0px']);
    });
  });
});

describe("mx-floating-toolbar FAB's place", () => {
  describe.each([
    ['horizontal', 'ltr'],
    ['horizontal', 'rtl'],
    ['vertical', 'ltr'],
    ['vertical', 'rtl'],
  ] as const)('%s, %s', (layout, dir) => {
    it("should put the FAB after the container, the FAB set's between space from it, centred on it", async () => {
      const values = await resolve('toolbar.floating.fab', [
        'fab.between-space',
      ]);
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        THREE + FAB,
        layoutAttributes(layout, dir),
      );
      const frame = container(toolbar).getBoundingClientRect();
      const fab = control(
        toolbar.querySelector('mx-fab')!,
      ).getBoundingClientRect();
      const between = pixels(values['fab.between-space']!);

      if (layout === 'vertical') {
        expect([fab.top - frame.bottom, fab.left - frame.left]).toEqual([
          between,
          frame.right - fab.right,
        ]);
      } else {
        expect([
          dir === 'rtl' ? frame.left - fab.right : fab.left - frame.right,
          fab.top - frame.top,
        ]).toEqual([between, frame.bottom - fab.bottom]);
      }
    });
  });
});

describe("mx-floating-toolbar FAB's colors and elevation", () => {
  async function fabShadowColor(): Promise<string | number> {
    const values = await resolve('fab.color.default', [
      'container.shadow-color',
    ]);
    return values['container.shadow-color']!;
  }

  it.each(['standard', 'vibrant'] as const)(
    "should draw a FAB with neither color nor tonal in the FAB set's %s colors",
    async (set) => {
      const values = await resolve(
        'toolbar.floating.fab',
        ['toolbar.fab.container.color', 'toolbar.fab.icon.color'],
        set,
      );
      const toolbar = await renderToolbar(
        'mx-floating-toolbar',
        THREE + FAB,
        set === 'vibrant' ? 'color="vibrant"' : '',
      );
      const fab = toolbar.querySelector('mx-fab')!;

      expect([
        paintedColor(control(fab), 'background-color'),
        paintedColor(fab.querySelector('mx-icon')!, 'color'),
      ]).toEqual([
        expectedColor(values['toolbar.fab.container.color']!),
        expectedColor(values['toolbar.fab.icon.color']!),
      ]);
    },
  );

  it("should draw the FAB set's container elevation, at rest and hovered", async () => {
    const values = await resolve(
      'toolbar.floating.fab',
      ['toolbar.fab.elevation'],
      'fab',
    );
    const toolbar = await renderToolbar('mx-floating-toolbar', THREE + FAB);
    const box = control(toolbar.querySelector('mx-fab')!);
    const expected = expectedLayers(
      values['toolbar.fab.elevation']!,
      await fabShadowColor(),
    );
    const rest = renderedLayers(box);

    await userEvent.hover(box);
    await nextFrame();

    await expect
      .poll(() => [rest, renderedLayers(box)])
      .toEqual([expected, expected]);
  });

  it("should keep the FAB set's container elevation under a press of the mouse", async () => {
    const values = await resolve(
      'toolbar.floating.fab',
      ['toolbar.fab.elevation'],
      'fab',
    );
    const toolbar = await renderToolbar('mx-floating-toolbar', THREE + FAB);
    const fab = toolbar.querySelector('mx-fab')!;
    fab.style.setProperty('--md-fab-unfold-duration', '0s');
    const box = control(fab);
    await commands.pointerPress(...centreOf(box));

    try {
      await expect.poll(() => fab.matches(':active')).toBe(true);
      await nextFrame();

      expect(renderedLayers(box)).toEqual(
        expectedLayers(
          values['toolbar.fab.elevation']!,
          await fabShadowColor(),
        ),
      );
    } finally {
      await commands.pointerRelease();
    }
  });

  it("should draw the FAB's own focused state layer on keyboard focus", async () => {
    const { values } = await commands.resolveMaterialTokens({
      tokens: [
        'md.comp.fab.tertiary.focused.state-layer.color',
        'md.comp.fab.tertiary.focused.state-layer.opacity',
      ],
    });
    const [color, opacity] = Object.values(values);
    const toolbar = await renderToolbar('mx-floating-toolbar', FAB);
    const fab = toolbar.querySelector('mx-fab')!;
    await focusFirst(toolbar);
    await settleAnimations(fab);
    const layer = getComputedStyle(
      fab.shadowRoot!.querySelector('.ripple')!,
      '::before',
    );

    expect([
      fab.matches(':focus-within'),
      layer.backgroundColor,
      Number(layer.opacity),
    ]).toEqual([
      true,
      resolveComputed('background-color', String(color)),
      Number(opacity),
    ]);
  });

  it("should draw the FAB set's medium container elevation for a medium FAB", async () => {
    const values = await resolve(
      'toolbar.floating.fab',
      ['toolbar.fab.elevation'],
      'medium',
    );
    const toolbar = await renderToolbar(
      'mx-floating-toolbar',
      THREE + FAB.replace('slot="fab"', 'slot="fab" size="medium"'),
    );

    expect(renderedLayers(control(toolbar.querySelector('mx-fab')!))).toEqual(
      expectedLayers(values['toolbar.fab.elevation']!, await fabShadowColor()),
    );
  });

  it("should draw a FAB with color=primary in its own colors, at the FAB set's elevation", async () => {
    const [own, elevation] = await Promise.all([
      resolve('fab.color.primary', ['container.color', 'icon.color']),
      resolve('toolbar.floating.fab', ['toolbar.fab.elevation'], 'fab'),
    ]);
    const toolbar = await renderToolbar(
      'mx-floating-toolbar',
      THREE + FAB.replace('slot="fab"', 'slot="fab" color="primary"'),
    );
    const fab = toolbar.querySelector('mx-fab')!;

    expect([
      paintedColor(control(fab), 'background-color'),
      paintedColor(fab.querySelector('mx-icon')!, 'color'),
      renderedLayers(control(fab)),
    ]).toEqual([
      expectedColor(own['container.color']!),
      expectedColor(own['icon.color']!),
      expectedLayers(
        elevation['toolbar.fab.elevation']!,
        await fabShadowColor(),
      ),
    ]);
  });

  it('should leave a FAB outside a toolbar its own colors and elevation', async () => {
    const values = await resolve('fab.color.default', [
      'container.color',
      'icon.color',
    ]);
    // The FAB's package names its resting elevation by hand, so the row reads
    // the Material token.
    const token = 'md.comp.fab.tertiary.container.elevation';
    const { values: elevation } = await commands.resolveMaterialTokens({
      tokens: [token],
    });
    const frame = document.createElement('div');
    frame.innerHTML = FAB.replace(' slot="fab"', '');
    document.body.append(frame);
    await nextFrame();
    const fab = frame.querySelector('mx-fab')!;

    expect([
      paintedColor(control(fab), 'background-color'),
      paintedColor(fab.querySelector('mx-icon')!, 'color'),
      renderedLayers(control(fab)),
    ]).toEqual([
      expectedColor(values['container.color']!),
      expectedColor(values['icon.color']!),
      expectedLayers(elevation[token]!, await fabShadowColor()),
    ]);
  });

  it('should give a FAB in the default slot no FAB values', async () => {
    const values = await resolve('fab.color.default', ['container.color']);
    const toolbar = await renderToolbar(
      'mx-floating-toolbar',
      THREE + FAB.replace(' slot="fab"', ''),
    );

    expect(
      paintedColor(
        control(toolbar.querySelector('mx-fab')!),
        'background-color',
      ),
    ).toEqual(expectedColor(values['container.color']!));
  });
});

describe('mx-floating-toolbar', () => {
  describeButtonColors('mx-floating-toolbar');
  describeButtonStates('mx-floating-toolbar');
});
