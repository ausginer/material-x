/**
 * `repo:RD-152`: `mx-snackbar`'s visual contract, rows S1 to S7, S16 and S17's
 * widths of `.plan/snackbar-1/snackbar-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  hoverCentre,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  createSnackbar,
  openSettled,
  part,
  SHORT_TEXT,
  type Snackbar,
  type SnackbarOptions,
} from './snackbar.fixtures.ts';

const SPECS = 'https://m3.material.io/components/snackbar/specs';
const GUIDELINES = 'https://m3.material.io/components/snackbar/guidelines';
const BREAKPOINTS =
  'https://m3.material.io/foundations/layout/breakpoints/overview';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  textStart: {
    value: 16,
    source: `${SPECS}, Measurements, figure specs-3: the supporting text 16dp from the start edge`,
    reviewed: '2026-12-10',
    reason: 'no token of md.comp.snackbar gives the text’s padding',
  },
  textEnd: {
    value: 16,
    source:
      'repo:RD-152 and the snackbar plan’s Tokens, Differences from the page: the start’s 16dp, which no figure marks for the end',
    reviewed: '2026-12-10',
    reason: 'no token of md.comp.snackbar gives the text’s padding',
  },
  actionEnd: {
    value: 8,
    source: `${SPECS}, Measurements, figure specs-3: the action’s box 8dp from the end edge`,
    reviewed: '2026-12-10',
    reason: 'no token of md.comp.snackbar gives the action’s place',
  },
  closeIcon: {
    value: { end: 12, afterAction: 12 },
    source: `${SPECS}, Measurements, figure specs-3: the close icon 12dp from the end edge, and 12dp after the action’s box`,
    reviewed: '2026-12-10',
    reason: 'no token of md.comp.snackbar gives the close icon’s place',
  },
  margins: {
    value: { compact: 16, medium: 24 },
    source: `${BREAKPOINTS}: margins of 16dp in compact windows and of 24dp in medium and wider windows`,
    reviewed: '2026-12-10',
    reason: 'no token gives the snackbar’s distance from the window’s edges',
  },
  textMaxWidth: {
    value: '60ch',
    source: `${GUIDELINES}, Responsive layout, Medium & expanded breakpoints: the ideal line length, 40 to 60 characters`,
    reviewed: '2026-12-10',
    reason: 'no page states the snackbar’s width, and no token gives it',
  },
} as const;

type Values = Readonly<Record<string, string | number>>;

async function resolve(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract: 'snackbar',
    state: 'default',
    tokens,
  });
  return values;
}

/**
 * Material tokens of `md.comp.snackbar` that its slotted buttons draw, which
 * the snackbar's package doesn't select.
 */
async function resolveSet(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveMaterialTokens({
    tokens: tokens.map((token) => `md.comp.snackbar.${token}`),
  });
  return Object.fromEntries(
    tokens.map((token) => [token, values[`md.comp.snackbar.${token}`]!]),
  );
}

