/**
 * `repo:RD-222` property 11: a carousel item draws `md.comp.carousel-item` in
 * each state, by the rows C10 and C39 of `.plan/carousel-1/carousel-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  capture,
  centreOf,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
  srgb,
  whenFontsReady,
} from '../browser.ts';
import { focusFirst, TAB } from '../focus-indicator.ts';
import { expectedLayers } from '../support/elevation-layers.ts';
import {
  arranged,
  boxOf,
  createCarousel,
  type ItemTag,
  scrollRested,
} from './carousel.fixtures.ts';

const SET = 'md.comp.carousel-item';

const TAGS: readonly ItemTag[] = [
  'mx-carousel-item',
  'mx-carousel-button-item',
  'mx-carousel-link-item',
];

const INTERACTIVE = [
  'mx-carousel-button-item',
  'mx-carousel-link-item',
] as const;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

async function resolve(
  ...tokens: readonly string[]
): Promise<ReadonlyArray<string | number>> {
  const names = tokens.map((token) => `${SET}.${token}`);
  const { values } = await commands.resolveMaterialTokens({ tokens: names });

  return names.map((name) => values[name]!);
}

/** The shadows of an elevation level in the item's shadow color. */
async function shadowsAt(level: string | number): Promise<string> {
  const [color] = await resolve('container.shadow-color');
  const { umbra, penumbra, ambient } = expectedLayers(level, color!);

  return [umbra, penumbra, ambient].join(', ');
}

async function createItems(tag: ItemTag): Promise<readonly HTMLElement[]> {
  const { items } = await createCarousel({
    tags: Array.from({ length: 5 }, () => tag),
  });
  return items;
}

/** Whether a pixel of `label`'s box has the system color. */
async function paintsColor(
  label: HTMLElement,
  systemColor: string,
): Promise<boolean> {
  const carousel = label.closest('mx-carousel')!;
  const { data, width, height } = await capture(carousel);
  const outer = carousel.getBoundingClientRect();
  const box = label.getBoundingClientRect();
  const scale = width / outer.width;
  const [red, green, blue] = srgb(resolveComputed('color', systemColor));

  for (
    let y = Math.ceil((box.top - outer.top) * scale);
    y < Math.min((box.bottom - outer.top) * scale, height);
    y++
  ) {
    for (
      let x = Math.ceil((box.left - outer.left) * scale);
      x < (box.right - outer.left) * scale;
      x++
    ) {
      const at = (y * width + x) * 4;

      if (data[at] === red && data[at + 1] === green && data[at + 2] === blue) {
        return true;
      }
    }
  }

  return false;
}

function rippleOf(item: Element): Element {
  return item.shadowRoot!.querySelector('.ripple')!;
}

describe.each(TAGS)('%s at rest', (tag) => {
  it('should draw the container’s color, shape and elevation', async () => {
    const [color, shape, elevation] = await resolve(
      'container.color',
      'container.shape',
      'container.elevation',
    );
    const [item] = await createItems(tag);
    const style = getComputedStyle(boxOf(item!));

    expect({
      color: srgb(style.backgroundColor),
      shape: style.borderTopLeftRadius,
      shadow: style.boxShadow,
    }).toEqual({
      color: srgb(resolveComputed('background-color', String(color))),
      shape: resolveComputed('border-top-left-radius', String(shape)),
      shadow: await shadowsAt(elevation!),
    });
  });
});

describe.each(INTERACTIVE)('%s states', (tag) => {
  it('should draw the hovered state layer and elevation', async () => {
    const [color, opacity, elevation] = await resolve(
      'hover.state-layer.color',
      'hover.state-layer.opacity',
      'hover.container.elevation',
    );
    const [item] = await createItems(tag);
    await userEvent.hover(boxOf(item!));
    await settleAnimations(item!);

    expect({
      layer: paintedColor(rippleOf(item!), 'background-color', '::before'),
      shadow: getComputedStyle(boxOf(item!)).boxShadow,
    }).toEqual({
      layer: expectedColor(color!, opacity),
      shadow: await shadowsAt(elevation!),
    });
  });

  it('should draw the pressed ripple and elevation', async () => {
    const [color, opacity, elevation] = await resolve(
      'pressed.state-layer.color',
      'pressed.state-layer.opacity',
      'pressed.container.elevation',
    );
    const [item] = await createItems(tag);
    item!.addEventListener('click', (event) => event.preventDefault());
    await commands.pointerPress(...centreOf(boxOf(item!)));
    await nextFrame();

    for (const animation of item!.getAnimations()) {
      animation.finish();
    }

    const { backgroundColor, opacity: drawn } = getComputedStyle(
      rippleOf(item!),
      '::after',
    );

    expect({
      color: srgb(backgroundColor),
      opacity: Number(drawn),
      shadow: getComputedStyle(boxOf(item!)).boxShadow,
    }).toEqual({
      color: srgb(resolveComputed('color', String(color))),
      opacity: Number(opacity),
      shadow: await shadowsAt(elevation!),
    });
  });

  it('should draw the focused state layer and indicator on a focus from the keyboard', async () => {
    const [color, opacity, line, thickness, offset] = await resolve(
      'focus.state-layer.color',
      'focus.state-layer.opacity',
      'focus.indicator.color',
      'focus.indicator.thickness',
      'focus.indicator.outline.offset',
    );
    const items = await createItems(tag);
    await focusFirst(items[0]!.parentElement!);

    // Firefox makes the scroll container a tab stop before its items.
    if (server.browser === 'firefox') {
      await userEvent.keyboard(TAB);
    }

    await settleAnimations(items[0]!);
    const style = getComputedStyle(boxOf(items[0]!));

    expect({
      layer: paintedColor(rippleOf(items[0]!), 'background-color', '::before'),
      color: style.outlineColor,
      style: style.outlineStyle,
      width: pixels(style.outlineWidth),
      offset: pixels(style.outlineOffset),
    }).toEqual({
      layer: expectedColor(color!, opacity),
      color: resolveComputed('outline-color', String(line)),
      style: 'solid',
      width: pixels(String(thickness)),
      offset: pixels(String(offset)),
    });
  });

  it('should draw the disabled opacity over the container', async () => {
    const [color, opacity, elevation] = await resolve(
      'disabled.container.color',
      'disabled.container.opacity',
      'disabled.container.elevation',
    );
    const [item] = await createItems(tag);
    item!.toggleAttribute('disabled', true);
    await nextFrame();
    const style = getComputedStyle(boxOf(item!));

    expect({
      color: srgb(style.backgroundColor),
      opacity: Number(style.opacity),
      shadow: style.boxShadow,
    }).toEqual({
      color: srgb(resolveComputed('background-color', String(color))),
      opacity: Number(opacity),
      shadow: await shadowsAt(elevation!),
    });
  });
});

