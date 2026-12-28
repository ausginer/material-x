/**
 * `repo:RD-222` property 16: the items move to their new places when the items
 * or the numbers of large and smaller ones change, by the rows C18, C19, C31,
 * C36 and C37 of `.plan/carousel-1/carousel-plan.md`.
 */
import { describe, expect, it, onTestFinished } from 'vitest';
import { setReducedMotion } from '../browser.ts';
import {
  arranged,
  boxOf,
  type CarouselFixture,
  type CarouselOptions,
  createCarousel,
  createItem,
  type DrawnPlace,
  drawnPlaceOf,
  finishMotion,
  holdAt,
  near,
  scrollInline,
  shownOf,
  springsOf,
} from './carousel.fixtures.ts';

type ChangeCase = Readonly<{
  name: string;
  options?: CarouselOptions;
  /** The stop before the change, and the distance between two then. */
  stop?: number;
  pitch?: number;
  change: (fixture: CarouselFixture) => void;
  /** A carousel that was created as this one is after the change. */
  after: CarouselOptions;
  /** The scroll position after the change. */
  position: number;
  /** The pairs of neighbors that the change separates or joins. */
  apart?: number;
}>;

const CHANGES: readonly ChangeCase[] = [
  {
    name: 'an item is added after the first shown',
    stop: 4,
    change: ({ items }) => items[4]!.after(createItem()),
    after: { count: 11 },
    position: 4 * 194,
    apart: 2,
  },
  {
    name: 'an item is added at the end of two',
    options: { count: 2 },
    change: ({ carousel }) => carousel.append(createItem()),
    after: { count: 3 },
    position: 0,
    apart: 1,
  },
  {
    name: 'the second shown item is removed',
    stop: 4,
    change: ({ items }) => items[5]!.remove(),
    after: { count: 9 },
    position: 4 * 194,
    apart: 1,
  },
  {
    name: 'the second shown item is hidden',
    stop: 4,
    change: ({ items }) => {
      items[5]!.hidden = true;
    },
    after: { count: 9 },
    position: 4 * 194,
    apart: 1,
  },
  {
    name: 'the layout changes to hero',
    stop: 4,
    change: ({ carousel }) => {
      carousel.layout = 'hero';
    },
    after: { layout: 'hero' },
    position: 4 * 324,
  },
  {
    name: 'largemaxwidth changes the numbers',
    stop: 4,
    change: ({ carousel }) => {
      carousel.largemaxwidth = 120;
    },
    after: { largeMaxWidth: 120 },
    position: 4 * 116,
  },
  {
    name: 'the width changes the numbers',
    stop: 4,
    change: ({ carousel }) => {
      carousel.style.inlineSize = '600px';
    },
    after: { width: 600 },
    position: 4 * 192,
  },
];

const isShown = (item: HTMLElement) => item.isConnected && !item.hidden;

/** The places of the boxes that the carousel shows, without their indices. */
function placesOf(carousel: Element): readonly DrawnPlace[] {
  return shownOf(carousel).map(([, start, width]) => ({ start, width }));
}

const nearPlace = ({ start, width }: DrawnPlace) => ({
  start: near(start),
  width: near(width),
});

/** How many gaps between two boxes that are drawn aren't 8px. */
function countOpenGaps(carousel: Element): number {
  const places = placesOf(carousel).filter(({ width }) => width > 0.5);

  return places
    .slice(1)
    .filter(
      ({ start }, index) =>
        Math.abs(start - places[index]!.start - places[index]!.width - 8) > 0.1,
    ).length;
}

describe.each(CHANGES)(
  'when $name (C18)',
  ({ options, stop = 0, pitch = 194, change, after, position, apart = 0 }) => {
    async function createChanged(): Promise<
      CarouselFixture & Readonly<{ before: ReadonlyMap<Element, DrawnPlace> }>
    > {
      const fixture = await createCarousel(options);
      const { carousel, items } = fixture;
      await scrollInline(carousel, stop * pitch);
      const before = new Map(
        items.map((item) => [item, drawnPlaceOf(item)] as const),
      );
      change(fixture);
      await arranged();

      return { ...fixture, before };
    }

    it('should start each item where it was drawn, a new one with no width', async () => {
      const { carousel, items, before } = await createChanged();
      await holdAt(carousel, 0);
      const drawn = [...carousel.children].filter(
        (item) => !items.includes(item as HTMLElement),
      );
      // The items that were in view.
      const stayed = items.filter((item) => {
        const { start, width } = before.get(item)!;
        return isShown(item) && start + width > 0.5 && start < 379.5;
      });

      expect([
        carousel.scrollLeft,
        stayed.map(drawnPlaceOf),
        drawn.map((item) => drawnPlaceOf(item).width),
      ]).toEqual([
        near(position),
        stayed.map((item) => nearPlace(before.get(item)!)),
        drawn.map(() => near(0)),
      ]);
    });

    it('should keep the other gaps while it moves', async () => {
      const { carousel } = await createChanged();
      const gaps: number[] = [];

      for (const ms of [0, 60, 160]) {
        // oxlint-disable-next-line no-await-in-loop -- one time after another
        await holdAt(carousel, ms);
        gaps.push(countOpenGaps(carousel));
      }

      expect(Math.max(...gaps)).toBeLessThanOrEqual(apart);
    });

    it('should be on the way at 60ms', async () => {
      const { carousel } = await createChanged();
      await holdAt(carousel, 0);
      const start = placesOf(carousel);
      await holdAt(carousel, 60);
      const between = placesOf(carousel);
      await finishMotion(carousel);

      expect(between).not.toEqual(start.map(nearPlace));
      expect(between).not.toEqual(placesOf(carousel).map(nearPlace));
    });

    it('should end each item in its place', async () => {
      const { carousel } = await createChanged();
      await finishMotion(carousel);
      const { carousel: reference } = await createCarousel(after);
      await scrollInline(reference, position);

      expect(placesOf(carousel)).toEqual(placesOf(reference).map(nearPlace));
    });
  },
);

