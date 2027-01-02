/**
 * The lines that a list item shows of its overline, its label and its
 * supporting text, at their own size and while a phone's browser enlarges every
 * text (#1422). The three items share the sheet.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/list/list.ts';
import { nextFrame } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';

const TAGS = [
  'mx-list-item',
  'mx-list-button-item',
  'mx-list-link-item',
] as const;

/** The item's texts, from its top to its foot. */
const PARTS = ['overline', 'label', 'support'] as const;

/** More than two lines at each size, in a list of 300px. */
const LONG =
  '24 new messages from your colleagues, your friends and everyone else who wrote to you today';

const SETTINGS = TAGS.flatMap((tag) =>
  [100, 130, 200].map((percent) => ({ tag, percent })),
);

/** A geometry tolerance for subpixel layout. */
const SUBPIXEL = 0.5;

async function createItem(
  tag: (typeof TAGS)[number],
  overline: string,
  support: string,
): Promise<HTMLElement> {
  const list = document.createElement('mx-list');
  list.style.inlineSize = '300px';
  list.innerHTML = `<${tag}><span slot="overline">${overline}</span><span>Inbox</span><span slot="support">${support}</span></${tag}>`;
  document.body.append(list);
  await nextFrame();

  return list.querySelector<HTMLElement>(tag)!;
}

/** How many lines the item shows of each text, and whether each is whole. */
function readLines(
  item: HTMLElement,
): ReadonlyArray<Readonly<{ lines: number; whole: boolean }>> {
  return PARTS.map((part) => {
    const slot = item.shadowRoot!.querySelector<HTMLSlotElement>(`.${part}`)!;
    const box = slot.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(slot.assignedElements()[0]!);
    const shown = [...range.getClientRects()].filter(
      ({ top }) => top < box.bottom - SUBPIXEL,
    );

    return {
      lines: shown.length,
      whole: shown.every(
        ({ top, bottom }) =>
          top >= box.top - SUBPIXEL && bottom <= box.bottom + SUBPIXEL,
      ),
    };
  });
}

/** Where the item's top, each text's top and foot, and the item's foot are. */
function readEdges(item: HTMLElement): readonly number[] {
  const { top, bottom } = (
    item.shadowRoot!.querySelector('.host') ?? item
  ).getBoundingClientRect();

  return [
    top,
    ...PARTS.flatMap((part) => {
      const box = item
        .shadowRoot!.querySelector(`.${part}`)!
        .getBoundingClientRect();

      return [box.top, box.bottom];
    }),
    bottom,
  ];
}

describe.each(TAGS)('%s lines', (tag) => {
  it('should show two lines of a longer supporting text and one of a longer overline', async () => {
    const item = await createItem(tag, LONG, LONG);

    expect(readLines(item)).toEqual([
      { lines: 1, whole: true },
      { lines: 1, whole: true },
      { lines: 2, whole: true },
    ]);
  });
});

// Only Chromium enlarges the text here.
describe.runIf(server.browser === 'chromium').each(SETTINGS)(
  '$tag with every text at $percent% (#1422)',
  ({ tag, percent }) => {
    afterEach(restoreText);

    it.each([
      ['of one line', 'Spec', 1],
      ['longer than two lines', LONG, 2],
    ])(
      'should show whole lines with a supporting text %s',
      async (_, support, lines) => {
        const item = await createItem(tag, 'Mail', support);
        await enlargeText(percent);

        expect(readLines(item)).toEqual([
          { lines: 1, whole: true },
          { lines: 1, whole: true },
          { lines, whole: true },
        ]);
      },
    );

    it('should be as high as its texts need', async () => {
      const item = await createItem(tag, 'Mail', LONG);
      await enlargeText(percent);
      const edges = readEdges(item);

      expect(edges).toEqual(edges.toSorted((a, b) => a - b));
    });
  },
);
