/**
 * The carousel's layouts at a stop and between two, from right to left and in
 * forced colors (`.plan/carousel-1/carousel-plan.md`, _Production_).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import type { CarouselLayout } from '../../src/carousel/carousel.ts';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import {
  arranged,
  createCarousel,
  type CarouselOptions,
  scrollInline,
} from './carousel.fixtures.ts';

/** A visual with a disc and a slope, which show the crop. */
function createPicture(index: number): string {
  const hue = (index * 47) % 360;

  return `background: radial-gradient(circle at 50% 35%, hsl(${hue + 40} 90% 92%) 32px, transparent 33px), linear-gradient(160deg, hsl(${hue} 70% 78%) 60%, hsl(${hue} 50% 25%) 60%);`;
}

/** A frame that holds a carousel with pictures, at a scroll position. */
async function createFrame(
  options: CarouselOptions,
  position = 0,
): Promise<HTMLElement> {
  const { carousel, items } = await createCarousel(options);
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.style.cssText = 'inline-size: max-content;';
  carousel.before(frame);
  frame.append(carousel);

  for (const [index, item] of items.entries()) {
    const [visual, label] = item.children;
    (visual as HTMLElement).style.cssText =
      `block-size: 100%; ${createPicture(index)}`;
    (label as HTMLElement).style.cssText =
      'color: white; font: 500 16px/24px Roboto; white-space: nowrap;';
  }

  // Between two stops too.
  carousel.style.scrollSnapType = 'none';
  await arranged();
  await scrollInline(carousel, position);
  await whenFontsReady();
  await nextFrame();

  return carousel;
}

type VisualCase = Readonly<{
  layout: CarouselLayout;
  /** A position between two stops. */
  between: number;
}>;

const CASES: readonly VisualCase[] = [
  { layout: 'multi-browse', between: 2.5 * 194 },
  { layout: 'hero', between: 2.5 * 324 },
  { layout: 'center-aligned-hero', between: 2.5 * 260 },
  { layout: 'uncontained', between: 300 },
];

describe('mx-carousel visual regression', () => {
  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  it.each(CASES)('should match $layout at the start', async ({ layout }) => {
    await createFrame({ layout });

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot(`carousel-${layout}.png`);
  });

  it.each(CASES)(
    'should match $layout between two stops',
    async ({ layout, between }) => {
      await createFrame({ layout }, between);

      await expect
        .element(page.getByTestId('frame'))
        .toMatchScreenshot(`carousel-${layout}-between.png`);
    },
  );

  it('should match full-screen between two items', async () => {
    const carousel = await createFrame({ layout: 'full-screen', height: 320 });
    carousel.scrollTo({ top: 168, behavior: 'instant' });
    await arranged();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('carousel-full-screen-between.png');
  });

  it('should match multi-browse from right to left', async () => {
    await createFrame({ dir: 'rtl' }, 2.5 * 194);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('carousel-rtl.png');
  });

  it('should match a focused and a disabled item', async () => {
    const carousel = await createFrame({});
    carousel.children[1]!.toggleAttribute('disabled', true);
    await focusFirst(carousel);
    await settleAnimations(carousel);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('carousel-states.png');
  });

  it('should match multi-browse in forced colors', async () => {
    await commands.emulateForcedColors(true);
    const carousel = await createFrame({});
    carousel.children[1]!.toggleAttribute('disabled', true);
    await focusFirst(carousel);
    await settleAnimations(carousel);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('carousel-forced-colors.png');
  });
});
