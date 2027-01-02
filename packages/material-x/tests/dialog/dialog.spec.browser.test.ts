/**
 * `repo:RD-151`: `mx-dialog`'s visual contract, rows D1 to D3, D5's colour, D6
 * to D9 and D19 of `.plan/dialog-1/dialog-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import {
  clickCentre,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
} from '../browser.ts';
import {
  createDialog,
  createParagraph,
  deepActiveElement,
  part,
  type Dialog,
  type DialogOptions,
} from './dialog.fixtures.ts';

const SPECS = 'https://m3.material.io/components/dialogs/specs';
const GUIDELINES = 'https://m3.material.io/components/dialogs/guidelines';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  width: {
    value: { min: 280, max: 560 },
    source: `${SPECS}, Basic dialog measurements: Container width, Min 280dp; Max 560dp`,
    reviewed: '2026-12-09',
    reason: 'no token of md.comp.dialog gives the container’s width',
  },
  padding: {
    value: 24,
    source: `${SPECS}, Basic dialog measurements: Top/Left/right/bottom padding, 24dp`,
    reviewed: '2026-12-09',
    reason: 'no token of md.comp.dialog gives the container’s padding',
  },
  spaces: {
    value: {
      iconHeadline: 16,
      headlineContent: 16,
      contentActions: 24,
      buttons: 8,
    },
    source: `${SPECS}, Basic dialog measurements: Padding between icon and title, 16dp; between title and body, 16dp; between body and actions, 24dp; between buttons, 8dp`,
    reviewed: '2026-12-09',
    reason: 'no token of md.comp.dialog gives the spaces between its parts',
  },
  windowMargin: {
    value: 56,
    source: `${GUIDELINES}, Adaptive design, figure guidelines-33: a 56dp margin from the edges of the screen`,
    reviewed: '2026-12-09',
    reason:
      'no token gives the basic dialog’s distance from the window’s edges',
  },
  scrimOpacity: {
    value: 0.32,
    source:
      'repo:RD-151 and the dialog plan’s Tokens: the search view’s value (repo:RD-113), the one commonly used for Material’s scrim',
    reviewed: '2026-12-09',
    reason:
      'no page of the spec copy states the scrim’s opacity, and no set of the store has one',
  },
  header: {
    value: {
      iconStart: 16,
      headlineStart: 24,
      headlineStartWithClose: 56,
      actionsEnd: 12,
      headlineActions: 8,
      contentPadding: 24,
    },
    source: `${SPECS}, Full-screen dialog measurements, figures specs-4 and specs-6 (read at 2px per dp): the close icon 16dp from the start edge, the headline 56dp from it, the Save button’s box 12dp from the end edge, 24dp content margins; Padding between elements, 8dp`,
    reviewed: '2026-12-09',
    reason: 'no token of md.comp.full-screen-dialog gives the header’s spaces',
  },
} as const;

const SCRIM = 'md.sys.color.scrim';

type Values = Readonly<Record<string, string | number>>;

async function resolve(
  contract: 'dialog' | 'full-screen-dialog',
  tokens: readonly string[],
): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens,
  });
  return values;
}

async function resolveMaterialToken(token: string): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });
  return values[token]!;
}

/** Creates and opens a dialog, and waits until its entry has ended. */
async function openDialog(options?: DialogOptions): Promise<Dialog> {
  const dialog = await createDialog(options);
  dialog.host.showModal();
  await nextFrame();
  await Promise.all(
    dialog.host
      .shadowRoot!.getAnimations()
      .map(async (animation) => await animation.finished),
  );
  return dialog;
}

/**
 * The box of slotted content: a button's is its button, because its host is
 * `display: contents`.
 */
function boxOf(element: Element): DOMRect {
  return (
    element.shadowRoot?.querySelector('.host') ?? element
  ).getBoundingClientRect();
}

