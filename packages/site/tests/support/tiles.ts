/**
 * The components' tiles (`repo:RD-172` property 5) as the rows of the Components
 * page and of Home read them.
 */
import type { DefaultTreeAdapterMap } from 'parse5';
import type { Page } from 'playwright';
import { byClass, byTag, plainText } from './home.ts';
import { attribute, type Element as Element5 } from './spec.ts';

export type DrawnTile = Readonly<{
  name: string;
  status: string;
  tag: string | null;
  glyph: string | undefined;
  href: string | undefined;
  preview: Element5;
}>;

/** Each tile under `node`, as the page draws it. */
export function readTiles(
  node: DefaultTreeAdapterMap['parentNode'],
): DrawnTile[] {
  return byClass(node, 'tile').map((tile) => {
    const status = byClass(tile, 'tile-status')[0]!;
    const [code] = byTag(status, 'code');
    const tag = code ? plainText(code) : null;
    const name = byClass(tile, 'tile-name')[0]!;

    return {
      name: plainText(name),
      status: plainText(status)
        .slice(0, tag ? -tag.length : undefined)
        .trim(),
      tag,
      // The preview comes first, and its elements can have a `glyph` too.
      glyph: attribute(byClass(name, 'glyph')[0]!, 'data-status'),
      href: attribute(tile, 'href'),
      preview: byClass(tile, 'tile-preview')[0]!,
    };
  });
}

/**
 * What is wrong in the tiles of each list of `page` that `list` selects: a
 * tile wider than its column, and a preview that isn't drawn whole.
 */
export function findCutPreviews(page: Page, list: string): Promise<string[]> {
  return page.evaluate((selector) => {
    const found: string[] = [];

    const hasEmptyBox = ({
      backgroundColor,
      backgroundImage,
      borderStyle,
      boxShadow,
    }: CSSStyleDeclaration) =>
      backgroundColor === 'rgba(0, 0, 0, 0)' &&
      backgroundImage === 'none' &&
      borderStyle === 'none' &&
      boxShadow === 'none';

    /**
     * Whether `element` and its pseudo-elements paint nothing, such as a press
     * target.
     */
    const isUnpainted = (element: Element) =>
      element.localName === 'div' &&
      element.childNodes.length === 0 &&
      hasEmptyBox(getComputedStyle(element)) &&
      ['::before', '::after'].every((pseudo) => {
        const style = getComputedStyle(element, pseudo);

        return (
          style.content === 'none' ||
          (style.content === '""' && hasEmptyBox(style))
        );
      });

    /** The boxes of the preview in `area` that aren't whole. */
    const check = (
      name: string,
      area: DOMRect,
      parent: Element | ShadowRoot,
    ) => {
      for (const element of parent.children) {
        const box = element.getBoundingClientRect();
        const { clipPath, display, overflowX, overflowY } =
          getComputedStyle(element);

        // A `display: contents` host has no box, and what it holds has.
        if (
          display !== 'contents' &&
          !element.checkVisibility({ visibilityProperty: true })
        ) {
          continue;
        }

        if (isUnpainted(element)) {
          continue;
        }

        if (
          box.width > 0 &&
          box.height > 0 &&
          (box.left < area.left - 0.5 ||
            box.right > area.right + 0.5 ||
            box.top < area.top - 0.5 ||
            box.bottom > area.bottom + 0.5)
        ) {
          found.push(`${name}: ${element.localName} is outside`);
        }

        // An icon counts by its element's box: its name in letters, which
        // the icon font draws as one glyph, is wider. An SVG's shapes are
        // in its own viewport. A text clipped to nothing is read and not
        // painted, as a badge's label. A carousel cuts its items and has some
        // out of view.
        if (
          element.matches('mx-icon, svg, mx-carousel') ||
          clipPath !== 'none'
        ) {
          continue;
        }

        // A container that the user scrolls shows a part of its content.
        if (overflowY === 'scroll') {
          continue;
        }

        if (
          (overflowX !== 'visible' &&
            element.scrollWidth > element.clientWidth + 1) ||
          (overflowY !== 'visible' &&
            element.scrollHeight > element.clientHeight + 1)
        ) {
          found.push(`${name}: ${element.localName} cuts its content`);
        }

        if (element.shadowRoot) {
          check(name, area, element.shadowRoot);
        }

        check(name, area, element);
      }
    };

    for (const list of document.querySelectorAll(selector)) {
      const column = Number.parseFloat(
        getComputedStyle(list).gridTemplateColumns,
      );

      for (const tile of list.querySelectorAll('.tile')) {
        const name = tile.querySelector('.tile-name')!.textContent.trim();
        const preview = tile.querySelector('.tile-preview')!;

        for (const each of [tile, ...tile.children]) {
          if (each.getBoundingClientRect().width > column + 0.5) {
            found.push(`${name}: wider than its column`);
          }
        }

        check(name, preview.getBoundingClientRect(), preview);
      }
    }

    return found;
  }, list);
}

export type TileLayout = Readonly<{
  /** The tiles whose card hasn't the box of their list item. */
  misfit: readonly string[];
  /** The distances between the cards of two adjacent columns. */
  columns: readonly number[];
  /** The distances between the cards of two adjacent rows. */
  rows: readonly number[];
  /** The names that take more than one line. */
  wrapped: readonly string[];
}>;

/**
 * The boxes of the cards in each list of `page` that `list` selects, against
 * their list items. A card is the native link that `mx-link-card` draws. Each
 * distance is rounded to 0.1px.
 */
export function readTileLayout(page: Page, list: string): Promise<TileLayout> {
  return page.evaluate((selector) => {
    const misfit: string[] = [];
    const columns: number[] = [];
    const rows: number[] = [];
    const wrapped: string[] = [];
    const round = (value: number) => Math.round(value * 10) / 10;

    for (const each of document.querySelectorAll(selector)) {
      const cards = [...each.children].map((item) => {
        const tile = item.querySelector('.tile')!;
        const name = tile.querySelector('.tile-name')!;
        const text = name.textContent.trim();
        const card = tile
          .shadowRoot!.querySelector('a')!
          .getBoundingClientRect();
        const cell = item.getBoundingClientRect();

        if (
          (['left', 'right', 'top', 'bottom'] as const).some(
            (edge) => Math.abs(card[edge] - cell[edge]) > 0.5,
          )
        ) {
          misfit.push(text);
        }

        if (
          name.getBoundingClientRect().height >
          1.5 * Number.parseFloat(getComputedStyle(name).lineHeight)
        ) {
          wrapped.push(text);
        }

        return card;
      });
      const tops = [...new Set(cards.map(({ top }) => Math.round(top)))];

      for (const [index, card] of cards.entries()) {
        const next = cards[index + 1];

        if (next && Math.round(next.top) === Math.round(card.top)) {
          columns.push(round(next.left - card.right));
        }
      }

      for (const [index, top] of tops.entries()) {
        const below = tops[index + 1];

        if (below !== undefined) {
          const bottom = Math.max(
            ...cards
              .filter((card) => Math.round(card.top) === top)
              .map((card) => card.bottom),
          );
          const next = Math.min(
            ...cards
              .filter((card) => Math.round(card.top) === below)
              .map((card) => card.top),
          );
          rows.push(round(next - bottom));
        }
      }
    }

    return { misfit, columns, rows, wrapped };
  }, list);
}
