/**
 * `repo:RD-197`: `mx-bottom-sheet`'s visual contract, B1, B2's heights, B4,
 * B8's scrim, B15 and B20 of `.plan/bottom-sheets-1/bottom-sheets-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import { expectedColor, pixels, resolveComputed, srgb } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import { createLongText } from '../scroller.fixtures.ts';
import {
  boxOf,
  createSheet,
  deepActiveElement,
  open,
  VARIANTS,
  WINDOW,
  type Sheet,
  type SheetOptions,
} from './bottom-sheet.fixtures.ts';

const PAGE = 'https://m3.material.io/components/bottom-sheets';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  width: {
    value: 640,
    source: `${PAGE}/specs, Measurements: Width, full width up to 640dp`,
    reviewed: '2026-12-23',
    reason: 'no token of md.comp.sheet.bottom gives the maximum width',
  },
  wideMargin: {
    value: 56,
    source: `${PAGE}/specs, Measurements: Top margin (window width > 640dp), 56dp; Start/end margin (window width > 640dp), 56dp`,
    reviewed: '2026-12-23',
    reason: 'no token of md.comp.sheet.bottom gives a margin',
  },
  topMargin: {
    value: 72,
    source: `${PAGE}/specs, Measurements: Top margin, 72dp`,
    reviewed: '2026-12-23',
    reason: 'no token of md.comp.sheet.bottom gives a margin',
  },
  handlePadding: {
    value: 16,
    source: `${PAGE}/specs, Measurements: Drag handle padding top/bottom, 16dp`,
    reviewed: '2026-12-30',
    reason: 'no token of md.comp.sheet.bottom gives the handle’s padding',
  },
  collapsedShare: {
    value: 0.5,
    source: `${PAGE}/guidelines, Visibility: capped at 50% of the screen height`,
    reviewed: '2026-12-23',
    reason: 'no token of md.comp.sheet.bottom gives a height',
  },
  scrimOpacity: {
    value: 0.32,
    source: 'repo:RD-197 property 6: the literal of mx-dialog (repo:RD-151)',
    reviewed: '2026-12-23',
    reason:
      'no page of the spec copy states the scrim’s opacity, and no set of the store has one',
  },
} as const;

async function resolve(
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'bottom-sheet',
    state: 'default',
    tokens,
  });

  return values;
}

/** An open sheet, its opening ended, in a window of `width`. */
async function openSheet(
  modal: boolean,
  {
    width = WINDOW.width,
    expanded = false,
    ...options
  }: SheetOptions & Readonly<{ width?: number; expanded?: boolean }> = {},
): Promise<Sheet> {
  const sheet = await createSheet(options);
  await page.viewport(width, WINDOW.height);
  await open(sheet, modal, expanded);

  return sheet;
}

/** The height of the handle's box, below which the content starts. */
async function resolveHandleBox(): Promise<number> {
  const values = await resolve(['drag-handle.height']);

  return (
    pixels(values['drag-handle.height']!) + 2 * LITERALS.handlePadding.value
  );
}

/** The y offsets of a box shadow's layers, in px. */
function shadowOffsets(shadow: string): number[] {
  return [...shadow.matchAll(/\) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/gu)].map(
    ([, , y]) => Number(y),
  );
}

afterEach(async () => {
  await page.viewport(WINDOW.width, WINDOW.height);
});

describe.each(VARIANTS)(
  'mx-bottom-sheet container, %s (B1)',
  (variant, modal) => {
    it('should render the container color, and its shape on the top corners', async () => {
      const values = await resolve([
        'container.color',
        'container.shape.top-left',
        'container.shape.top-right',
      ]);
      const { dialog } = await openSheet(modal);
      const style = getComputedStyle(dialog);

      expect([
        style.backgroundColor,
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
      ]).toEqual([
        resolveComputed('background-color', String(values['container.color'])),
        String(values['container.shape.top-left']),
        String(values['container.shape.top-right']),
        '0px',
        '0px',
      ]);
    });

    it('should cast the shadow of its elevation level', async () => {
      const token = `${variant}.container.elevation`;
      const values = await resolve([token]);
      const { dialog } = await openSheet(modal);

      // The penumbra is offset by 0.75px for each level.
      expect(shadowOffsets(getComputedStyle(dialog).boxShadow)[1]).toBe(
        Number(values[token]) * 0.75,
      );
    });

    it.each([
      [412, 412],
      [700, 700 - 2 * LITERALS.wideMargin.value],
      [800, LITERALS.width.value],
    ])(
      'should be centered at the bottom of a %dpx window, %dpx wide',
      async (width, expected) => {
        const box = boxOf(await openSheet(modal, { width }));

        expect([box.width, box.left, box.bottom]).toEqual([
          expected,
          (width - expected) / 2,
          WINDOW.height,
        ]);
      },
    );
  },
);