/** The box of an element's text. */
function textBox(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

/** The inline span of a box from the start of the dialog, in its direction. */
function span(
  rect: DOMRect,
  dialog: HTMLDialogElement,
): readonly [start: number, end: number] {
  const box = dialog.getBoundingClientRect();
  return getComputedStyle(dialog).direction === 'rtl'
    ? [box.right - rect.right, box.right - rect.left]
    : [rect.left - box.left, rect.right - box.left];
}

function centre(rect: DOMRect): number {
  return rect.left + rect.width / 2;
}

/**
 * A layout position within 0.05px of `value`. Firefox returns positions such
 * as 255.99997 for 256, a difference that no engine draws.
 */
function drawn(value: number): unknown {
  return expect.closeTo(value, 1);
}

/** The type that an element renders. */
function typeOf(element: Element, pseudo?: string): unknown {
  const style = getComputedStyle(element, pseudo);
  return {
    color: style.color,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  };
}

/** The type that the tokens under `prefix` give. */
function expectedType(values: Values, prefix: string): unknown {
  const value = (token: string): string => String(values[`${prefix}.${token}`]);
  return {
    color: resolveComputed('color', value('color')),
    fontFamily: resolveComputed('font-family', value('font')),
    fontSize: resolveComputed('font-size', value('size')),
    fontWeight: resolveComputed('font-weight', value('weight')),
    lineHeight: resolveComputed('line-height', value('line-height')),
    letterSpacing: resolveComputed('letter-spacing', value('tracking')),
  };
}

function typeTokens(prefix: string): string[] {
  return ['color', 'font', 'size', 'weight', 'line-height', 'tracking'].map(
    (token) => `${prefix}.${token}`,
  );
}

/**
 * The y offsets of a box shadow's layers, in px. The elevation's layers are
 * offset by a multiple of its level: the penumbra by 0.75, as
 * `core/styles/elevation/tokens.ts` draws them.
 */
function shadowOffsets(shadow: string): number[] {
  return [...shadow.matchAll(/\) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/gu)].map(
    ([, , y]) => Number(y),
  );
}

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe('mx-dialog basic container (D1)', () => {
  it('should render the container colour and shape', async () => {
    const values = await resolve('dialog', [
      'container.color',
      'container.shape',
    ]);
    const { dialog } = await openDialog();
    const style = getComputedStyle(dialog);

    expect([
      style.backgroundColor,
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ]).toEqual([
      resolveComputed('background-color', String(values['container.color'])),
      ...Array.from({ length: 4 }, () => String(values['container.shape'])),
    ]);
  });

  it('should cast the shadow of its elevation level', async () => {
    const values = await resolve('dialog', ['container.elevation']);
    const { dialog } = await openDialog();

    expect(shadowOffsets(getComputedStyle(dialog).boxShadow)[1]).toBe(
      Number(values['container.elevation']) * 0.75,
    );
  });

  it('should keep its padding on each side', async () => {
    const { dialog } = await openDialog();
    const style = getComputedStyle(dialog);

    expect([
      style.paddingTop,
      style.paddingRight,
      style.paddingBottom,
      style.paddingLeft,
    ]).toEqual(Array.from({ length: 4 }, () => `${LITERALS.padding.value}px`));
  });

  it.each([
    ['one short line', 1280, 1, LITERALS.width.value.min],
    ['a long paragraph', 1280, 20, LITERALS.width.value.max],
    [
      'a long paragraph in a 412px window',
      412,
      20,
      412 - 2 * LITERALS.windowMargin.value,
    ],
    ['a long paragraph in a 330px window', 330, 20, LITERALS.width.value.min],
  ])(
    'should be as wide as its content allows with %s',
    async (_, width, sentences, expected) => {
      await page.viewport(width, 720);
      const { dialog } = await openDialog({
        content: sentences === 1 ? 'Saved.' : createParagraph(sentences),
      });

      expect(dialog.getBoundingClientRect().width).toBe(expected);
    },
  );

  it('should keep the margin from the window’s block edges with long content', async () => {
    await page.viewport(1280, 800);
    const { dialog } = await openDialog({ content: createParagraph(200) });

    expect(dialog.getBoundingClientRect().height).toBe(
      800 - 2 * LITERALS.windowMargin.value,
    );
  });

  it('should be centred in the window', async () => {
    const { dialog } = await openDialog();
    const box = dialog.getBoundingClientRect();

    expect([centre(box), box.top + box.height / 2]).toEqual([
      innerWidth / 2,
      innerHeight / 2,
    ]);
  });

  it('should be placed by a page’s inset and margin on the part impl', async () => {
    const style = document.createElement('style');
    style.textContent =
      'mx-dialog::part(impl) { inset: 16px auto auto 16px; margin: 0; }';
    document.head.append(style);
    const { dialog } = await openDialog();
    const box = dialog.getBoundingClientRect();
    style.remove();

    expect([box.left, box.top]).toEqual([16, 16]);
  });
});

