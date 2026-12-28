/**
 * `repo:RD-222` properties 9, 10, 12 and 13: focus, the host's tab stop and the
 * roles and names, by the rows C6, C7, C9, C35 and C38 of
 * `.plan/carousel-1/carousel-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame, setReducedMotion } from '../browser.ts';
import { focusFirst, SHIFT_TAB, TAB } from '../focus-indicator.ts';
import {
  arranged,
  boxOf,
  type CarouselFixture,
  createCarousel,
  createItem,
  drawnPlaceOf,
  type ItemTag,
  scrollInline,
  scrollRested,
} from './carousel.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

const wait = async (ms: number): Promise<void> =>
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const plain = (count: number): readonly ItemTag[] =>
  Array.from({ length: count }, () => 'mx-carousel-item');

function pressKey(item: Element, key: string): void {
  boxOf(item).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      composed: true,
    }),
  );
}

/** Waits until the item is at rest at the large width, wholly in view. */
async function expectLarge(item: HTMLElement, width = 186): Promise<void> {
  await expect
    .poll(
      () => {
        const place = drawnPlaceOf(item);
        return (
          Math.abs(place.width - width) < 0.5 &&
          place.start > -0.5 &&
          place.start + place.width < 380.5
        );
      },
      // The browser's smooth scroll over nine stops.
      { timeout: 4000 },
    )
    .toBe(true);
}

describe('the items’ tab stop (C6)', () => {
  it('should be one, which the arrow keys move', async () => {
    const { carousel, items } = await createCarousel();
    const after = document.createElement('button');
    carousel.after(after);
    items[0]!.focus();
    const visited = [document.activeElement];

    for (const key of [
      '{ArrowRight}',
      '{ArrowRight}',
      '{ArrowLeft}',
      '{End}',
      '{ArrowRight}',
      '{Home}',
      '{ArrowLeft}',
      TAB,
      SHIFT_TAB,
    ]) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      await userEvent.keyboard(key);
      visited.push(document.activeElement);
    }

    expect(visited).toEqual([
      items[0],
      items[1],
      items[2],
      items[1],
      items[9],
      items[9],
      items[0],
      items[0],
      after,
      items[0],
    ]);
  });

  it('should mirror the arrow keys from right to left', async () => {
    const { items } = await createCarousel({ dir: 'rtl' });
    items[0]!.focus();
    await userEvent.keyboard('{ArrowLeft}');

    expect(document.activeElement).toBe(items[1]);
  });

  it('should skip plain, disabled and hidden items', async () => {
    const { items } = await createCarousel({
      tags: [
        'mx-carousel-item',
        'mx-carousel-button-item',
        'mx-carousel-link-item',
        'mx-carousel-button-item',
        'mx-carousel-link-item',
      ],
    });
    items[2]!.toggleAttribute('disabled', true);
    items[3]!.hidden = true;
    await arranged();
    await focusFirst(items[0]!.parentElement!);
    const first = document.activeElement;
    await userEvent.keyboard('{ArrowRight}');

    // Firefox makes the scroll container a tab stop before its items.
    if (server.browser !== 'firefox') {
      expect(first).toBe(items[1]);
      expect(document.activeElement).toBe(items[4]);
    } else {
      expect(first).toBe(items[0]!.parentElement);
    }
  });

  it('should give a link that is enabled again the tab stop it has now', async () => {
    const { items } = await createCarousel({
      tags: ['mx-carousel-link-item', 'mx-carousel-link-item'],
    });
    items[0]!.toggleAttribute('disabled', true);
    await arranged();
    items[1]!.focus();
    items[0]!.toggleAttribute('disabled', false);
    await arranged();

    expect(items.map((item) => boxOf(item).getAttribute('tabindex'))).toEqual([
      '-1',
      null,
    ]);
  });

  it('should take the block axis’ arrow keys in full-screen', async () => {
    const { carousel, items } = await createCarousel({ layout: 'full-screen' });
    items[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    const across = document.activeElement;
    await userEvent.keyboard('{ArrowDown}');

    expect([across, document.activeElement]).toEqual([items[0], items[1]]);
    await expect.poll(() => carousel.scrollTop).toBeGreaterThan(215);
  });
});

