/**
 * `repo:RD-221`: `mx-side-sheet`'s visual contract, S1 to S4, S6's scrim and S17
 * of `.plan/side-sheets-1/side-sheets-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import {
  expectedColor,
  nextFrame,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import { createLongText } from '../scroller.fixtures.ts';
import {
  boxOf,
  createButton,
  createSheet,
  deepActiveElement,
  hasBox,
  open,
  VARIANTS,
  WINDOW,
  type Layout,
  type Sheet,
  type SheetOptions,
} from './side-sheet.fixtures.ts';

const PAGE = 'https://m3.material.io/components/side-sheets';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  maxWidth: {
    value: 400,
    source: `${PAGE}/specs, Modal side sheet measurements: Max-width, 400dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives the maximum width',
  },
  margin: {
    value: 16,
    source: `${PAGE}/specs, Modal side sheet measurements: Margins (when detached), 16dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a margin',
  },
  padding: {
    value: 24,
    source: `${PAGE}/specs, Modal side sheet measurements: Start/end padding, 24dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a padding',
  },
  top: {
    value: 24,
    source: `${PAGE}/specs, the figures of both measurement tables: 24 above the headline and the icons`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a padding',
  },
  headerHeight: {
    value: 72,
    source: `${PAGE}/specs, the figures of both measurement tables: the measured columns end 72 below the top`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives the header’s height',
  },
  iconPadding: {
    value: 16,
    source: `${PAGE}/specs, Modal side sheet measurements: Start padding with icon, 16dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a padding',
  },
  iconSpace: {
    value: 12,
    source: `${PAGE}/specs, Modal side sheet measurements: Padding between top elements, 12dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a space',
  },
  icon: {
    value: 24,
    source: `${PAGE}/specs, the figure of the modal side sheet’s measurements: the icons’ boxes`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives an icon’s size',
  },
  actionsHeight: {
    value: 72,
    source: `${PAGE}/specs, Modal side sheet measurements: Bottom actions height, 72dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives the actions’ height',
  },
  actionsTop: {
    value: 16,
    source: `${PAGE}/specs, Modal side sheet measurements: Bottom actions top padding, 16dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a padding',
  },
  actionsBottom: {
    value: 24,
    source: `${PAGE}/specs, Modal side sheet measurements: Bottom actions bottom padding, 24dp`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a padding',
  },
  actionsSpace: {
    value: 8,
    source: `${PAGE}/specs, the figure of the modal side sheet’s anatomy: the space between the buttons`,
    reviewed: '2026-12-26',
    reason: 'no token of md.comp.sheet.side gives a space',
  },
  scrimOpacity: {
    value: 0.32,
    source: 'repo:RD-221 property 5: the literal of mx-dialog (repo:RD-151)',
    reviewed: '2026-12-26',
    reason:
      'no page of the spec copy states the scrim’s opacity, and no set of the store has one',
  },
} as const;

async function resolve(
  ...tokens: readonly string[]
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'side-sheet',
    state: 'default',
    tokens,
  });

  return values;
}

async function openSheet(
  modal: boolean,
  options?: SheetOptions,
): Promise<Sheet> {
  const sheet = await createSheet(options);
  await open(sheet, modal);

  return sheet;
}

/** The y offsets of the last three layers of a box shadow, in px. */
function elevationOffsets(shadow: string): number[] {
  return [...shadow.matchAll(/\) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/gu)]
    .map(([, , y]) => Number(y))
    .slice(-3);
}

const edges = ({ left, top, right, bottom }: DOMRect) => [
  left,
  top,
  right,
  bottom,
];

const DIRECTIONS = ['ltr', 'rtl'] as const;

afterEach(async () => {
  await page.viewport(WINDOW.width, WINDOW.height);
});

