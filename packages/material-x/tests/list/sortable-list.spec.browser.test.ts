import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/list/sortable-list.ts';
import {
  capture,
  nextFrame,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import { cornersOf } from './list-item-press.fixtures.ts';

type ItemTag = 'mx-list-item' | 'mx-list-button-item' | 'mx-list-link-item';

type ItemOptions = Readonly<{
  tag: ItemTag;
  handle?: boolean;
  selected?: boolean;
}>;

type Values = Readonly<Record<string, string | number>>;

const LIFTED_ITEMS: ReadonlyArray<readonly [string, ItemOptions]> = [
  ['a static item', { tag: 'mx-list-item' }],
  ['a static item by its handle', { tag: 'mx-list-item', handle: true }],
  ['a button item', { tag: 'mx-list-button-item' }],
  ['a button item by its handle', { tag: 'mx-list-button-item', handle: true }],
  ['a selected button item', { tag: 'mx-list-button-item', selected: true }],
  ['a link item', { tag: 'mx-list-link-item' }],
  ['a link item by its handle', { tag: 'mx-list-link-item', handle: true }],
  [
    'a selected link item by its handle',
    { tag: 'mx-list-link-item', handle: true, selected: true },
  ],
];

const INTERACTIVE_ITEMS = LIFTED_ITEMS.filter(
  ([, { tag }]) => tag !== 'mx-list-item',
);

/** A landing and a fade on a busy machine take longer than a poll's 1 s. */
const SETTLING = { timeout: 5000 };

/** The tokens that color the item's content, with the slot each one colors. */
const CONTENT_COLORS = [
  ['label-text.color', '.label'],
  ['overline.color', '.overline'],
  ['supporting-text.color', '.support'],
  ['leading-icon.color', '[data-part=lead]'],
  ['trailing-icon.color', '[data-part=trail]'],
  ['trailing-supporting-text.color', '[data-part=text]'],
] as const;

const CONTENT_TOKENS = CONTENT_COLORS.map(([token]) => token);

async function resolveReorder(
  state: string,
  tokens: readonly string[],
): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract: 'list.reorder',
    state,
    tokens,
  });
  return values;
}

function createPart(slot: string, part: string, icon: boolean): HTMLElement {
  const element = document.createElement('span');
  element.slot = slot;
  element.dataset['part'] = part;
  element.toggleAttribute('data-icon', icon);
  element.textContent = part;
  return element;
}

/** A sortable list whose first item has content in each of its slots. */
async function createList({
  tag,
  handle = false,
  selected = false,
}: ItemOptions): Promise<readonly [HTMLElement, HTMLElement]> {
  const list = document.createElement('mx-sortable-list');
  list.style.setProperty('--_drag-duration', '0s');
  const item = document.createElement(tag);
  const lead = createPart('lead', 'lead', true);
  // An interactive item takes a handle in `actions` alone.
  const grip =
    tag === 'mx-list-item' ? lead : createPart('actions', 'grip', true);
  grip.toggleAttribute('data-handle', handle);

  if (handle && grip !== lead) {
    item.append(grip);
  }

  item.append(
    lead,
    createPart('overline', 'overline', false),
    'Label',
    createPart('support', 'support', false),
    createPart('trail', 'trail', true),
    createPart('trail', 'text', false),
  );
  item.toggleAttribute('selected', selected);
  if (tag === 'mx-list-link-item') {
    item.setAttribute('href', '#target');
  }
  list.append(item, document.createElement('mx-list-item'));
  document.body.append(list);
  await nextFrame();
  return [list, item];
}

/**
 * The item's container: an interactive item's control, or the host of a static
 * item or of one with `actions`.
 */
function containerOf(item: HTMLElement): HTMLElement {
  return item.querySelector('[slot=actions]')
    ? item
    : (item.shadowRoot!.querySelector<HTMLElement>('.host') ?? item);
}

function partOf(item: HTMLElement, selector: string): Element {
  return (selector.startsWith('.') ? item.shadowRoot! : item).querySelector(
    selector,
  )!;
}

/** The colors that the item paints: its container's, and its content's. */
function paintedColors(item: HTMLElement): Record<string, readonly number[]> {
  return {
    'container.color': srgb(
      getComputedStyle(containerOf(item)).backgroundColor,
    ),
    ...Object.fromEntries(
      CONTENT_COLORS.map(([token, selector]) => [
        token,
        srgb(getComputedStyle(partOf(item, selector)).color),
      ]),
    ),
  };
}