it('should open an item that is shown again from no width (C18)', async () => {
  const { carousel, items } = await createCarousel();
  items[1]!.hidden = true;
  await arranged();
  await finishMotion(carousel);
  items[1]!.hidden = false;
  await arranged();
  await holdAt(carousel, 0);
  const { width } = drawnPlaceOf(items[1]!);
  await finishMotion(carousel);

  expect([width, drawnPlaceOf(items[1]!)]).toEqual([
    near(0),
    { start: near(194), width: near(122) },
  ]);
});

describe('a second change at 60ms (C18)', () => {
  const read = (items: readonly HTMLElement[]) =>
    items.filter(isShown).slice(0, 6).map(drawnPlaceOf);

  it('should start where the items are', async () => {
    const { carousel, items } = await createCarousel();
    carousel.style.inlineSize = '600px';
    await arranged();
    await holdAt(carousel, 60);
    const before = read(items);
    carousel.layout = 'hero';
    await arranged();
    await holdAt(carousel, 0);

    expect(read(items)).toEqual(before.map(nearPlace));
  });

  it('should start at the speed that the items have', async () => {
    const { carousel, items } = await createCarousel();
    carousel.style.inlineSize = '600px';
    await arranged();
    // The third item moves by 190px.
    const at = async (ms: number) => {
      await holdAt(carousel, ms);
      return drawnPlaceOf(items[2]!).start;
    };
    const last = -((await at(52)) - (await at(60)));
    carousel.layout = 'center-aligned-hero';
    await arranged();
    const next = -((await at(0)) - (await at(8)));

    expect(next / last).toBeGreaterThan(0.5);
  });

  it('should end each item in its place', async () => {
    const { carousel, items } = await createCarousel();
    carousel.style.inlineSize = '600px';
    await arranged();
    await holdAt(carousel, 60);
    items[1]!.remove();
    await arranged();
    await finishMotion(carousel);
    const { carousel: reference } = await createCarousel({
      count: 9,
      width: 600,
    });

    expect(placesOf(carousel)).toEqual(placesOf(reference).map(nearPlace));
  });
});

describe.each(
  CHANGES.filter(({ after: { layout, width } }) => layout ?? width),
)(
  'a scroll after $name, at 60ms (C31)',
  ({ stop = 0, pitch = 194, change, after, position }) => {
    /** The places at rest, some stops further than the change. */
    async function restAt(
      options: CarouselOptions,
      stopWidth: number,
      further: number,
    ): Promise<readonly DrawnPlace[]> {
      const { carousel, items } = await createCarousel(options);
      carousel.style.scrollSnapType = 'none';
      await scrollInline(carousel, (stop + further) * stopWidth);
      // A small item comes into view from beside the last one shown. At rest it
      // is further away, on its cell.
      const end = carousel.offsetWidth - 24;
      const places = items
        .map(drawnPlaceOf)
        .map((place) =>
          place.start < end - 8 ? place : { start: end, width: 56 },
        );
      carousel.remove();
      return places;
    }

    it.each([0.5, 1])(
      'should take the items along by %f of an item',
      async (further) => {
        const newPitch = position / stop;
        const old = await restAt({}, pitch, further);
        const next = await restAt(after, newPitch, further);
        const fixture = await createCarousel();
        const { carousel } = fixture;
        await scrollInline(carousel, stop * pitch);
        change(fixture);
        await arranged();
        await holdAt(carousel, 60);
        carousel.style.scrollSnapType = 'none';
        await scrollInline(carousel, (stop + further) * newPitch);

        const isBetween = (value: number, a: number, b: number) =>
          value > Math.min(a, b) - 0.1 && value < Math.max(a, b) + 0.1;

        expect({
          position: carousel.scrollLeft,
          openGaps: countOpenGaps(carousel),
          astray: shownOf(carousel).flatMap(([index, start, width]) => {
            const [a, b] = [old[index]!, next[index]!];

            return isBetween(start, a.start, b.start) &&
              isBetween(width, a.width, b.width)
              ? []
              : [{ index, start, width, a, b }];
          }),
        }).toEqual({
          position: near((stop + further) * newPitch),
          openGaps: 0,
          astray: [],
        });
      },
    );
  },
);