describe.each(VARIANTS)(
  'mx-side-sheet container, %s (S1)',
  (variant, modal) => {
    it.each([false, true])(
      'should render the variant’s color and elevation, detached %s',
      async (detached) => {
        const values = await resolve(
          `${variant}.container.color`,
          `${variant}.container.elevation`,
        );
        const { dialog } = await openSheet(modal, { detached });
        const style = getComputedStyle(dialog);

        // The penumbra is offset by 0.75px for each level.
        expect([
          style.backgroundColor,
          elevationOffsets(style.boxShadow)[1],
        ]).toEqual([
          resolveComputed(
            'background-color',
            String(values[`${variant}.container.color`]),
          ),
          Number(values[`${variant}.container.elevation`]) * 0.75,
        ]);
      },
    );

    it.each(DIRECTIONS)(
      'should round the corners as its docked shape says, %s',
      async (dir) => {
        const shape = `${modal ? 'modal.' : ''}container.shape`;
        const corners = [
          'top-left',
          'top-right',
          'bottom-right',
          'bottom-left',
        ] as const;
        const values = await resolve(
          ...corners.map((corner) => `${shape}.${corner}`),
        );
        const { dialog } = await openSheet(modal, { dir });
        const style = getComputedStyle(dialog);
        const drawn = [
          style.borderTopLeftRadius,
          style.borderTopRightRadius,
          style.borderBottomRightRadius,
          style.borderBottomLeftRadius,
        ];
        const [topLeft, topRight, bottomRight, bottomLeft] = corners.map(
          (corner) => String(values[`${shape}.${corner}`]),
        );

        // The token gives the left-to-right corners.
        expect(drawn).toEqual(
          dir === 'ltr'
            ? [topLeft, topRight, bottomRight, bottomLeft]
            : [topRight, topLeft, bottomLeft, bottomRight],
        );
      },
    );

    it('should round every corner detached', async () => {
      const values = await resolve('detached.container.shape');
      const { dialog } = await openSheet(modal, { detached: true });

      expect(getComputedStyle(dialog).borderRadius).toBe(
        String(values['detached.container.shape']),
      );
    });

    it.each([
      [undefined, null],
      [320, 320],
      [500, LITERALS.maxWidth.value],
    ])(
      'should be as wide as its token, or as the page’s width of %s up to the maximum',
      async (width, expected) => {
        const values = await resolve('container.width');

        expect(boxOf(await openSheet(modal, { width })).width).toBe(
          expected ?? pixels(values['container.width']!),
        );
      },
    );

    it.each(
      DIRECTIONS.flatMap((dir) => [
        [dir, false] as const,
        [dir, true] as const,
      ]),
    )(
      'should be at the end of its place, as tall as it, %s, detached %s',
      async (dir, detached) => {
        const values = await resolve('container.width');
        const width = pixels(values['container.width']!);
        const inset = detached ? LITERALS.margin.value : 0;
        const box = boxOf(await openSheet(modal, { dir, detached }));

        expect(edges(box)).toEqual([
          dir === 'ltr' ? WINDOW.width - inset - width : inset,
          inset,
          dir === 'ltr' ? WINDOW.width - inset : inset + width,
          WINDOW.height - inset,
        ]);
      },
    );
  },
);

describe('mx-side-sheet in a narrow window (S1)', () => {
  it.each([
    [false, 0],
    [true, LITERALS.margin.value],
  ])(
    'should be no wider than its place as a modal sheet, detached %s',
    async (detached, inset) => {
      const sheet = await openSheet(true, { detached });
      await page.viewport(240, WINDOW.height);
      await nextFrame();
      const { left, right } = boxOf(sheet);

      expect([left, right]).toEqual([inset, 240 - inset]);
    },
  );

  it('should fit a window that became narrower while the sheet wasn’t in the page', async () => {
    const sheet = await openSheet(true);
    sheet.host.remove();
    await page.viewport(240, WINDOW.height);
    document.body.append(sheet.host);
    await open(sheet, true);

    expect(boxOf(sheet).width).toBe(240);
  });
});

/** Where `element` is in the sheet: from its start, its top and its end. */
function placeOf(sheet: Sheet, element: Element): readonly number[] {
  const box = boxOf(sheet);
  const { left, right, top } = element.getBoundingClientRect();
  const isRTL = getComputedStyle(sheet.dialog).direction === 'rtl';

  return [
    isRTL ? box.right - right : left - box.left,
    top - box.top,
    isRTL ? left - box.left : box.right - right,
  ];
}

const slotted = ({ host }: Sheet, selector: string) =>
  host.querySelector<HTMLElement>(selector)!;

