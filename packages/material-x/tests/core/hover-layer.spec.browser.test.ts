import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/carousel/carousel-button-item.ts';
import '../../src/carousel/carousel-link-item.ts';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/list/list.ts';
import { nextFrame } from '../browser.ts';

type LayerCase = readonly [
  name: string,
  create: () => HTMLElement,
  set: string,
];

const FAB_COLORS = [null, 'primary', 'secondary'] as const;
const FAB_SIZES = [null, 'medium', 'large'] as const;
const FAB_EXTENDED = [null, 'open', 'closed'] as const;

function createFAB(
  tag: 'mx-fab' | 'mx-link-fab',
  attributes: Readonly<Record<string, string | null>>,
): HTMLElement {
  const fab = document.createElement(tag);

  for (const [name, value] of Object.entries(attributes)) {
    if (value !== null) {
      fab.setAttribute(name, value);
    }
  }

  const icon = document.createElement('span');
  icon.slot = 'icon';
  icon.textContent = '+';
  fab.append(icon);

  if (attributes['extended']) {
    fab.append('Compose');
  }

  document.body.append(fab);

  return fab;
}

/**
 * The set whose state layer opacities a FAB's tokens name: the color's, the
 * tertiary one's without a color, its container's when the FAB is tonal, and
 * the extended FAB's when it has `extended`.
 */
function fabSet(
  color: string | null,
  tonal: boolean,
  extended: string | null,
): string {
  const name = `${color ?? 'tertiary'}${tonal ? '-container' : ''}`;

  return `md.comp.${extended ? 'extended-fab' : 'fab'}.${name}`;
}

const FAB_CASES: readonly LayerCase[] = FAB_COLORS.flatMap((color) =>
  [false, true].flatMap((tonal) =>
    FAB_SIZES.flatMap((size) =>
      FAB_EXTENDED.map((extended): LayerCase => {
        const attributes = {
          color,
          tonal: tonal ? '' : null,
          size,
          extended,
        };
        const name = Object.entries(attributes)
          .filter(([, value]) => value !== null)
          .map(([key, value]) => (value ? `[${key}=${value}]` : `[${key}]`))
          .join('');

        return [
          `mx-fab${name}`,
          () => createFAB('mx-fab', attributes),
          fabSet(color, tonal, extended),
        ];
      }),
    ),
  ),
);

const LINK_FAB_CASE: LayerCase = [
  'mx-link-fab',
  () => createFAB('mx-link-fab', { href: '#target' }),
  fabSet(null, false, null),
];

function createListItem(
  tag: 'mx-list-button-item' | 'mx-list-link-item',
  selected: boolean,
): HTMLElement {
  const list = document.createElement('mx-list');
  const item = document.createElement(tag);
  item.textContent = 'Inbox';
  item.toggleAttribute('selected', selected);

  if (tag === 'mx-list-link-item') {
    item.setAttribute('href', '#target');
  }

  list.append(item);
  document.body.append(list);

  return item;
}

const LIST_CASES: readonly LayerCase[] = (
  ['mx-list-button-item', 'mx-list-link-item'] as const
).flatMap((tag) =>
  [false, true].map((selected): LayerCase => [
    `${tag}${selected ? '[selected]' : ''}`,
    () => createListItem(tag, selected),
    `md.comp.list.list-item${selected ? '.selected' : ''}`,
  ]),
);

const CAROUSEL_CASES: readonly LayerCase[] = (
  ['mx-carousel-button-item', 'mx-carousel-link-item'] as const
).map((tag) => [
  tag,
  () => {
    const item = document.createElement(tag);
    item.setAttribute('href', '#target');
    item.style.blockSize = '80px';
    document.body.append(item);

    return item;
  },
  'md.comp.carousel-item',
]);

/** The token of a set's hovered state layer opacity. */
function hoveredToken(set: string): string {
  return /^md\.comp\.(?:list|carousel-item)/u.test(set)
    ? `${set}.hover.state-layer.opacity`
    : `${set}.hovered.state-layer.opacity`;
}

async function resolve(token: string): Promise<number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });

  return Number(values[token]!);
}

function targetOf(host: HTMLElement): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

function rippleLayer(host: HTMLElement, pseudo: '::before' | '::after') {
  return getComputedStyle(host.shadowRoot!.querySelector('.ripple')!, pseudo);
}

afterEach(async () => {
  // A row that fails mid-press leaves the element down.
  await commands.pointerRelease().catch(() => {});
  await userEvent.unhover(document.body).catch(() => {});
  document.body.replaceChildren();
});

/*
 * The hover layer is the ripple's `::before`, and the press wave its
 * `::after`. A press under the pointer also hovers the host (#687).
 */
describe('FAB, interactive list item and carousel item state layer visual contract', () => {
  it.each([...FAB_CASES, LINK_FAB_CASE, ...LIST_CASES, ...CAROUSEL_CASES])(
    'should draw the hover layer at the hovered state layer opacity: %s',
    async (_, create, set) => {
      const host = create();
      await nextFrame();
      const expected = await resolve(hoveredToken(set));

      await userEvent.hover(targetOf(host));

      expect(host.matches(':hover')).toBe(true);
      expect(host.matches(':active')).toBe(false);
      await expect
        .poll(() => Number(rippleLayer(host, '::before').opacity))
        .toBe(expected);
    },
  );

  it.each([
    ...FAB_CASES.filter(([name]) => !/size|extended/u.test(name)),
    LINK_FAB_CASE,
    ...LIST_CASES,
    ...CAROUSEL_CASES,
  ])(
    'should draw the pointer press wave at the pressed state layer opacity: %s',
    async (_, create, set) => {
      const host = create();
      await nextFrame();
      const expected = await resolve(`${set}.pressed.state-layer.opacity`);
      const { left, top, width, height } =
        targetOf(host).getBoundingClientRect();

      await commands.pointerPress(left + width / 2, top + height / 2);
      await nextFrame();

      expect(host.matches(':hover:active')).toBe(true);
      expect(Number(rippleLayer(host, '::after').opacity)).toBe(expected);
    },
  );
});