/** The color drawn on a place of the item's native element without content. */
async function drawnOn(item: HTMLElement): Promise<readonly number[]> {
  const { data, width, height } = await capture(item);
  const index = (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4;
  return [...data.subarray(index, index + 3)];
}

/**
 * Whether the hover layer and the press wave have an opacity, at the end of the
 * hover layer's transition, which starts with the lift.
 */
function layersOf(item: HTMLElement): readonly boolean[] {
  const ripple = partOf(item, '.ripple');

  for (const animation of ripple.getAnimations({ subtree: true })) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    }
  }

  return ['::before', '::after'].map(
    (layer) => Number(getComputedStyle(ripple, layer).opacity) > 0,
  );
}

/** Resolves once no transition and no fade of the item's ripple runs. */
async function whenLayersRest(item: HTMLElement): Promise<void> {
  await expect
    .poll(
      () => partOf(item, '.ripple').getAnimations({ subtree: true }).length,
      SETTLING,
    )
    .toBe(0);
}

async function sleep(duration: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, duration);
  });
}

/**
 * Hovers the item's handle, or its label, and lifts it from there.
 *
 * @returns The point of the press.
 */
async function lift(item: HTMLElement): Promise<readonly [number, number]> {
  const target = item.querySelector('[data-handle]') ?? partOf(item, '.label');
  const { left, top, width, height } = target.getBoundingClientRect();
  const [x, y] = [left + width / 2, top + height / 2];
  await commands.pointerMove(x, y, 1);
  await commands.pointerPress(x, y);
  await commands.pointerMove(x, y + 12, 3);
  expect(item.matches(':state(drag):popover-open')).toBe(true);
  return [x, y];
}

afterEach(async () => {
  // A row that fails mid-gesture leaves the button down.
  await commands.pointerRelease().catch(() => {});
  await commands.emulateForcedColors(false).catch(() => {});
});