describe.each(VARIANTS)('mx-side-sheet header, %s (S2)', (_variant, modal) => {
  it.each(DIRECTIONS)(
    'should place the back icon, the headline and the close icon, %s',
    async (dir) => {
      const sheet = await openSheet(modal, { back: true, dir });
      const { iconPadding, icon, iconSpace, padding, top } = LITERALS;

      expect([
        placeOf(sheet, slotted(sheet, '[slot=back] mx-icon')).slice(0, 2),
        placeOf(sheet, slotted(sheet, 'h2')),
        placeOf(sheet, slotted(sheet, '[slot=close] mx-icon')).slice(1),
      ]).toEqual([
        [iconPadding.value, top.value],
        [
          iconPadding.value + icon.value + iconSpace.value,
          top.value,
          padding.value + icon.value + iconSpace.value,
        ],
        [top.value, padding.value],
      ]);
    },
  );

  it('should start the headline at the padding without a back button, and end it there without a close button', async () => {
    const sheet = await openSheet(modal, { close: false });

    expect(placeOf(sheet, slotted(sheet, 'h2'))).toEqual([
      LITERALS.padding.value,
      LITERALS.top.value,
      LITERALS.padding.value,
    ]);
  });

  it.each<readonly [parts: string, options: SheetOptions, height: number]>([
    ['every part', { back: true }, LITERALS.headerHeight.value],
    ['a close button alone', { headline: false }, LITERALS.headerHeight.value],
    ['a headline alone', { close: false }, LITERALS.headerHeight.value],
    ['nothing', { headline: false, close: false }, LITERALS.padding.value],
  ])(
    'should start the content below a header of %s',
    async (_parts, options, height) => {
      const content = createButton('First');
      content.style.cssText = 'display: block; inline-size: 100%; margin: 0;';
      const sheet = await openSheet(modal, { ...options, content: [content] });

      expect(placeOf(sheet, content)).toEqual([
        LITERALS.padding.value,
        height,
        LITERALS.padding.value,
      ]);
    },
  );

  it('should give no room to the slots that a wrapper forwards empty', async () => {
    const content = createButton('First');
    content.style.cssText = 'display: block; margin: 0;';
    const sheet = await createSheet({
      headline: false,
      close: false,
      content: [content],
    });
    const wrapper = document.createElement('div');
    wrapper.style.display = 'contents';
    sheet.row.append(wrapper);

    for (const name of ['back', 'headline', 'close', 'actions']) {
      const slot = document.createElement('slot');
      slot.name = name;
      slot.slot = name;
      sheet.host.append(slot);
    }

    wrapper.attachShadow({ mode: 'open' }).append(sheet.host);
    await nextFrame();
    await open(sheet, modal);

    expect([
      placeOf(sheet, content).slice(0, 2),
      sheet.actions.getClientRects().length,
    ]).toEqual([[LITERALS.padding.value, LITERALS.padding.value], 0]);
  });

  it('should render the headline’s type and color on a slotted heading', async () => {
    const values = await resolve(
      'headline.color',
      'headline.font',
      'headline.weight',
      'headline.size',
      'headline.line-height',
      'headline.tracking',
    );
    const sheet = await openSheet(modal);
    const style = getComputedStyle(slotted(sheet, 'h2'));

    expect([
      style.color,
      style.fontFamily,
      style.fontWeight,
      style.fontSize,
      style.lineHeight,
      Number.parseFloat(style.letterSpacing) || 0,
    ]).toEqual([
      resolveComputed('color', String(values['headline.color'])),
      resolveComputed('font-family', String(values['headline.font'])),
      resolveComputed('font-weight', String(values['headline.weight'])),
      values['headline.size'],
      values['headline.line-height'],
      Number.parseFloat(String(values['headline.tracking'])),
    ]);
  });
});

