import { describe, expect, it } from 'vitest';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/icon/icon.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';

/**
 * A button's label stays on one line and the button is never narrower than it,
 * whatever its container is and breaks. A page lets the label break with
 * `white-space: normal` on the button's `impl` part, and the button then keeps
 * its height (#294).
 */

const BUTTONS = [
  { tag: 'mx-button', part: 'impl' },
  { tag: 'mx-link-button', part: 'impl' },
  { tag: 'mx-switch-button', part: 'impl' },
  // The split button's leading button, which draws its label.
  { tag: 'mx-split-button', part: 'leading-impl' },
] as const;

type Button = (typeof BUTTONS)[number];

const WORD = 'Download';
const WORD_CONTAINER = 60;
const WORDS = 'A button of several words';
const LONGEST_WORD = 'several';
const WORDS_CONTAINER = 80;

/** A geometry tolerance for subpixel layout. */
const SUBPIXEL = 0.5;

const CONTAINERS = [
  ['block container', ''],
  ['column flex container', 'display: flex; flex-direction: column;'],
  [
    'grid track with a minimum of 0',
    'display: grid; grid-template-columns: minmax(0, 1fr);',
  ],
] as const;

type Options = Readonly<{
  /** The label's text. */
  label: string;
  /** The container's width, or the page's when omitted. */
  width?: number;
  /** The container's other declarations. */
  container?: string;
  /** The declarations on the element. */
  element?: string;
  /** The declarations on the element's `impl` part. */
  part?: string;
  /** The markup before the label. */
  icon?: string;
}>;

type Reading = Readonly<{
  /** The lines of the label's text. */
  lines: number;
  /** Whether the label is inside the button's box on its four sides. */
  isInside: boolean;
  /** The width of the button's box, its implementation. */
  width: number;
  /** The height of the button's box. */
  height: number;
}>;

function getImplementation(element: Element): HTMLElement {
  const leading = element.shadowRoot!.querySelector('.lead');

  return (leading ?? element).shadowRoot!.querySelector<HTMLElement>('.host')!;
}

function readLabel(element: Element): Reading {
  const range = document.createRange();
  range.selectNodeContents(element.lastChild!);
  const label = range.getBoundingClientRect();
  const box = getImplementation(element).getBoundingClientRect();
  const tops = new Set(
    [...range.getClientRects()]
      .filter(({ width }) => width > 0)
      .map(({ top }) => Math.round(top)),
  );

  return {
    lines: tops.size,
    isInside:
      label.left >= box.left - SUBPIXEL &&
      label.right <= box.right + SUBPIXEL &&
      label.top >= box.top - SUBPIXEL &&
      label.bottom <= box.bottom + SUBPIXEL,
    width: box.width,
    height: box.height,
  };
}

async function read(
  { tag, part }: Button,
  {
    label,
    width,
    container = '',
    element = '',
    part: partStyle = '',
    icon = '',
  }: Options,
): Promise<Reading> {
  const frame = document.createElement('div');
  frame.style.cssText = `${
    width === undefined ? '' : `width: ${width}px;`
  } ${container}`;
  frame.innerHTML = `<style>${tag}::part(${part}) { ${partStyle} }</style><${tag} style="${element}">${icon}${label}</${tag}>`;
  document.body.append(frame);
  await whenFontsReady();
  await nextFrame();
  const reading = readLabel(frame.querySelector(tag)!);
  frame.remove();

  return reading;
}

describe.each(BUTTONS)('$tag label in a narrow container', (button) => {
  it.each(CONTAINERS)(
    'should be on one line inside a button of its full width in a %s',
    async (_, container) => {
      const { width, height } = await read(button, { label: WORDS });

      expect(
        await read(button, {
          label: WORDS,
          width: WORDS_CONTAINER,
          container,
        }),
      ).toStrictEqual({ lines: 1, isInside: true, width, height });
    },
  );

  it('should be inside a button that holds its icon too, in a column flex container', async () => {
    const options = {
      label: WORDS,
      icon: '<mx-icon slot="icon">check</mx-icon>',
    };
    const { width, height } = await read(button, options);

    expect(
      await read(button, {
        ...options,
        width: WORDS_CONTAINER,
        container: 'display: flex; flex-direction: column;',
      }),
    ).toStrictEqual({ lines: 1, isInside: true, width, height });
  });

  it.each([
    ['container', { container: 'overflow-wrap: anywhere;' }],
    ['element', { element: 'overflow-wrap: anywhere;' }],
    ['impl part', { part: 'overflow-wrap: anywhere;' }],
  ] satisfies ReadonlyArray<readonly [string, Partial<Options>]>)(
    'should keep a word on one line with overflow-wrap: anywhere on the %s',
    async (_, styles) => {
      const { width, height } = await read(button, { label: WORD });

      expect(width).toBeGreaterThan(WORD_CONTAINER);
      expect(
        await read(button, { label: WORD, width: WORD_CONTAINER, ...styles }),
      ).toStrictEqual({ lines: 1, isInside: true, width, height });
    },
  );
});

describe('mx-connected-button-group labels in a narrow container', () => {
  it('should each be on one line inside its button', async () => {
    const frame = document.createElement('div');
    frame.style.width = `${WORDS_CONTAINER}px`;
    frame.innerHTML =
      '<mx-connected-button-group><mx-button>In progress</mx-button><mx-button>Not started</mx-button></mx-connected-button-group>';
    document.body.append(frame);
    await whenFontsReady();
    await nextFrame();

    expect(
      [...frame.querySelectorAll('mx-button')].map((element) => {
        const { lines, isInside } = readLabel(element);

        return { lines, isInside };
      }),
    ).toStrictEqual([
      { lines: 1, isInside: true },
      { lines: 1, isInside: true },
    ]);
  });
});

describe.each(BUTTONS)(
  '$tag label with white-space: normal on its impl part',
  (button) => {
    it('should break between its words, down to its longest word, in a container with overflow-wrap: anywhere', async () => {
      const { width } = await read(button, { label: LONGEST_WORD });
      const wrapped = await read(button, {
        label: WORDS,
        width: 0,
        container: 'overflow-wrap: anywhere;',
        part: 'white-space: normal;',
      });

      expect(wrapped.lines).toBeGreaterThan(1);
      expect(wrapped.width).toBeCloseTo(width, 0);
    });

    it('should break inside a word with overflow-wrap: anywhere there too', async () => {
      const { lines, width } = await read(button, {
        label: WORD,
        width: WORD_CONTAINER,
        part: 'white-space: normal; overflow-wrap: anywhere;',
      });

      expect(lines).toBeGreaterThan(1);
      expect(width).toBeLessThanOrEqual(WORD_CONTAINER);
    });

    it("should leave the button at its size's container height", async () => {
      const { height } = await read(button, { label: WORDS });
      const wrapped = await read(button, {
        label: WORDS,
        width: WORDS_CONTAINER,
        part: 'white-space: normal;',
      });

      expect([wrapped.lines > 1, wrapped.height]).toStrictEqual([true, height]);
    });

    it('should leave the button at the height that --md-button-container-height sets', async () => {
      const wrapped = await read(button, {
        label: WORDS,
        width: WORDS_CONTAINER,
        element: '--md-button-container-height: 64px;',
        part: 'white-space: normal;',
      });

      expect([wrapped.lines > 1, wrapped.height]).toStrictEqual([true, 64]);
    });
  },
);