describe('mx-bottom-sheet in the window’s present width (B20)', () => {
  /** The sheet's width, and the margin above it. */
  const sizeOf = (sheet: Sheet) => {
    const { width, top } = boxOf(sheet);

    return [width, top];
  };

  it.each(VARIANTS)(
    'should fit a window that became narrower before a new %s sheet joined the page',
    async (_variant, modal) => {
      const former = await openSheet(modal, { width: 800 });
      former.host.remove();

      // The window changes before the new sheet is connected.
      expect(sizeOf(await openSheet(modal, { expanded: true }))).toEqual([
        WINDOW.width,
        LITERALS.topMargin.value,
      ]);
    },
  );

  it.each(VARIANTS)(
    'should fit a window that became wider before the %s sheet joined the page again',
    async (_variant, modal) => {
      const sheet = await openSheet(modal);
      sheet.host.remove();
      await page.viewport(800, WINDOW.height);
      document.body.append(sheet.host);
      await open(sheet, modal, true);

      expect(sizeOf(sheet)).toEqual([
        LITERALS.width.value,
        LITERALS.wideMargin.value,
      ]);
    },
  );

  it.each([
    [640, 640, LITERALS.topMargin.value],
    [641, 641 - 2 * LITERALS.wideMargin.value, LITERALS.wideMargin.value],
  ])(
    'should be drawn in a %dpx window %dpx wide, with %dpx above it',
    async (width, ...expected) => {
      expect(sizeOf(await openSheet(true, { width, expanded: true }))).toEqual(
        expected,
      );
    },
  );
});

describe('mx-bottom-sheet heights (B2)', () => {
  it.each([412, 800])(
    'should be half the window’s height collapsed, in a %dpx window',
    async (width) => {
      expect(boxOf(await openSheet(true, { width })).height).toBe(
        WINDOW.height * LITERALS.collapsedShare.value,
      );
    },
  );

  it.each([
    [412, LITERALS.topMargin.value],
    [800, LITERALS.wideMargin.value],
  ])(
    'should leave the top margin expanded, in a %dpx window',
    async (width, margin) => {
      expect(boxOf(await openSheet(true, { width, expanded: true })).top).toBe(
        margin,
      );
    },
  );

  it.each([
    ['collapsed', false],
    ['expanded', true],
  ])('should be as tall as short content, %s', async (_height, expanded) => {
    const handleBox = await resolveHandleBox();
    const { dialog, content } = await openSheet(true, {
      blockSize: 176,
      expanded,
    });

    // The slotted button is 24px tall.
    expect([
      content.getBoundingClientRect().height,
      dialog.getBoundingClientRect().height,
    ]).toEqual([200, 200 + handleBox]);
  });

  it('should take the page’s limit of the collapsed height', async () => {
    const sheet = await createSheet();
    sheet.host.style.setProperty(
      '--md-bottom-sheet-collapsed-max-height',
      '300px',
    );
    await open(sheet, false);

    expect(boxOf(sheet).height).toBe(300);
  });
});