/** Creates and opens a snackbar, and waits until its entry has ended. */
async function openSnackbar(options?: SnackbarOptions): Promise<Snackbar> {
  const snackbar = await createSnackbar(options);
  await openSettled(snackbar);
  return snackbar;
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

/** The box of the host's text. */
function textBox(host: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(host.firstChild!);
  return range.getBoundingClientRect();
}

/** The inline span of a box from the start of the container, in its direction. */
function span(
  rect: DOMRect,
  container: HTMLElement,
): readonly [start: number, end: number] {
  const box = container.getBoundingClientRect();
  return getComputedStyle(container).direction === 'rtl'
    ? [box.right - rect.right, box.right - rect.left]
    : [rect.left - box.left, rect.right - box.left];
}

/** The number of lines of the host's text. */
function lines(host: Element): number {
  const range = document.createRange();
  range.selectNodeContents(host.firstChild!);
  return new Set([...range.getClientRects()].map(({ top }) => top)).size;
}

function middle(rect: DOMRect): number {
  return rect.top + rect.height / 2;
}

/**
 * A layout position within 0.05px of `value`. Firefox returns positions such
 * as 255.99997 for 256, a difference that no engine draws.
 */
function drawn(value: number): unknown {
  return expect.closeTo(value, 1);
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

/** The type that an element renders. */
function typeOf(element: Element): unknown {
  const style = getComputedStyle(element);
  return {
    color: style.color,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  };
}

afterEach(async () => {
  await page.viewport(1280, 720);
  await commands.emulateForcedColors(false);
  await commands.pointerRelease().catch(() => {});
});

describe('mx-snackbar container (S1)', () => {
  it('should render the container colour and shape', async () => {
    const values = await resolve(['container.color', 'container.shape']);
    const { container } = await openSnackbar();
    const style = getComputedStyle(container);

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
    const values = await resolve(['container.elevation']);
    const { container } = await openSnackbar();

    expect(shadowOffsets(getComputedStyle(container).boxShadow)[1]).toBe(
      Number(values['container.elevation']) * 0.75,
    );
  });
});

/** Two lines of text in Material's compact snackbar, 380px wide. */
const TWO_LINES: SnackbarOptions = {
  layout: 'stretch',
  text: 'Your photo has been archived to the album that your team shares',
};

describe.each(['ltr', 'rtl'] as const)(
  'mx-snackbar supporting text, %s (S2)',
  (dir) => {
    it('should render the supporting text’s type, which slotted text inherits', async () => {
      const values = await resolve([
        'supporting-text.color',
        'supporting-text.font',
        'supporting-text.size',
        'supporting-text.weight',
        'supporting-text.line-height',
        'supporting-text.tracking',
      ]);
      const { host } = await openSnackbar({ dir });
      const span = document.createElement('span');
      span.textContent = ' and shared';
      host.insertBefore(span, host.firstChild!.nextSibling);

      expect(typeOf(span)).toEqual({
        color: resolveComputed(
          'color',
          String(values['supporting-text.color']),
        ),
        fontFamily: resolveComputed(
          'font-family',
          String(values['supporting-text.font']),
        ),
        fontSize: resolveComputed(
          'font-size',
          String(values['supporting-text.size']),
        ),
        fontWeight: resolveComputed(
          'font-weight',
          String(values['supporting-text.weight']),
        ),
        lineHeight: resolveComputed(
          'line-height',
          String(values['supporting-text.line-height']),
        ),
        letterSpacing: resolveComputed(
          'letter-spacing',
          String(values['supporting-text.tracking']),
        ),
      });
    });

    it.each([
      ['one line', {}, 'with-single-line.container.height', 1],
      ['two lines', TWO_LINES, 'with-two-lines.container.height', 2],
    ] as const)(
      'should be as tall as its token with %s, the text 16px from the start edge and centred',
      async (_, options, token, count) => {
        await page.viewport(412, 915);
        const values = await resolve([token]);
        const { host, container } = await openSnackbar({ dir, ...options });
        const box = container.getBoundingClientRect();
        const text = textBox(host);

        expect([
          box.height,
          lines(host),
          span(text, container)[0],
          middle(text),
        ]).toEqual([
          pixels(values[token]!),
          count,
          drawn(LITERALS.textStart.value),
          drawn(middle(box)),
        ]);
      },
    );

    it('should end the text 16px from the end edge without an action or a close button', async () => {
      const { host, container } = await openSnackbar({ dir, action: null });

      expect(
        container.getBoundingClientRect().width -
          span(textBox(host), container)[1],
      ).toEqual(drawn(LITERALS.textEnd.value));
    });
  },
);

/** Puts a slotted button in a state by real input, and waits for its layers. */
async function enterState(
  button: HTMLElement,
  state: 'hover' | 'focus' | 'pressed',
): Promise<void> {
  const target = button.shadowRoot!.querySelector<HTMLElement>('.host')!;

  if (state === 'hover') {
    await userEvent.hover(target);
    const at = (when: string) => {
      const { left, top, width, height } = target.getBoundingClientRect();
      const hit = document.elementFromPoint(left + width / 2, top + height / 2);
      console.warn(
        `PROBE snackbar hover ${when}: ${JSON.stringify([target.matches(':hover'), hit?.localName, left, top, width, height, scrollX, scrollY])}`,
      );
    };
    at('at once');
    await nextFrame();
    await nextFrame();
    at('after two frames');
    if (!target.matches(':hover')) {
      await hoverCentre(target);
      at('after hoverCentre');
    }
  } else if (state === 'focus') {
    await userEvent.keyboard(TAB);
    expect(button.matches(':focus-within')).toBe(true);
  } else {
    const { left, top, width, height } = target.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
  }

  await nextFrame();
  // The state layer fades in over a short transition, which the rows read at
  // its end.
  await Promise.all(
    button
      .shadowRoot!.getAnimations()
      .filter((animation) => animation instanceof CSSTransition)
      .map(async (animation) => {
        animation.finish();
        await animation.finished;
      }),
  );
}

/**
 * The state layer that a button draws: the ripple's `::before` while hovered
 * or focused, and its press wave, `::after`, while pressed.
 */
function stateLayer(
  button: HTMLElement,
  state: 'hover' | 'focus' | 'pressed',
): readonly number[] {
  return paintedColor(
    button.shadowRoot!.querySelector('.ripple')!,
    'background-color',
    state === 'pressed' ? '::after' : '::before',
  );
}

const STATES = ['hover', 'focus', 'pressed'] as const;

/**
 * What a row reads of a state layer: its colour and opacity, and only its
 * colour while pressed. A button under the pointer draws its press wave at
 * the hover layer's opacity, which isn't the snackbar's to change: mx-button
 * and mx-icon-button set the hover opacity on `:hover`, and a press hovers
 * (#675).
 */
function drawnLayer(
  color: readonly number[],
  state: (typeof STATES)[number],
): readonly number[] {
  return state === 'pressed' ? color.slice(0, 3) : color;
}

describe.each(['ltr', 'rtl'] as const)('mx-snackbar action, %s (S3)', (dir) => {
  it('should draw a slotted text button’s label in the action’s colour and type', async () => {
    const values = await resolve(['action.label-text.color']);
    const type = await resolveSet([
      'action.label-text.type.font-name',
      'action.label-text.type.font-size',
      'action.label-text.type.font-weight',
      'action.label-text.type.line-height',
      'action.label-text.type.font-tracking',
    ]);
    const { action } = await openSnackbar({ dir });

    expect(typeOf(action!.shadowRoot!.querySelector('.host')!)).toEqual({
      color: resolveComputed(
        'color',
        String(values['action.label-text.color']),
      ),
      fontFamily: resolveComputed(
        'font-family',
        String(type['action.label-text.type.font-name']),
      ),
      fontSize: resolveComputed(
        'font-size',
        String(type['action.label-text.type.font-size']),
      ),
      fontWeight: resolveComputed(
        'font-weight',
        String(type['action.label-text.type.font-weight']),
      ),
      lineHeight: resolveComputed(
        'line-height',
        String(type['action.label-text.type.line-height']),
      ),
      letterSpacing: resolveComputed(
        'letter-spacing',
        String(type['action.label-text.type.font-tracking']),
      ),
    });
  });

  it.each(STATES)('should draw the action’s %s state layer', async (state) => {
    const values = await resolveSet([
      `action.${state}.state-layer.color`,
      `action.${state}.state-layer.opacity`,
    ]);
    const { action } = await openSnackbar({ dir });
    await enterState(action!, state);

    expect(drawnLayer(stateLayer(action!, state), state)).toEqual(
      drawnLayer(
        expectedColor(
          values[`action.${state}.state-layer.color`]!,
          values[`action.${state}.state-layer.opacity`],
        ),
        state,
      ),
    );
  });

  it.each([
    ['one line', {}],
    ['two lines', TWO_LINES],
  ] as const)(
    'should end the action’s box 8px from the end edge, centred beside %s',
    async (_, options) => {
      await page.viewport(412, 915);
      const { container, action } = await openSnackbar({ dir, ...options });
      const box = boxOf(action!);

      expect([
        container.getBoundingClientRect().width - span(box, container)[1],
        middle(box),
      ]).toEqual([
        drawn(LITERALS.actionEnd.value),
        drawn(middle(container.getBoundingClientRect())),
      ]);
    },
  );
});

describe.each(['ltr', 'rtl'] as const)(
  'mx-snackbar close button, %s (S4)',
  (dir) => {
    it('should draw a slotted icon button’s icon in the icon’s colour and size', async () => {
      const values = await resolve(['icon.color']);
      const size = await resolveSet(['icon.size']);
      const { close } = await openSnackbar({ dir, close: true });
      const icon = close!.querySelector('mx-icon')!;
      const box = icon.getBoundingClientRect();

      expect([getComputedStyle(icon).color, box.width, box.height]).toEqual([
        resolveComputed('color', String(values['icon.color'])),
        pixels(size['icon.size']!),
        pixels(size['icon.size']!),
      ]);
    });

    it.each(STATES)(
      'should draw the close button’s %s state layer',
      async (state) => {
        const values = await resolveSet([
          `icon.${state}.state-layer.color`,
          `icon.${state}.state-layer.opacity`,
        ]);
        const { close } = await openSnackbar({
          dir,
          close: true,
          action: null,
        });
        await enterState(close!, state);

        expect(drawnLayer(stateLayer(close!, state), state)).toEqual(
          drawnLayer(
            expectedColor(
              values[`icon.${state}.state-layer.color`]!,
              values[`icon.${state}.state-layer.opacity`],
            ),
            state,
          ),
        );
      },
    );

    it('should end the icon 12px from the end edge, without an action', async () => {
      const { container, close } = await openSnackbar({
        dir,
        close: true,
        action: null,
      });
      const icon = close!.querySelector('mx-icon')!.getBoundingClientRect();

      expect(
        container.getBoundingClientRect().width - span(icon, container)[1],
      ).toEqual(drawn(LITERALS.closeIcon.value.end));
    });

    it('should end the icon 12px from the end edge, and start it 12px after the action’s box', async () => {
      const { container, action, close } = await openSnackbar({
        dir,
        close: true,
      });
      const icon = span(
        close!.querySelector('mx-icon')!.getBoundingClientRect(),
        container,
      );

      expect([
        container.getBoundingClientRect().width - icon[1],
        icon[0] - span(boxOf(action!), container)[1],
      ]).toEqual([
        drawn(LITERALS.closeIcon.value.end),
        drawn(LITERALS.closeIcon.value.afterAction),
      ]);
    });
  },
);

describe('mx-snackbar focus indicator (S5)', () => {
  it.each(['action', 'close'] as const)(
    'should draw the %s button’s focus indicator in the action’s colour after a real Tab',
    async (button) => {
      const values = await resolve(['action.label-text.color']);
      const snackbar = await openSnackbar({
        close: true,
        action: button === 'action' ? 'Undo' : null,
      });
      await enterState(snackbar[button]!, 'focus');
      const style = getComputedStyle(
        snackbar[button]!.shadowRoot!.querySelector('.host')!,
      );

      expect([style.outlineStyle, style.outlineColor]).toEqual([
        'solid',
        resolveComputed('color', String(values['action.label-text.color'])),
      ]);
    },
  );
});

/** Material's compact snackbar in a 444px window: a 412px container. */
async function open412(options: SnackbarOptions): Promise<Snackbar> {
  await page.viewport(444, 915);
  return await openSnackbar({ layout: 'stretch', ...options });
}

describe.each(['ltr', 'rtl'] as const)(
  'mx-snackbar long action, %s (S6)',
  (dir) => {
    it('should put an action narrower than half the container beside the text', async () => {
      const { host, container, action } = await open412({ dir });
      const box = boxOf(action!);

      expect([
        container.getBoundingClientRect().width,
        box.width < 206,
        middle(box),
      ]).toEqual([412, true, drawn(middle(textBox(host)))]);
    });

    it('should put an action wider than half the container on its own line below the text, at the end', async () => {
      const { host, container, action } = await open412({
        dir,
        action: 'Open the album of archived photos',
      });
      const box = boxOf(action!);
      const text = part(host, '.text').getBoundingClientRect();

      expect([
        box.width > 206,
        box.top >= text.bottom,
        container.getBoundingClientRect().width - span(box, container)[1],
        span(textBox(host), container)[0],
      ]).toEqual([
        true,
        true,
        drawn(LITERALS.actionEnd.value),
        drawn(LITERALS.textStart.value),
      ]);
    });

    it('should put an action and a close button narrower together than half the container beside the text', async () => {
      const { host, container, action, close } = await open412({
        dir,
        close: true,
      });
      const box = boxOf(action!);
      const closeBox = boxOf(close!);

      expect([
        container.getBoundingClientRect().width,
        box.width + closeBox.width < 206,
        middle(box),
        middle(closeBox),
      ]).toEqual([
        412,
        true,
        drawn(middle(textBox(host))),
        drawn(middle(textBox(host))),
      ]);
    });

    it('should put an action narrower than half the container, but wider with the close button, below the text with the close button after it', async () => {
      const { host, container, action, close } = await open412({
        dir,
        close: true,
        action: 'Open the archived album',
      });
      const box = boxOf(action!);
      const text = part(host, '.text').getBoundingClientRect();
      const icon = span(
        close!.querySelector('mx-icon')!.getBoundingClientRect(),
        container,
      );

      expect([
        box.width < 206,
        box.width + boxOf(close!).width > 206,
        box.top >= text.bottom,
        middle(boxOf(close!)),
        container.getBoundingClientRect().width - icon[1],
        icon[0] - span(box, container)[1],
        span(textBox(host), container)[0],
      ]).toEqual([
        true,
        true,
        true,
        drawn(middle(box)),
        drawn(LITERALS.closeIcon.value.end),
        drawn(LITERALS.closeIcon.value.afterAction),
        drawn(LITERALS.textStart.value),
      ]);
    });
  },
);

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(
  server.browser === 'webkit' || server.provider !== 'playwright',
)('mx-snackbar forced colors (S7)', () => {
  it('should draw a 1px CanvasText edge along the container', async () => {
    await commands.emulateForcedColors(true);
    const { container } = await openSnackbar();
    const style = getComputedStyle(container);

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
});

/** The width of `60ch` in the text's font. */
function textMaxWidth(host: Element): number {
  const probe = document.createElement('div');
  probe.style.font = getComputedStyle(part(host, '.text')).font;
  probe.style.inlineSize = LITERALS.textMaxWidth.value;
  document.body.append(probe);
  const { width } = probe.getBoundingClientRect();
  probe.remove();
  return width;
}

/** The distances of the container from the window's start and bottom edges. */
function fromEdges(
  container: HTMLElement,
): readonly [start: number, bottom: number] {
  const box = container.getBoundingClientRect();
  return [
    getComputedStyle(container).direction === 'rtl'
      ? innerWidth - box.right
      : box.left,
    innerHeight - box.bottom,
  ];
}

describe.each(['ltr', 'rtl'] as const)(
  'mx-snackbar default layout, %s (S16)',
  (dir) => {
    it('should be 24px from the start and bottom edges, and as wide as its one short line', async () => {
      await page.viewport(1200, 800);
      const { host, container } = await openSnackbar({ dir, action: null });

      expect([
        ...fromEdges(container),
        container.getBoundingClientRect().width,
      ]).toEqual([
        drawn(LITERALS.margins.value.medium),
        drawn(LITERALS.margins.value.medium),
        drawn(
          textBox(host).width +
            LITERALS.textStart.value +
            LITERALS.textEnd.value,
        ),
      ]);
    });

    it('should keep a long line’s text 60ch wide', async () => {
      await page.viewport(1200, 800);
      const { host } = await openSnackbar({
        dir,
        text: Array.from({ length: 4 }, () => 'The photo was archived.').join(
          ' ',
        ),
      });
      const text = part(host, '.text');
      const box = text.getBoundingClientRect();

      expect(
        box.width - LITERALS.textStart.value - LITERALS.textEnd.value,
      ).toEqual(drawn(textMaxWidth(host)));
    });

    it('should be at most as wide as a 330px window less its margins', async () => {
      await page.viewport(330, 800);
      const { container } = await openSnackbar({
        dir,
        text: Array.from({ length: 4 }, () => 'The photo was archived.').join(
          ' ',
        ),
      });

      expect(container.getBoundingClientRect().width).toBe(
        330 - 2 * LITERALS.margins.value.medium,
      );
    });

    it('should be moved up by a page’s inset-block-end on the part impl', async () => {
      await page.viewport(1200, 800);
      const style = document.createElement('style');
      style.textContent = 'mx-snackbar::part(impl) { inset-block-end: 100px; }';
      document.head.append(style);
      const { container } = await openSnackbar({ dir });
      const [, bottom] = fromEdges(container);
      style.remove();

      expect(bottom).toBe(100);
    });

    it('should be centred by a page’s margin-inline: auto on the part impl', async () => {
      await page.viewport(1200, 800);
      const style = document.createElement('style');
      style.textContent = 'mx-snackbar::part(impl) { margin-inline: auto; }';
      document.head.append(style);
      const { container } = await openSnackbar({ dir });
      const box = container.getBoundingClientRect();
      style.remove();

      expect(box.left + box.width / 2).toEqual(drawn(600));
    });
  },
);

describe.each(['ltr', 'rtl'] as const)(
  'mx-snackbar stretch layout, %s (S17)',
  (dir) => {
    it.each([
      ['one short line', { text: SHORT_TEXT }],
      ['two lines', TWO_LINES],
    ] as const)(
      'should be 380px wide in a 412px window, 16px from each edge, with %s',
      async (_, options) => {
        await page.viewport(412, 915);
        const { container } = await openSnackbar({
          dir,
          ...options,
          layout: 'stretch',
        });
        const box = container.getBoundingClientRect();

        expect([
          box.width,
          box.left,
          412 - box.right,
          915 - box.bottom,
        ]).toEqual([
          412 - 2 * LITERALS.margins.value.compact,
          LITERALS.margins.value.compact,
          LITERALS.margins.value.compact,
          LITERALS.margins.value.compact,
        ]);
      },
    );
  },
);