describe('mx-sortable-list reorder contract', () => {
  describe.each(LIFTED_ITEMS)('of %s in a pointer drag', (_, options) => {
    it('should render the container and content colors at once', async () => {
      const values = await resolveReorder('lifted', [
        'container.color',
        ...CONTENT_TOKENS,
      ]);
      const [, item] = await createList(options);

      await lift(item);

      expect(paintedColors(item)).toEqual(
        Object.fromEntries(
          Object.entries(values).map(([token, value]) => [
            token,
            srgb(resolveComputed('color', String(value))),
          ]),
        ),
      );
    });

    it('should render the shape', async () => {
      const values = await resolveReorder('lifted', [
        'container.expressive.shape',
      ]);
      const [, item] = await createList(options);

      await lift(item);

      await expect
        .poll(() => cornersOf(containerOf(item))[0])
        .toBe(pixels(values['container.expressive.shape']!));
    });

    it('should render the resting colors again after the drop', async () => {
      const [, item] = await createList(options);
      const rest = paintedColors(item);

      await lift(item);
      await commands.pointerRelease();
      await expect.poll(() => item.matches(':popover-open')).toBe(false);

      expect(paintedColors(item)).toEqual(rest);
    });
  });

  describe.each(INTERACTIVE_ITEMS)('of the state layer on %s', (_, options) => {
    // A press wave ends 375 ms after the press. The first hold reaches its
    // fade, and the others are past it.
    it.each([
      [300, 'at rest', 0],
      [1000, 'at rest', 0],
      [1000, 'after a further move', 8],
    ] as const)(
      'should draw it on the item held for %i ms, %s (#1366)',
      async (hold, __, way) => {
        const values = await resolveReorder('lifted', [
          'container.color',
          'state-layer.color',
          'state-layer.opacity',
        ]);
        const color = (token: string) =>
          srgb(resolveComputed('color', String(values[token]))).slice(0, 3);
        const layer = color('state-layer.color');
        const opacity = Number(values['state-layer.opacity']);
        const expected = color('container.color').map(
          (channel, index): unknown =>
            // Each engine rounds the blend in its own way.
            expect.closeTo(
              layer[index]! * opacity + channel * (1 - opacity),
              -0.5,
            ),
        );
        const [, item] = await createList(options);

        const [x, y] = await lift(item);
        await sleep(hold);
        if (way) {
          await commands.pointerMove(x, y + 12 + way, 3);
        }

        expect(await drawnOn(item)).toEqual(expected);
      },
    );

    it('should draw it without the press wave, whose opacity would add to it', async () => {
      const [, item] = await createList(options);

      await lift(item);

      expect(layersOf(item)).toEqual([true, false]);
    });

    it('should draw none after the drop, with the pointer away', async () => {
      const [, item] = await createList(options);

      await lift(item);
      await commands.pointerRelease();
      await commands.pointerMove(innerWidth - 1, innerHeight - 1, 1);
      await expect
        .poll(() => item.matches(':state(drag), :popover-open'), SETTLING)
        .toBe(false);
      await whenLayersRest(item);

      // The container's own color, with nothing over it.
      expect(await drawnOn(item)).toEqual(
        paintedColors(item)['container.color']!.slice(0, 3),
      );
    });
  });

  it.each(['mx-list-button-item', 'mx-list-link-item'] as const)(
    'should draw no state layer on %s in a key move',
    async (tag) => {
      const [list, item] = await createList({ tag });
      const seen: unknown[] = [];
      list.addEventListener('reorder', () => {
        // A wave at rest has an opacity and no width.
        seen.push([
          item.matches(':state(drag)'),
          layersOf(item)[0],
          getComputedStyle(partOf(item, '.ripple'), '::after').width,
        ]);
      });

      await commands.pointerMove(innerWidth - 1, innerHeight - 1, 1);
      item.focus();
      await userEvent.keyboard('{ArrowDown}');

      expect(seen).toEqual([[true, false, '0px']]);
    },
  );

  describe('in forced colors', { tags: ['playwright'] }, () => {
    it.each(INTERACTIVE_ITEMS)(
      'should draw no state layer on %s in a pointer drag',
      async (_, options) => {
        await commands.emulateForcedColors(true);
        const [, item] = await createList(options);

        await lift(item);

        expect(getComputedStyle(partOf(item, '.ripple')).display).toBe('none');
      },
    );
  });

  it('should render the drop zone in its color, opaque', async () => {
    const values = await resolveReorder('default', ['drop-zone.color']);
    const [list, item] = await createList({ tag: 'mx-list-item' });

    await lift(item);

    const zone = getComputedStyle(
      list.querySelector('[data-drag-placeholder]')!,
    );
    expect([srgb(zone.backgroundColor), zone.opacity]).toEqual([
      srgb(resolveComputed('color', String(values['drop-zone.color']))),
      '1',
    ]);
  });

  it('should take the disabled look of a button item that is disabled during its drag', async () => {
    const [, item] = await createList({
      tag: 'mx-list-button-item',
      handle: true,
    });
    const read = () => ({
      ...paintedColors(item),
      shape: getComputedStyle(containerOf(item)).borderTopLeftRadius,
      opacity: getComputedStyle(partOf(item, '.label')).opacity,
    });
    item.toggleAttribute('disabled', true);
    await nextFrame();
    const atRest = read();
    item.toggleAttribute('disabled', false);
    await nextFrame();

    await lift(item);
    item.toggleAttribute('disabled', true);

    await expect.poll(read).toEqual(atRest);
  });

  it.each(LIFTED_ITEMS)(
    "should keep the consumer's container color and shape on %s",
    async (_, options) => {
      const [, item] = await createList(options);
      item.style.setProperty('--md-list-item-container-color', 'rgb(9, 9, 9)');
      item.style.setProperty('--md-list-item-container-shape', '33px');
      await nextFrame();

      await lift(item);

      const style = getComputedStyle(containerOf(item));
      await expect
        .poll(() => [
          srgb(style.backgroundColor),
          cornersOf(containerOf(item))[0],
        ])
        .toEqual([[9, 9, 9, 1], 33]);
    },
  );

  it("should keep the consumer's list shape on the drop zone", async () => {
    const [list, item] = await createList({ tag: 'mx-list-item' });
    list.style.setProperty('--md-list-container-shape', '33px');

    await lift(item);

    expect(
      getComputedStyle(list.querySelector('[data-drag-placeholder]')!)
        .borderTopLeftRadius,
    ).toBe('33px');
  });
});
