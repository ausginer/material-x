/**
 * `repo:RD-222` property 11: a carousel item draws `md.comp.carousel-item` in
 * each state, by the rows C10, C39 and C40 of `.plan/carousel-1/carousel-plan.md`.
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

/** A green, which no system color of the engines' emulation is. */
const PICTURE_COLOR = [0, 160, 0] as const;

/** Replaces the item's visual by a picture, which fills the item. */
async function showPicture(item: HTMLElement): Promise<void> {
  const picture = document.createElement('img');
  picture.src = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="rgb(${PICTURE_COLOR.join()})"/></svg>`,
  )}`;
  await picture.decode();
  item.firstElementChild!.replaceWith(picture);
}

/**
 * The colors of the first and the second pixel inside the item's box, at the
 * middle of each side.
 */
async function paintedEdges(
  item: HTMLElement,
): Promise<
  Readonly<Record<'left' | 'right' | 'top' | 'bottom', readonly number[][]>>
> {
  const carousel = item.closest('mx-carousel')!;
  const { data, width } = await capture(carousel);
  const outer = carousel.getBoundingClientRect();
  const { left, right, top, bottom } = boxOf(item).getBoundingClientRect();
  const [x, y] = centreOf(boxOf(item));
  const scale = width / outer.width;
  const colorAt = (px: number, py: number): number[] => {
    const at =
      (Math.floor((py - outer.top) * scale) * width +
        Math.floor((px - outer.left) * scale)) *
      4;

    return [...data.subarray(at, at + 3)];
  };
  const insets = [0.5, 1.5];

  return {
    left: insets.map((inset) => colorAt(left + inset, y)),
    right: insets.map((inset) => colorAt(right - inset, y)),
    top: insets.map((inset) => colorAt(x, top + inset)),
    bottom: insets.map((inset) => colorAt(x, bottom - inset)),
  };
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
    it.each(
      (['multi-browse', 'full-screen'] as const).flatMap((layout) => [
        ...TAGS.map((tag) => ({
          tag,
          layout,
          state: 'enabled',
          color: 'CanvasText',
        })),
        ...INTERACTIVE.map((tag) => ({
          tag,
          layout,
          state: 'disabled',
          color: 'GrayText',
        })),
      ]),
    )(
      'should paint the edge of $tag, $state in $layout, in $color over its picture (C40)',
      async ({ tag, layout, state, color }) => {
        await commands.emulateForcedColors(true);
        onTestFinished(async () => {
          await commands.emulateForcedColors(false);
        });
        const { items } = await createCarousel({
          layout,
          tags: Array.from({ length: 5 }, () => tag),
        });
        const item = items[0]!;
        await showPicture(item);
        item.toggleAttribute('disabled', state === 'disabled');
        await settleAnimations(item);
        const side = [
          srgb(resolveComputed('color', color)).slice(0, 3),
          PICTURE_COLOR,
        ];

        expect(await paintedEdges(item)).toEqual({
          left: side,
          right: side,
          top: side,
          bottom: side,
        });
      },
    );

    it.each([
      { limit: 'the default widths', index: 1, width: 122 },
      { limit: 'largemaxwidth="70"', largeMaxWidth: 70, index: 3, width: 67 },
    ])(
      'should draw the label of a medium item opaque and in its place with $limit (C40)',
      async ({ largeMaxWidth, index, width }) => {
        onTestFinished(async () => {
          await commands.emulateForcedColors(false);
        });
        const readings = [];

        for (const isForced of [false, true]) {
          // oxlint-disable-next-line no-await-in-loop -- one carousel after another
          await commands.emulateForcedColors(isForced);
          // oxlint-disable-next-line no-await-in-loop -- as above
          const { carousel, items } = await createCarousel(
            largeMaxWidth ? { largeMaxWidth } : {},
          );
          const item = items[index]!;
          const box = boxOf(item).getBoundingClientRect();
          const text = item.querySelector('span')!.getBoundingClientRect();
          readings.push({
            width: box.width,
            opacity: getComputedStyle(item.shadowRoot!.querySelector('.label')!)
              .opacity,
            start: text.left - box.left,
            end: box.bottom - text.bottom,
          });
          carousel.remove();
        }

        const [plain, forced] = readings;

        expect(plain).toMatchObject({ width, opacity: '1' });
        expect(forced).toEqual(plain);
      },
    );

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