describe.each([0.75, 1.5, 2])('a motion under a zoom of %f', (zoom) => {
  type Motion = Readonly<{
    /** The start and the width of each item as the motion starts. */
    first: readonly number[];
    /** The same 60ms into a second motion, which starts at a speed. */
    second: readonly number[];
  }>;

  async function readMotion(factor: number): Promise<Motion> {
    document.body.style.zoom = String(factor);
    onTestFinished(() => {
      document.body.style.removeProperty('zoom');
    });
    const { carousel, items } = await createCarousel();
    // In the carousel's own pixels.
    const read = () => {
      const { left, width } = carousel.getBoundingClientRect();
      const scale = width / carousel.offsetWidth;

      return items.slice(0, 6).flatMap((item) => {
        const box = boxOf(item).getBoundingClientRect();
        return [(box.left - left) / scale, box.width / scale];
      });
    };
    carousel.style.inlineSize = '600px';
    await arranged();
    await holdAt(carousel, 0);
    const first = read();
    await holdAt(carousel, 60);
    carousel.layout = 'hero';
    await arranged();
    await holdAt(carousel, 60);
    const second = read();
    carousel.remove();

    return { first, second };
  }

  // The browser rounds a zoomed border to the device's pixels, which moves an
  // item by up to 2px.
  const isNear = (values: readonly number[], others: readonly number[]) =>
    values.every((value, index) => Math.abs(value - others[index]!) < 2);

  it('should start each item where it does without the zoom (C36)', async () => {
    const plain = await readMotion(1);
    const zoomed = await readMotion(zoom);

    expect(zoomed.first).toSatisfy((places) => isNear(places, plain.first));
  });

  it('should move the items on from a speed as it does without the zoom (C37)', async () => {
    const plain = await readMotion(1);
    const zoomed = await readMotion(zoom);

    expect(zoomed.second).toSatisfy((places) => isNear(places, plain.second));
  });
});

describe('nothing moves (C19)', () => {
  const STILL: ReadonlyArray<
    Readonly<{
      name: string;
      options?: CarouselOptions;
      change: (fixture: CarouselFixture) => void;
      after: CarouselOptions;
    }>
  > = [
    {
      name: 'to uncontained',
      change: ({ carousel }) => {
        carousel.layout = 'uncontained';
      },
      after: { layout: 'uncontained' },
    },
    {
      name: 'from uncontained',
      options: { layout: 'uncontained' },
      change: ({ carousel }) => {
        carousel.layout = null;
      },
      after: {},
    },
    {
      name: 'to full-screen',
      change: ({ carousel }) => {
        carousel.layout = 'full-screen';
      },
      after: { layout: 'full-screen' },
    },
    {
      name: 'from full-screen',
      options: { layout: 'full-screen' },
      change: ({ carousel }) => {
        carousel.layout = null;
      },
      after: {},
    },
    {
      name: 'for a new order of the same items',
      change: ({ items }) => items[2]!.after(items[1]!),
      after: {},
    },
    {
      name: 'when every item is replaced',
      change: ({ carousel }) =>
        carousel.replaceChildren(
          ...Array.from({ length: 5 }, () => createItem()),
        ),
      after: { count: 5 },
    },
    {
      name: 'when the width keeps the numbers',
      change: ({ carousel }) => {
        carousel.style.inlineSize = '420px';
      },
      after: { width: 420 },
    },
  ];

  it.each(STILL)(
    'should draw the items in their places at once $name',
    async ({ options, change, after }) => {
      const { carousel: reference } = await createCarousel(after);
      const fixture = await createCarousel(options);
      change(fixture);
      await arranged();

      expect([
        placesOf(fixture.carousel),
        springsOf(fixture.carousel).length,
      ]).toEqual([placesOf(reference).map(nearPlace), 0]);
    },
  );

  it('should start no spring at the first arrangement', async () => {
    const { carousel } = await createCarousel();

    expect(springsOf(carousel)).toEqual([]);
  });

  it(
    'should draw the items in their places at once under reduced motion',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      onTestFinished(async () => {
        await setReducedMotion(false);
      });
      const { carousel, items } = await createCarousel();
      items[0]!.remove();
      await arranged();
      const { carousel: reference } = await createCarousel({ count: 9 });

      expect(placesOf(carousel)).toEqual(placesOf(reference).map(nearPlace));
    },
  );
});