describe('the focus indicator', () => {
  it.each([
    ['first', '{Home}', 0, 'left'],
    ['last', '{End}', 9, 'right'],
  ] as const)(
    'should be drawn whole beside the %s item',
    async (_, key, index, side) => {
      const { carousel, items } = await createCarousel();
      const frame = document.createElement('div');
      frame.style.cssText = 'inline-size: 412px;';
      carousel.before(frame);
      frame.append(carousel);
      await arranged();
      items[1]!.focus();
      // The key is pressed at rest, so the row reads the indicator alone.
      await expect
        .poll(() => Math.round(carousel.scrollLeft), { timeout: 4000 })
        .toBe(194);
      await scrollRested(carousel);
      await userEvent.keyboard(key);
      await expect
        .poll(
          () => {
            const { left, right } = boxOf(
              items[index]!,
            ).getBoundingClientRect();
            const outer = carousel.getBoundingClientRect();
            return Math.round(
              side === 'left' ? left - outer.left : outer.right - right,
            );
          },
          { timeout: 4000 },
        )
        .toBe(16);
      const image = await capture(frame);
      const color = srgb(getComputedStyle(boxOf(items[index]!)).outlineColor);
      const row = Math.floor(image.height / 2) * image.width;
      const scale = image.width / 412;
      // The indicator is 3px wide, 2px from the box, whose edge is at 16px.
      const columns = [11, 12, 13].map((x) => (side === 'left' ? x : 411 - x));

      expect(
        columns.map((x) => {
          const at = (row + Math.floor((x + 0.5) * scale)) * 4;
          return [...image.data.subarray(at, at + 3)];
        }),
      ).toEqual(columns.map(() => color.slice(0, 3)));
    },
  );
});

// Playwright emulates forced colors in Chromium and Firefox, not WebKit.
describe.skipIf(server.browser === 'webkit')(
  'forced colors',
  { tags: ['playwright'] },
  () => {
    it.each(TAGS)('should keep an edge on %s', async (tag) => {
      await commands.emulateForcedColors(true);
      onTestFinished(async () => {
        await commands.emulateForcedColors(false);
      });
      const [item] = await createItems(tag);
      const style = getComputedStyle(boxOf(item!));

      expect([
        style.borderTopStyle,
        style.borderTopWidth,
        style.borderTopColor,
      ]).toEqual(['solid', '1px', resolveComputed('color', 'CanvasText')]);
    });

    // What is painted, because Chromium can keep the old text of an item that
    // is disabled later, while its computed color is right.
    it.each(
      INTERACTIVE.flatMap((tag) => [
        { tag, when: 'before it is drawn' },
        { tag, when: 'after it is drawn' },
      ]),
    )(
      'should paint the label of $tag in GrayText, disabled $when (C39)',
      async ({ tag, when }) => {
        await commands.emulateForcedColors(true);
        onTestFinished(async () => {
          await commands.emulateForcedColors(false);
        });
        const [item] = await createItems(tag);
        const label = item!.querySelector('span')!;
        // Strokes of several pixels, which have the text's color itself.
        label.style.font = '900 48px/1 Roboto';
        label.textContent = 'III';
        await whenFontsReady();

        if (when === 'after it is drawn') {
          expect(await paintsColor(label, 'GrayText')).toBe(false);
        }

        item!.toggleAttribute('disabled', true);
        await settleAnimations(item!);

        expect({
          gray: await paintsColor(label, 'GrayText'),
          enabled:
            (await paintsColor(label, 'CanvasText')) ||
            (await paintsColor(label, 'LinkText')),
        }).toEqual({ gray: true, enabled: false });
      },
    );
  },
);