describe.each(['ltr', 'rtl'] as const)(
  'mx-dialog basic content, %s (D2)',
  (dir) => {
    it('should render the headline’s type, at the start', async () => {
      const values = await resolve('dialog', typeTokens('headline'));
      const { dialog, headline } = await openDialog({ dir });

      expect([typeOf(headline!), span(textBox(headline!), dialog)[0]]).toEqual([
        expectedType(values, 'headline'),
        drawn(LITERALS.padding.value),
      ]);
    });

    it('should render the content’s type, which slotted text inherits', async () => {
      const values = await resolve('dialog', typeTokens('supporting-text'));
      const paragraph = createParagraph(2);
      await openDialog({ dir, content: paragraph });

      expect(typeOf(paragraph)).toEqual(
        expectedType(values, 'supporting-text'),
      );
    });

    it('should keep its spaces between the headline, the content and the actions', async () => {
      const { host } = await openDialog({ dir });
      const [headline, content, actions] = [
        '.headline',
        '.content',
        '.actions',
      ].map((selector) => part(host, selector).getBoundingClientRect());

      expect([
        content!.top - headline!.bottom,
        actions!.top - content!.bottom,
      ]).toEqual([
        drawn(LITERALS.spaces.value.headlineContent),
        drawn(LITERALS.spaces.value.contentActions),
      ]);
    });

    it('should lay the actions out at the end, in their order, 8px apart', async () => {
      const { dialog, actions } = await openDialog({ dir });
      const [first, second] = actions.map((action) =>
        span(boxOf(action), dialog),
      );
      const inner =
        dialog.getBoundingClientRect().width - LITERALS.padding.value;

      expect([second![1], second![0] - first![1]]).toEqual([
        drawn(inner),
        drawn(LITERALS.spaces.value.buttons),
      ]);
    });

    it('should wrap actions that don’t fit on one line, and keep each at the end', async () => {
      const { dialog, actions } = await openDialog({
        dir,
        actions: [
          'Discard every change made to this draft',
          'Keep editing the draft that you started',
        ],
      });
      const [first, second] = actions.map((action) => boxOf(action));
      const inner =
        dialog.getBoundingClientRect().width - LITERALS.padding.value;

      expect([
        second!.top > first!.bottom,
        span(first!, dialog)[1],
        span(second!, dialog)[1],
      ]).toEqual([true, drawn(inner), drawn(inner)]);
    });
  },
);

describe.each(['ltr', 'rtl'] as const)('mx-dialog icon, %s (D3)', (dir) => {
  it('should render the icon’s colour and size', async () => {
    const values = await resolve('dialog', [
      'with-icon.icon.color',
      'with-icon.icon.size',
    ]);
    const { icon } = await openDialog({ dir, icon: true });
    const box = icon!.getBoundingClientRect();

    expect([getComputedStyle(icon!).color, box.width, box.height]).toEqual([
      resolveComputed('color', String(values['with-icon.icon.color'])),
      pixels(values['with-icon.icon.size']!),
      pixels(values['with-icon.icon.size']!),
    ]);
  });

  it('should centre the icon and the headline, 16px apart', async () => {
    const { host, dialog, icon, headline } = await openDialog({
      dir,
      icon: true,
    });
    const box = dialog.getBoundingClientRect();
    const iconBox = icon!.getBoundingClientRect();

    expect([
      centre(iconBox),
      centre(textBox(headline!)),
      part(host, '.headline').getBoundingClientRect().top - iconBox.bottom,
    ]).toEqual([
      drawn(centre(box)),
      drawn(centre(box)),
      drawn(LITERALS.spaces.value.iconHeadline),
    ]);
  });
});