describe.each(VARIANTS)('mx-side-sheet actions, %s (S2)', (_variant, modal) => {
  it.each(DIRECTIONS)(
    'should align the buttons at the start, with the literals around them, %s',
    async (dir) => {
      const sheet = await openSheet(modal, {
        actions: ['Save', 'Cancel'],
        dir,
      });
      const [save, cancel] = [
        ...sheet.host.querySelectorAll('button[slot=actions]'),
      ];
      const slot = sheet.actions.getBoundingClientRect();
      const box = save!.getBoundingClientRect();
      const next = cancel!.getBoundingClientRect();

      // The native buttons are lower than the actions' least height leaves.
      expect([slot.height, slot.bottom, placeOf(sheet, save!)[0]]).toEqual([
        LITERALS.actionsHeight.value,
        boxOf(sheet).bottom,
        LITERALS.padding.value,
      ]);
      // Firefox rounds the width of the buttons' text to less than a pixel.
      expect(
        dir === 'ltr' ? next.left - box.right : box.left - next.right,
      ).toBeCloseTo(LITERALS.actionsSpace.value, 2);
    },
  );

  it('should pad tall buttons above and below', async () => {
    const sheet = await openSheet(modal, { actions: ['Save'] });
    const save = slotted(sheet, 'button[slot=actions]');
    save.style.blockSize = '56px';
    const slot = sheet.actions.getBoundingClientRect();
    const box = save.getBoundingClientRect();

    expect([box.top - slot.top, slot.bottom - box.bottom]).toEqual([
      LITERALS.actionsTop.value,
      LITERALS.actionsBottom.value,
    ]);
  });

  it('should scroll long content between a header and actions that stay, and never sideways', async () => {
    const wide = createLongText();
    wide.style.inlineSize = '1000px';
    const sheet = await openSheet(modal, {
      actions: ['Save'],
      content: [wide],
    });
    const parts = [slotted(sheet, 'h2'), sheet.actions];
    const before = parts.map((part) => part.getBoundingClientRect().top);
    sheet.content.scrollTop = LITERALS.padding.value;
    await userEvent.wheel(sheet.content, { delta: { x: 200 } });
    await nextFrame();

    expect([
      sheet.content.scrollTop,
      sheet.content.scrollLeft,
      parts.map((part) => part.getBoundingClientRect().top),
      sheet.content.getBoundingClientRect().height,
    ]).toEqual([
      LITERALS.padding.value,
      0,
      before,
      WINDOW.height -
        LITERALS.headerHeight.value -
        LITERALS.actionsHeight.value,
    ]);
  });
});

describe.each(VARIANTS)(
  'mx-side-sheet dividers, %s (S3)',
  (_variant, modal) => {
    it('should draw a line above the actions only when there are any', async () => {
      const values = await resolve('divider.color');
      const { values: named } = await commands.resolveMaterialTokens({
        tokens: ['md.comp.divider.thickness'],
      });
      const { actions } = await openSheet(modal, {
        divider: true,
        actions: ['Save'],
      });
      const style = getComputedStyle(actions);
      const without = await openSheet(modal, { divider: true });

      expect([
        style.borderTopWidth,
        style.borderTopStyle,
        style.borderTopColor,
      ]).toEqual([
        named['md.comp.divider.thickness'],
        'solid',
        resolveComputed('color', String(values['divider.color'])),
      ]);
      expect(without.actions.getClientRects()).toHaveLength(0);
    });

    it('should draw no line without divider', async () => {
      const { actions, dialog } = await openSheet(modal, { actions: ['Save'] });

      expect([
        getComputedStyle(actions).borderTopWidth,
        getComputedStyle(dialog, '::before').content,
      ]).toEqual(['0px', 'none']);
    });

    it.each(DIRECTIONS)(
      'should draw a line at the start edge of a docked standard sheet alone, %s',
      async (dir) => {
        const values = await resolve('divider.color');
        const { values: named } = await commands.resolveMaterialTokens({
          tokens: ['md.comp.divider.thickness'],
        });
        const sheet = await openSheet(modal, { divider: true, dir });
        const style = getComputedStyle(sheet.dialog, '::before');
        const docked = [
          style.content,
          style.width,
          style.height,
          dir === 'ltr' ? style.left : style.right,
          style.backgroundColor,
        ];
        sheet.host.toggleAttribute('detached', true);

        if (modal) {
          expect(docked[0]).toBe('none');
        } else {
          expect(docked).toEqual([
            '""',
            named['md.comp.divider.thickness'],
            `${WINDOW.height}px`,
            '0px',
            resolveComputed(
              'background-color',
              String(values['divider.color']),
            ),
          ]);
        }

        expect(getComputedStyle(sheet.dialog, '::before').content).toBe('none');
      },
    );
  },
);