describe('mx-bottom-sheet handle (B4)', () => {
  it('should draw no handle, and give it no Tab stop, without the attribute', async () => {
    const { handle, dialog, first } = await openSheet(true, {
      handle: false,
      blockSize: 100,
    });
    dialog.focus();
    await userEvent.keyboard(TAB);

    expect(handle.getClientRects()).toHaveLength(0);
    expect(deepActiveElement()).toBe(first);
  });

  it.each(['ltr', 'rtl'] as const)(
    'should draw its visible part centered in a box across the sheet, above the content, %s',
    async (dir) => {
      const handleBox = await resolveHandleBox();
      const values = await resolve([
        'drag-handle.width',
        'drag-handle.height',
        'drag-handle.color',
      ]);
      const { handle, dialog, content } = await openSheet(true, { dir });
      const box = handle.getBoundingClientRect();
      const sheet = dialog.getBoundingClientRect();
      const style = getComputedStyle(handle, '::before');
      const width = pixels(values['drag-handle.width']!);

      expect([
        [box.left, box.top, box.width, box.height],
        content.getBoundingClientRect().top - sheet.top,
        getComputedStyle(handle).paddingTop,
        [style.width, style.height],
        [style.marginLeft, style.marginRight],
        style.backgroundColor,
      ]).toEqual([
        [sheet.left, sheet.top, sheet.width, handleBox],
        handleBox,
        `${LITERALS.handlePadding.value}px`,
        [values['drag-handle.width'], values['drag-handle.height']],
        Array.from({ length: 2 }, () => `${(sheet.width - width) / 2}px`),
        resolveComputed(
          'background-color',
          String(values['drag-handle.color']),
        ),
      ]);
    },
  );

  it('should draw the focus indicator around its visible part under keyboard focus', async () => {
    const values = await resolve([
      'focus.indicator.color',
      'focus.indicator.thickness',
      'focus.indicator.outline.offset',
    ]);
    const { handle, first } = await openSheet(true, { blockSize: 100 });
    first.focus();
    await userEvent.keyboard(SHIFT_TAB);
    const style = getComputedStyle(handle, '::before');

    expect([
      deepActiveElement(),
      style.outlineStyle,
      style.outlineWidth,
      style.outlineOffset,
      style.outlineColor,
    ]).toEqual([
      handle,
      'solid',
      values['focus.indicator.thickness'],
      values['focus.indicator.outline.offset'],
      resolveComputed('outline-color', String(values['focus.indicator.color'])),
    ]);
  });
});

describe('mx-bottom-sheet scrim (B8)', () => {
  const scrim = ({ layer }: Sheet) => getComputedStyle(layer, '::backdrop');

  it('should draw the scrim’s color at its opacity', async () => {
    const { values } = await commands.resolveMaterialTokens({
      tokens: ['md.sys.color.scrim'],
    });
    const style = scrim(await openSheet(true));

    expect([style.opacity, srgb(style.backgroundColor)]).toEqual([
      '1',
      expectedColor(values['md.sys.color.scrim']!, LITERALS.scrimOpacity.value),
    ]);
  });

  it('should draw the page’s --md-sys-color-scrim at its opacity', async () => {
    const sheet = await createSheet();
    sheet.host.style.setProperty('--md-sys-color-scrim', 'rgb(10 20 30)');
    await open(sheet, true);

    expect(srgb(scrim(sheet).backgroundColor)).toEqual([
      10,
      20,
      30,
      expect.closeTo(LITERALS.scrimOpacity.value, 2),
    ]);
  });
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-bottom-sheet forced colors (B15)',
  { tags: ['playwright'] },
  () => {
    it('should draw a 1px CanvasText edge along the container, and the handle in CanvasText', async () => {
      await commands.emulateForcedColors(true);
      const { dialog, handle } = await openSheet(true);
      const style = getComputedStyle(dialog);
      const drawn = [
        style.outlineStyle,
        style.outlineWidth,
        style.outlineOffset,
        style.outlineColor,
        getComputedStyle(handle, '::before').backgroundColor,
      ];
      const canvasText = resolveComputed('color', 'CanvasText');
      await commands.emulateForcedColors(false);

      // An offset below 0 draws the edge under content as wide as the sheet.
      expect(drawn).toEqual(['solid', '1px', '0px', canvasText, canvasText]);
    });

    it('should draw the browser’s ring, and not the edge, on the dialog that the keyboard opened and focused', async () => {
      await commands.emulateForcedColors(true);
      const { host, opener, dialog } = await createSheet({
        content: [createLongText()],
      });
      opener.addEventListener('click', () => {
        host.showModal();
      });
      await userEvent.keyboard('{Enter}');
      const { outlineStyle, outlineOffset } = getComputedStyle(dialog);
      const focused = deepActiveElement();
      await commands.emulateForcedColors(false);

      expect([focused, outlineStyle, outlineOffset]).toEqual([
        dialog,
        'auto',
        '0px',
      ]);
    });
  },
);