describe('mx-dialog scrim (D5)', () => {
  it('should draw the scrim', async () => {
    const scrim = await resolveMaterialToken(SCRIM);
    const { layer } = await openDialog();

    expect(paintedColor(layer, 'background-color', '::backdrop')).toEqual(
      expectedColor(scrim, LITERALS.scrimOpacity.value),
    );
  });

  it('should draw the scrim in the --md-sys-color-scrim set on the dialog', async () => {
    const { host, layer } = await openDialog();
    host.style.setProperty('--md-sys-color-scrim', 'rgb(10 20 30)');

    expect(paintedColor(layer, 'background-color', '::backdrop')).toEqual(
      expectedColor('rgb(10 20 30)', LITERALS.scrimOpacity.value),
    );
  });
});

describe.each([
  [412, 915],
  [800, 600],
])('mx-dialog full-screen container, %ix%i (D6)', (width, height) => {
  it('should cover the window in its colour, with square corners, no shadow and no visible backdrop', async () => {
    const values = await resolve('full-screen-dialog', [
      'container.color',
      ...['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(
        (corner) => `container.shape.${corner}`,
      ),
    ]);
    await page.viewport(width, height);
    const { dialog, layer } = await openDialog({ layout: 'full-screen' });
    const style = getComputedStyle(dialog);

    expect([
      dialog.getBoundingClientRect().toJSON(),
      style.backgroundColor,
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
      style.boxShadow,
      paintedColor(layer, 'background-color', '::backdrop')[3],
    ]).toEqual([
      expect.objectContaining({ x: 0, y: 0, width, height }),
      resolveComputed('background-color', String(values['container.color'])),
      String(values['container.shape.top-left']),
      String(values['container.shape.top-right']),
      String(values['container.shape.bottom-right']),
      String(values['container.shape.bottom-left']),
      'none',
      0,
    ]);
  });
});

async function openFullScreen(options: DialogOptions = {}): Promise<Dialog> {
  await page.viewport(412, 915);
  return await openDialog({
    layout: 'full-screen',
    actions: ['Save'],
    ...options,
  });
}

describe.each(['ltr', 'rtl'] as const)(
  'mx-dialog full-screen header, %s (D7)',
  (dir) => {
    it('should render the header’s height and colour', async () => {
      const values = await resolve('full-screen-dialog', [
        'header.container.height',
        'header.container.color',
      ]);
      const { dialog } = await openFullScreen({ dir });
      const header = getComputedStyle(dialog, '::before');

      expect([header.height, header.backgroundColor]).toEqual([
        String(values['header.container.height']),
        resolveComputed(
          'background-color',
          String(values['header.container.color']),
        ),
      ]);
    });

    it('should put the close button’s icon 16px from the start edge', async () => {
      const { dialog, close } = await openFullScreen({ dir, close: true });
      const icon = close!.querySelector('mx-icon')!;

      expect(span(icon.getBoundingClientRect(), dialog)[0]).toEqual(
        drawn(LITERALS.header.value.iconStart),
      );
    });

    it('should give a slotted icon the header’s icon colour and size', async () => {
      const values = await resolve('full-screen-dialog', [
        'header.icon.color',
        'header.icon.size',
      ]);
      await page.viewport(412, 915);
      const dialog = await createDialog({ dir, layout: 'full-screen' });
      const icon = document.createElement('mx-icon');
      icon.slot = 'close';
      icon.textContent = 'close';
      dialog.host.append(icon);
      dialog.host.showModal();
      await nextFrame();
      const box = icon.getBoundingClientRect();

      expect([getComputedStyle(icon).color, box.width, box.height]).toEqual([
        resolveComputed('color', String(values['header.icon.color'])),
        pixels(values['header.icon.size']!),
        pixels(values['header.icon.size']!),
      ]);
    });

    it.each([
      [true, LITERALS.header.value.headlineStartWithClose],
      [false, LITERALS.header.value.headlineStart],
    ])(
      'should start the headline at its space from the start edge, with a close button %s',
      async (close, start) => {
        const { host, dialog } = await openFullScreen({ dir, close });

        expect(
          span(part(host, '.headline').getBoundingClientRect(), dialog)[0],
        ).toEqual(drawn(start));
      },
    );

    it('should render the headline’s type', async () => {
      const values = await resolve(
        'full-screen-dialog',
        typeTokens('header.headline'),
      );
      const { headline } = await openFullScreen({ dir });

      expect(typeOf(headline!)).toEqual(
        expectedType(values, 'header.headline'),
      );
    });

    it('should keep a long headline on one line, clipped', async () => {
      const values = await resolve('full-screen-dialog', [
        'header.headline.line-height',
      ]);
      const { host } = await openFullScreen({
        dir,
        close: true,
        headline: 'A new event in the calendar that the whole team shares',
      });
      const slot = part(host, '.headline');

      expect([
        slot.clientHeight,
        slot.scrollHeight > slot.clientHeight,
      ]).toEqual([pixels(values['header.headline.line-height']!), true]);
    });

    it('should end the action 12px from the end edge, 8px after a long headline', async () => {
      const { host, dialog, actions } = await openFullScreen({
        dir,
        close: true,
        headline: 'A new event in the calendar that the whole team shares',
      });
      const action = span(boxOf(actions[0]!), dialog);
      const headline = span(
        part(host, '.headline').getBoundingClientRect(),
        dialog,
      );

      expect([
        dialog.getBoundingClientRect().width - action[1],
        action[0] - headline[1],
      ]).toEqual([
        drawn(LITERALS.header.value.actionsEnd),
        drawn(LITERALS.header.value.headlineActions),
      ]);
    });
  },
);

