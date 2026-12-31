/**
 * `repo:RD-222` properties 6, 13 and 15: a pressed item gets wider and its
 * neighbors give way, by the rows C15 to C17 and C32 of
 * `.plan/carousel-1/carousel-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import {
  centreOf,
  nextFrame,
  setReducedMotion,
  settleAnimations,
} from '../browser.ts';
import {
  arranged,
  boxOf,
  type CarouselOptions,
  createCarousel,
  finishMotion,
  type ItemTag,
  near,
  placesNear,
  shownOf,
} from './carousel.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

/** Settles the presses, whose springs are on the items. */
async function settle(carousel: HTMLElement): Promise<void> {
  await nextFrame();
  await settleAnimations(carousel);
  await nextFrame();
}

async function press(item: Element): Promise<void> {
  item.addEventListener('click', (event) => event.preventDefault());
  await commands.pointerPress(...centreOf(boxOf(item)));
}

const REST = placesNear(0, [0, 186], [194, 122], [324, 56]);

const PRESSES: ReadonlyArray<
  Readonly<{
    name: string;
    options: CarouselOptions;
    index: number;
    held: ReadonlyArray<readonly [start: number, width: number]>;
    released: ReadonlyArray<readonly [start: number, width: number]>;
  }>
> = [
  {
    name: 'the first item',
    options: {},
    index: 0,
    held: [
      [-4, 194],
      [198, 118],
      [324, 56],
    ],
    released: [
      [0, 186],
      [194, 122],
      [324, 56],
    ],
  },
  {
    name: 'an item between two others',
    options: {},
    index: 1,
    held: [
      [0, 182],
      [190, 130],
      [328, 52],
    ],
    released: [
      [0, 186],
      [194, 122],
      [324, 56],
    ],
  },
  {
    name: 'one of two equally wide items',
    options: { count: 2 },
    index: 1,
    held: [
      [0, 182],
      [190, 194],
    ],
    released: [
      [0, 186],
      [194, 186],
    ],
  },
];

describe.each(['mx-carousel-button-item', 'mx-carousel-link-item'] as const)(
  '%s, pressed by a pointer (C15)',
  (tag) => {
    it.each(PRESSES)(
      'should widen $name while it is held, and its neighbors give way',
      async ({ options, index, held, released }) => {
        const { carousel, items } = await createCarousel({
          ...options,
          tags: Array.from({ length: options.count ?? 10 }, () => tag),
        });
        await press(items[index]!);
        await settle(carousel);
        const pressed = shownOf(carousel);
        await commands.pointerRelease();
        await settle(carousel);

        expect([pressed, shownOf(carousel)]).toEqual([
          placesNear(0, ...held),
          placesNear(0, ...released),
        ]);
      },
    );
  },
);

describe('other presses (C15)', () => {
  it('should widen a button item while Space is held', async () => {
    const { carousel, items } = await createCarousel();
    // A script's focus after a key is visible, and the item is large already.
    items[0]!.focus();
    await userEvent.keyboard('[Space>]');
    onTestFinished(async () => {
      await userEvent.keyboard('[/Space]');
    });
    await settle(carousel);
    const pressed = shownOf(carousel);
    await userEvent.keyboard('[/Space]');
    await settle(carousel);

    expect([pressed, shownOf(carousel)]).toEqual([
      placesNear(0, [-4, 194], [198, 118], [324, 56]),
      REST,
    ]);
  });

  it.each<readonly [string, ItemTag, boolean]>([
    ['a plain item', 'mx-carousel-item', false],
    ['a disabled button item', 'mx-carousel-button-item', true],
    ['a disabled link item', 'mx-carousel-link-item', true],
  ])('should change nothing for %s', async (_, tag, disabled) => {
    const { carousel, items } = await createCarousel({
      tags: Array.from({ length: 10 }, () => tag),
    });
    items[1]!.toggleAttribute('disabled', disabled);
    await arranged();
    await press(items[1]!);
    await settle(carousel);

    expect(shownOf(carousel)).toEqual(REST);
  });

  it('should end the press of an item that is disabled', async () => {
    const { carousel, items } = await createCarousel();
    await press(items[1]!);
    await settle(carousel);
    items[1]!.toggleAttribute('disabled', true);
    await settle(carousel);

    expect(shownOf(carousel)).toEqual(REST);
  });

  it('should keep the neighbors of a pressed item when an item is added elsewhere', async () => {
    const { carousel, items } = await createCarousel();
    await press(items[1]!);
    await settle(carousel);
    items[5]!.remove();
    await settle(carousel);

    expect(shownOf(carousel)).toEqual(
      placesNear(0, [0, 182], [190, 130], [328, 52]),
    );
  });

  it('should give the new neighbors way when the item beside a pressed one is removed', async () => {
    const { carousel, items } = await createCarousel();
    await press(items[1]!);
    await settle(carousel);
    items[2]!.remove();
    await settle(carousel);

    expect(shownOf(carousel)).toEqual(
      placesNear(0, [0, 182], [190, 130], [328, 52]),
    );
  });
});

describe('a held item that is hidden and shown again (C32)', () => {
  /** The second item is the only one that takes focus. */
  async function createShownAgain(): Promise<
    Readonly<{ carousel: HTMLElement; tabIndexWhileHidden: string | null }>
  > {
    const { carousel, items } = await createCarousel({
      tags: [
        'mx-carousel-item',
        'mx-carousel-button-item',
        'mx-carousel-item',
        'mx-carousel-item',
        'mx-carousel-item',
      ],
    });
    await press(items[1]!);
    await settle(carousel);
    items[1]!.hidden = true;
    await arranged();
    await finishMotion(carousel);
    const tabIndexWhileHidden = carousel.getAttribute('tabindex');
    items[1]!.hidden = false;
    await arranged();
    await finishMotion(carousel);
    await settle(carousel);

    return { carousel, tabIndexWhileHidden };
  }

  it('should have the places of a held item', async () => {
    const { carousel } = await createShownAgain();

    expect(shownOf(carousel)).toEqual(
      placesNear(0, [0, 182], [190, 130], [328, 52]),
    );
  });

  it('should have its place at rest after the release', async () => {
    const { carousel } = await createShownAgain();
    await commands.pointerRelease();
    await settle(carousel);

    expect(shownOf(carousel)).toEqual(REST);
  });

  it('should take the tab stop back from the host', async () => {
    const { carousel, tabIndexWhileHidden } = await createShownAgain();

    expect([tabIndexWhileHidden, carousel.getAttribute('tabindex')]).toEqual([
      '0',
      null,
    ]);
  });
});

it('should lay out the content of a pressed large item at least as wide as its box (C16)', async () => {
  const { carousel, items } = await createCarousel();
  const content = items[0]!.shadowRoot!.querySelector('.content')!;
  const rest = content.getBoundingClientRect().width;
  await press(items[0]!);
  await settle(carousel);

  expect([
    rest,
    boxOf(items[0]!).getBoundingClientRect().width,
    content.getBoundingClientRect().width,
  ]).toEqual([near(186), near(194), near(194)]);
});

it(
  'should change the width at once under reduced motion (C17)',
  { tags: ['playwright'] },
  async () => {
    await setReducedMotion(true);
    onTestFinished(async () => {
      await setReducedMotion(false);
    });
    const { carousel, items } = await createCarousel();
    await press(items[0]!);
    await nextFrame();

    expect(shownOf(carousel)).toEqual(placesNear(0, [-4, 194], [198, 182]));
  },
);