describe('the item with visible focus (C6)', () => {
  it('should be brought to the large width when a key moves the focus on in the same frame', async () => {
    const { items } = await createCarousel();
    items[0]!.focus();
    pressKey(items[0]!, 'ArrowRight');

    expect(document.activeElement).toBe(items[1]);
    await expectLarge(items[1]!);
  });

  it.each(['ltr', 'rtl'] as const)(
    'should be brought to the large width by the keys, %s',
    async (dir) => {
      const { items } = await createCarousel({ dir });
      items[0]!.focus();
      await userEvent.keyboard(dir === 'ltr' ? '{ArrowRight}' : '{ArrowLeft}');
      await expectLarge(items[1]!);
      await userEvent.keyboard('{End}');
      await expectLarge(items[9]!);
      await userEvent.keyboard('{Home}');
      await expectLarge(items[0]!);
    },
  );

  it('should be brought to the large width by Tab', async () => {
    const { carousel, items } = await createCarousel();
    items[2]!.focus();
    const after = document.createElement('button');
    carousel.after(after);
    after.focus();
    await scrollInline(carousel, 0);
    await userEvent.keyboard(SHIFT_TAB);

    expect(document.activeElement).toBe(items[2]);
    await expectLarge(items[2]!);
  });

  it(
    'should be at the last stop in the frame after End under reduced motion (C35)',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      onTestFinished(async () => {
        await setReducedMotion(false);
      });
      const { carousel, items } = await createCarousel();
      items[0]!.focus();
      const inNextFrame = new Promise<number>((resolve) => {
        carousel.addEventListener(
          'keydown',
          () => {
            requestAnimationFrame(() => resolve(carousel.scrollLeft));
          },
          { once: true },
        );
      });
      await userEvent.keyboard('{End}');

      expect(await inNextFrame).toBeCloseTo(8 * 194, 0);
    },
  );

  // Firefox can end the first scroll halfway, at some of the times between the
  // two keys. So the row has twelve carousels, each with another time.
  it('should be at its stop when a second key soon after the first moves the focus back (C38)', async () => {
    const pairs = Array.from(
      { length: 12 },
      (_, index) =>
        ({
          dir: index % 2 ? 'rtl' : 'ltr',
          back: index % 3 ? 'Home' : index % 2 ? 'ArrowRight' : 'ArrowLeft',
          gap: 8 + index * 3,
        }) as const,
    );
    const fixtures: CarouselFixture[] = [];

    for (const { dir } of pairs) {
      // oxlint-disable-next-line no-await-in-loop -- one carousel after another
      fixtures.push(await createCarousel({ height: 48, dir }));
    }

    const positions = await Promise.all(
      fixtures.map(async ({ carousel, items }, index) => {
        const { dir, back, gap } = pairs[index]!;
        await wait(index * 60);
        items[0]!.focus();
        pressKey(items[0]!, dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
        await wait(gap);
        pressKey(items[1]!, back);
        await scrollRested(carousel);

        return Math.round(Math.abs(carousel.scrollLeft));
      }),
    );

    expect(positions).toEqual(pairs.map(() => 0));
  });

  it('should stay where it is when a press focuses it', async () => {
    const { carousel, items } = await createCarousel();
    const { left, top, width, height } = boxOf(
      items[2]!,
    ).getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
    await commands.pointerRelease();

    for (let frame = 0; frame < 10; frame++) {
      // oxlint-disable-next-line no-await-in-loop -- one frame after another
      await nextFrame();
    }

    expect(carousel.scrollLeft).toBe(0);
  });
});

describe('the host’s tabindex (C7)', () => {
  it('should be absent with an item that takes focus', async () => {
    const { carousel } = await createCarousel();

    expect(carousel).not.toHaveAttribute('tabindex');
  });

  it('should be 0 with plain items alone', async () => {
    const { carousel } = await createCarousel({ tags: plain(5) });

    expect(carousel).toHaveAttribute('tabindex', '0');
  });

  it('should come and go with the last item that takes focus', async () => {
    const { carousel, items } = await createCarousel({
      tags: ['mx-carousel-button-item', ...plain(4)],
    });
    const read: Array<string | null> = [];

    for (const change of [
      () => items[0]!.toggleAttribute('disabled', true),
      () => items[0]!.toggleAttribute('disabled', false),
      () => items[0]!.toggleAttribute('hidden', true),
      () => items[0]!.toggleAttribute('hidden', false),
      () => items[0]!.remove(),
      () => carousel.append(createItem()),
    ]) {
      change();
      // oxlint-disable-next-line no-await-in-loop -- one change after another
      await arranged();
      read.push(carousel.getAttribute('tabindex'));
    }

    expect(read).toEqual(['0', null, '0', null, '0', null]);
  });

  it.each(['-1', '0', '3'])(
    'should be the page’s own %s with items that take focus and without',
    async (value) => {
      const carousel = document.createElement('mx-carousel');
      carousel.setAttribute('tabindex', value);
      const button = createItem();
      carousel.append(button, createItem('mx-carousel-item'));
      document.body.append(carousel);
      await arranged();
      const before = carousel.getAttribute('tabindex');
      button.remove();
      await arranged();

      expect([before, carousel.getAttribute('tabindex')]).toEqual([
        value,
        value,
      ]);
    },
  );

  it('should stay the page’s 0 over the component’s 0 when an item that takes focus comes', async () => {
    const { carousel } = await createCarousel({ tags: plain(5) });
    carousel.setAttribute('tabindex', '0');
    await arranged();
    carousel.append(createItem());
    await arranged();

    expect(carousel).toHaveAttribute('tabindex', '0');
  });

  it('should let Tab reach an item', async () => {
    const { carousel, items } = await createCarousel();
    await focusFirst(carousel);

    if (server.browser === 'firefox') {
      await userEvent.keyboard(TAB);
    }

    expect(document.activeElement).toBe(items[0]);
  });

  it('should let Tab reach a carousel of plain items', async () => {
    const { carousel } = await createCarousel({ tags: plain(5) });
    await focusFirst(carousel);

    expect(document.activeElement).toBe(carousel);
  });
});

describe('the roles and the names (C9)', () => {
  it.runIf(server.browser === 'chromium')(
    'should be a list of items named by their labels, also a faded one',
    async () => {
      await createCarousel({
        tags: [
          'mx-carousel-button-item',
          'mx-carousel-item',
          'mx-carousel-link-item',
        ],
      });
      const list = await commands.readAccessibilityTree('mx-carousel', true);
      type Node = typeof list;
      const read = (node: Node): readonly unknown[] => {
        if (node.role === 'StaticText') {
          return [node.name];
        }

        const children = node.children.flatMap(read);

        return node.role === 'generic'
          ? children
          : [[node.role, node.name, children]];
      };

      expect(read(list)).toEqual([
        [
          'list',
          'Places',
          [
            ['listitem', '', [['button', 'Place 1', ['Place 1']]]],
            ['listitem', '', ['Place 2']],
            ['listitem', '', [['link', 'Place 3', ['Place 3']]]],
          ],
        ],
      ]);
    },
  );
});