/** Scrolls the content with the wheel, and waits for its scroll position. */
async function wheel(
  content: HTMLElement,
  y: number,
  top: number,
): Promise<void> {
  await userEvent.wheel(content, { delta: { y } });
  await expect.poll(() => content.scrollTop).toBe(top);
  await nextFrame();
}

describe('mx-dialog full-screen header on scroll (D8)', () => {
  function header(dialog: HTMLDialogElement): unknown {
    const style = getComputedStyle(dialog, '::before');
    return [style.backgroundColor, shadowOffsets(style.boxShadow)[1]];
  }

  it('should take the on-scroll colour and elevation while the content is scrolled, and drop them once scrolled back', async () => {
    const values = await resolve('full-screen-dialog', [
      'header.container.color',
      'header.container.elevation',
      'header.on-scroll.container.color',
      'header.on-scroll.container.elevation',
    ]);
    const { host, dialog } = await openFullScreen({
      content: createParagraph(200),
    });
    const content = part(host, '.content');
    const before = header(dialog);
    await wheel(content, 200, 200);
    const during = header(dialog);
    await wheel(content, -200, 0);

    expect([before, during, header(dialog)]).toEqual([
      [
        resolveComputed(
          'background-color',
          String(values['header.container.color']),
        ),
        Number(values['header.container.elevation']) * 0.75,
      ],
      [
        resolveComputed(
          'background-color',
          String(values['header.on-scroll.container.color']),
        ),
        Number(values['header.on-scroll.container.elevation']) * 0.75,
      ],
      [
        resolveComputed(
          'background-color',
          String(values['header.container.color']),
        ),
        Number(values['header.container.elevation']) * 0.75,
      ],
    ]);
  });

  it('should take the on-scroll colour and elevation on opening again over content still scrolled', async () => {
    const values = await resolve('full-screen-dialog', [
      'header.on-scroll.container.color',
      'header.on-scroll.container.elevation',
    ]);
    const { host, dialog } = await openFullScreen({
      content: createParagraph(200),
    });
    const content = part(host, '.content');
    await wheel(content, 200, 200);
    host.close();
    host.showModal();
    await nextFrame();

    expect([content.scrollTop, header(dialog)]).toEqual([
      200,
      [
        resolveComputed(
          'background-color',
          String(values['header.on-scroll.container.color']),
        ),
        Number(values['header.on-scroll.container.elevation']) * 0.75,
      ],
    ]);
  });

  // Content that shrinks while the dialog is closed leaves it at its start.
  // Firefox fires no `scroll` for that, so only the opening's read of the
  // position drops the state there.
  it('should drop the on-scroll colour and elevation on opening again over content that no longer scrolls', async () => {
    const values = await resolve('full-screen-dialog', [
      'header.container.color',
      'header.container.elevation',
    ]);
    const paragraph = createParagraph(200);
    const { host, dialog } = await openFullScreen({ content: paragraph });
    const content = part(host, '.content');
    await wheel(content, 200, 200);
    host.close();
    paragraph.replaceWith(createParagraph(1));
    host.showModal();
    await nextFrame();

    expect([content.scrollTop, header(dialog)]).toEqual([
      0,
      [
        resolveComputed(
          'background-color',
          String(values['header.container.color']),
        ),
        Number(values['header.container.elevation']) * 0.75,
      ],
    ]);
  });
});

