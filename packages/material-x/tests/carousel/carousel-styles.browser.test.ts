/**
 * `repo:RD-222` property 17, by the row C20 of
 * `.plan/carousel-1/carousel-plan.md`: how often Chromium updates the style in
 * the task of a change and at a release, and how often the carousel chooses its
 * tab stop.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { centreOf, settleAnimations } from '../browser.ts';
import { countStyleUpdates, trace } from '../support/style-trace.ts';
import {
  arranged,
  boxOf,
  type CarouselFixture,
  createCarousel,
  createItem,
} from './carousel.fixtures.ts';

/**
 * How often the style is updated in the task of `change`, with its microtasks,
 * in which the carousel reads a change of its items. A layout updates the style
 * of a container's content itself, and that isn't counted.
 */
async function countInTask(
  carousel: HTMLElement,
  change: () => void,
): Promise<number> {
  const from = crypto.randomUUID();
  const until = crypto.randomUUID();
  const events = await trace(async () => {
    carousel.getBoundingClientRect();
    performance.mark(from);
    change();

    for (let turn = 0; turn < 20; turn++) {
      // oxlint-disable-next-line no-await-in-loop -- one microtask after another
      await Promise.resolve();
    }

    performance.mark(until);
  });
  const timeOf = (mark: string) => events.find(({ name }) => name === mark)!.ts;
  const [start, end] = [timeOf(from), timeOf(until)];
  const inside = events.filter(({ ts }) => ts >= start && ts <= end);
  const layouts = inside.filter(({ name }) => name === 'Layout');

  return inside.filter(
    ({ name, ts }) =>
      name === 'UpdateLayoutTree' &&
      !layouts.some(
        (layout) => ts >= layout.ts && ts <= layout.ts + (layout.dur ?? 0),
      ),
  ).length;
}

async function pressSecond({
  carousel,
  items,
}: CarouselFixture): Promise<void> {
  await commands.pointerPress(...centreOf(boxOf(items[1]!)));
  await settleAnimations(carousel);
  await arranged();
}

/**
 * How often the carousel reads the computed style of an item after `change`. A
 * choice of the tab stop reads it once, for the item that keeps the stop.
 */
async function countItemReads(
  carousel: HTMLElement,
  change: () => void,
): Promise<number> {
  const read = window.getComputedStyle;
  let count = 0;

  window.getComputedStyle = (element, pseudo) => {
    count += Number(element.parentElement === carousel);
    return read.call(window, element, pseudo);
  };

  try {
    change();
    await arranged();
  } finally {
    window.getComputedStyle = read;
  }

  return count;
}

describe('choices of the tab stop (C20)', () => {
  it('should be none when the layout changes', async () => {
    const { carousel } = await createCarousel();

    expect(
      await countItemReads(carousel, () => {
        carousel.layout = 'hero';
      }),
    ).toBe(0);
  });

  it('should be one when an item is removed', async () => {
    const { carousel, items } = await createCarousel();

    expect(await countItemReads(carousel, () => items[4]!.remove())).toBe(1);
  });
});

describe.runIf(server.browser === 'chromium')('style updates (C20)', () => {
  afterEach(async () => {
    await commands.pointerRelease();
  });

  it.each([
    ['layout', { layout: 'hero' }],
    ['largemaxwidth', { largemaxwidth: 120 }],
  ] as const)('should be at most one for %s', async (_, value) => {
    const { carousel } = await createCarousel();

    expect(
      await countInTask(carousel, () => {
        Object.assign(carousel, value);
      }),
    ).toBeLessThanOrEqual(1);
  });

  describe.each([false, true])(
    'with the second item pressed: %s',
    (pressed) => {
      it.each<
        readonly [
          name: string,
          most: number,
          change: (fixture: CarouselFixture) => void,
        ]
      >([
        ['the first item is removed', 2, ({ items }) => items[0]!.remove()],
        ['the third item is removed', 2, ({ items }) => items[2]!.remove()],
        [
          'the third item is hidden',
          2,
          ({ items }) => {
            items[2]!.hidden = true;
          },
        ],
        [
          'the third and the fourth item are hidden',
          2,
          ({ items }) => {
            items[2]!.hidden = true;
            items[3]!.hidden = true;
          },
        ],
        [
          'an item is added between two',
          3,
          ({ items }) => items[1]!.after(createItem()),
        ],
      ])('should be few when %s', async (_, most, change) => {
        const fixture = await createCarousel();

        if (pressed) {
          await pressSecond(fixture);
        }

        expect(
          await countInTask(fixture.carousel, () => change(fixture)),
        ).toBeLessThanOrEqual(most);
      });

      it('should be at most two when an item is shown', async () => {
        const fixture = await createCarousel();
        const { carousel, items } = fixture;
        items[2]!.hidden = true;
        await arranged();
        await settleAnimations(carousel);

        if (pressed) {
          await pressSecond(fixture);
        }

        expect(
          await countInTask(carousel, () => {
            items[2]!.hidden = false;
          }),
        ).toBeLessThanOrEqual(2);
      });
    },
  );

  it('should be at most two when a pressed item is shown again', async () => {
    const fixture = await createCarousel();
    const { carousel, items } = fixture;
    await pressSecond(fixture);
    items[1]!.hidden = true;
    await arranged();
    await settleAnimations(carousel);
    await arranged();

    expect(
      await countInTask(carousel, () => {
        items[1]!.hidden = false;
      }),
    ).toBeLessThanOrEqual(2);
  });

  it('should be at most four when the pressed and focused item is removed', async () => {
    const fixture = await createCarousel();
    await pressSecond(fixture);

    expect(document.activeElement).toBe(fixture.items[1]);
    expect(
      await countInTask(fixture.carousel, () => fixture.items[1]!.remove()),
    ).toBeLessThanOrEqual(4);
  });

  it('should be one in the pointerup of an item between two others', async () => {
    await pressSecond(await createCarousel());

    expect(
      await countStyleUpdates('pointerup', async () => {
        await commands.pointerRelease();
      }),
    ).toEqual([1]);
  });
});