describe.each<Layout>(['flex', 'grid', 'sticky'])(
  'mx-side-sheet in the page’s layout, %s (S4)',
  (layout) => {
    it.each(DIRECTIONS)(
      'should take no room closed, and end the body where the open sheet starts, %s',
      async (dir) => {
        const sheet = await createSheet({ layout, dir });
        const closed = [
          sheet.body.getBoundingClientRect().width,
          hasBox(sheet),
        ];
        await open(sheet, false);
        const box = boxOf(sheet);
        const body = sheet.body.getBoundingClientRect();

        expect(closed).toEqual([sheet.row.clientWidth, false]);
        expect([
          dir === 'ltr' ? body.right - box.left : body.left - box.right,
          dir === 'ltr' ? box.right : sheet.row.clientWidth - box.left,
          body.width + box.width,
          box.height,
        ]).toEqual([
          0,
          sheet.row.clientWidth,
          sheet.row.clientWidth,
          WINDOW.height,
        ]);
      },
    );
  },
);

describe('mx-side-sheet in the page’s layout (S4)', () => {
  it.each<Layout>(['flex', 'grid'])(
    'should leave the body the whole layout while closed in a %s with a gap',
    async (layout) => {
      const { body, row } = await createSheet({ layout, gap: 24 });

      // A grid's empty track keeps its gap, which the page owns.
      expect(body.getBoundingClientRect().width).toBe(
        row.clientWidth - (layout === 'grid' ? 24 : 0),
      );
    },
  );

  it('should stay in the window while the document scrolls, in a sticky column', async () => {
    const sheet = await openSheet(false, { layout: 'sticky' });
    window.scrollTo(0, 500);
    await nextFrame();
    const { top, height } = boxOf(sheet);
    window.scrollTo(0, 0);

    expect([top, height]).toEqual([0, WINDOW.height]);
  });
});

describe('mx-side-sheet scrim (S6)', () => {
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

  it('should give the modal dialog the page’s pointer-events: none', async () => {
    const sheet = await openSheet(true);
    sheet.host.style.pointerEvents = 'none';

    expect(getComputedStyle(sheet.dialog).pointerEvents).toBe('none');
  });
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-side-sheet forced colors (S17)',
  { tags: ['playwright'] },
  () => {
    afterEach(async () => {
      await commands.emulateForcedColors(false);
    });

    it.each([
      ['modal', true, false, true],
      ['modal, detached', true, true, true],
      ['standard, detached', false, true, true],
      ['standard', false, false, false],
    ])(
      'should give a %s sheet its edge, or none',
      async (_form, modal, detached, hasEdge) => {
        await commands.emulateForcedColors(true);
        const { dialog } = await openSheet(modal, { detached });
        const style = getComputedStyle(dialog);

        expect([
          style.outlineStyle,
          hasEdge && [style.outlineWidth, style.outlineColor],
        ]).toEqual([
          hasEdge ? 'solid' : 'none',
          hasEdge && ['1px', resolveComputed('color', 'CanvasText')],
        ]);
      },
    );

    it('should draw the dividers in CanvasText', async () => {
      await commands.emulateForcedColors(true);
      const { dialog, actions } = await openSheet(false, {
        divider: true,
        actions: ['Save'],
      });
      const canvasText = resolveComputed('color', 'CanvasText');

      expect([
        getComputedStyle(dialog, '::before').backgroundColor,
        getComputedStyle(actions).borderTopColor,
      ]).toEqual([canvasText, canvasText]);
    });

    it('should draw the browser’s ring, and not the edge, on the dialog that the keyboard opened and focused', async () => {
      await commands.emulateForcedColors(true);
      const { host, opener, dialog } = await createSheet({
        close: false,
        content: [createLongText()],
      });
      opener.addEventListener('click', () => {
        host.showModal();
      });
      await userEvent.keyboard('{Enter}');

      expect([
        deepActiveElement(),
        getComputedStyle(dialog).outlineStyle,
        // The sheet draws the ring over its content.
        getComputedStyle(dialog, '::after').outlineStyle,
      ]).toEqual([dialog, 'none', 'auto']);
    });
  },
);