describe('mx-dialog full-screen content (D9)', () => {
  it('should start below the header, with its inline padding, and scroll while the header stays', async () => {
    const values = await resolve('full-screen-dialog', [
      'header.container.height',
    ]);
    const paragraph = createParagraph(200);
    const { host, dialog } = await openFullScreen({ content: paragraph });
    const content = part(host, '.content');
    const headline = part(host, '.headline').getBoundingClientRect().toJSON();
    const { top } = content.getBoundingClientRect();
    const box = span(paragraph.getBoundingClientRect(), dialog);
    await wheel(content, 300, 300);

    expect([
      top,
      box[0],
      dialog.getBoundingClientRect().width - box[1],
      part(host, '.headline').getBoundingClientRect().toJSON(),
    ]).toEqual([
      pixels(values['header.container.height']!),
      LITERALS.header.value.contentPadding,
      LITERALS.header.value.contentPadding,
      headline,
    ]);
  });
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-dialog forced colors (D19)',
  { tags: ['playwright'] },
  () => {
    it('should draw a 1px CanvasText edge along the basic container', async () => {
      await commands.emulateForcedColors(true);
      const { dialog } = await openDialog();
      const style = getComputedStyle(dialog);

      expect([
        style.outlineStyle,
        style.outlineWidth,
        style.outlineOffset,
        style.outlineColor,
      ]).toEqual([
        'solid',
        '1px',
        '-1px',
        resolveComputed('color', 'CanvasText'),
      ]);
    });

    it.each([
      ['basic', undefined, undefined, 'solid'],
      // The full-screen dialog draws the ring over its content.
      ['full-screen', 'full-screen', '::after', 'none'],
    ] as const)(
      'should draw the browser’s ring on the %s dialog that the keyboard opened and focused, and not without the focus (#1052)',
      async (_, layout, pseudoElement, unfocused) => {
        await commands.emulateForcedColors(true);
        const { host, dialog, opener } = await createDialog({
          layout,
          actions: [],
        });
        opener.addEventListener('click', () => {
          host.showModal();
        });
        await userEvent.keyboard('{Enter}');
        const focused = deepActiveElement();
        const { outlineStyle } = getComputedStyle(dialog, pseudoElement);
        dialog.blur();

        expect([
          focused,
          outlineStyle,
          getComputedStyle(dialog, pseudoElement).outlineStyle,
        ]).toEqual([dialog, 'auto', unfocused]);
      },
    );

    it('should keep the edge of the basic dialog that a press focused, which has no ring (#1195)', async () => {
      await commands.emulateForcedColors(true);
      const { dialog, headline } = await openDialog();
      await clickCentre(headline!);
      const style = getComputedStyle(dialog);

      expect([
        deepActiveElement(),
        dialog.matches(':focus-visible'),
        style.outlineStyle,
        style.outlineWidth,
        style.outlineColor,
      ]).toEqual([
        dialog,
        false,
        'solid',
        '1px',
        resolveComputed('color', 'CanvasText'),
      ]);
    });

    it('should draw a 1px CanvasText edge at the full-screen header’s block end while the content is scrolled', async () => {
      await commands.emulateForcedColors(true);
      const { host, dialog } = await openFullScreen({
        content: createParagraph(200),
      });
      const edge = (): unknown => {
        const style = getComputedStyle(dialog, '::before');
        return [
          style.borderBottomStyle,
          style.borderBottomWidth,
          style.borderBottomColor,
        ];
      };
      const before = edge();
      await wheel(part(host, '.content'), 200, 200);

      expect([before, edge()]).toEqual([
        ['none', '0px', expect.any(String)],
        ['solid', '1px', resolveComputed('color', 'CanvasText')],
      ]);
    });
  },
);
