import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server } from 'vitest/browser';
import {
  capture,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';
import { createView, open, part, type View } from './search.fixtures.ts';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  dockedWidth: {
    value: { min: 360, max: 720 },
    source:
      'https://m3.material.io/components/search/specs, Measurements, Focused search, the Docked container’s Width row: 360dp to 720dp',
    reviewed: '2026-12-05',
    reason: 'no token gives the docked view’s width',
  },
  dockedHeight: {
    value: { min: 240, maxFraction: 2 / 3 },
    source:
      'https://m3.material.io/components/search/specs, Measurements, Focused search, the Docked container’s Height row: 240dp to 2/3 of the screen height',
    reviewed: '2026-12-05',
    reason: 'no token gives the docked view’s height',
  },
  scrimOpacity: {
    value: 0.32,
    source:
      'repo:RD-113 and the search plan’s Tokens: the value commonly used for Material’s scrim, which the owner judges in V3',
    reviewed: '2026-12-05',
    reason:
      'no page of the spec copy states the scrim’s opacity, and no set of the store has one',
  },
} as const;

/** The Material tokens that the view names by hand. */
const BAR_SHAPE = 'md.comp.search-bar.container.shape';
const BAR_MARGIN = 'md.comp.search-bar.contained.leading-margin';
const ICON_SIZE = 'md.comp.search-bar.icon.size';
const SCRIM = 'md.sys.color.scrim';

async function resolveView(
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'search-view',
    state: 'default',
    tokens,
  });
  return values;
}

async function resolveMaterialToken(token: string): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });
  return values[token]!;
}

/** A shape token's corner radius on a box of `height`: full is half of it. */
function radius(shape: string | number, height: number): string {
  return shape === 'full' ? `${height / 2}px` : String(shape);
}

/** The inline span of a box, from the start of `frame` in its direction. */
function span(
  element: Element,
  frame: Element,
): readonly [start: number, end: number] {
  const box = frame.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return getComputedStyle(frame).direction === 'rtl'
    ? [box.right - rect.right, box.right - rect.left]
    : [rect.left - box.left, rect.right - box.left];
}

/**
 * The box of slotted content: an icon button's is its button, because its host
 * is `display: contents`.
 */
function boxOf(element: Element): Element {
  return element.shadowRoot?.querySelector('.host') ?? element;
}

function centreOf(rect: DOMRect): number {
  return rect.left + rect.width / 2;
}

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe.each(['ltr', 'rtl'] as const)(
  'mx-search-view full-screen, %s',
  (dir) => {
    async function openFullScreen(): Promise<View> {
      await page.viewport(412, 915);
      const view = await createView({ dir, lead: 'button', results: 30 });
      await open(view);
      return view;
    }

    it('should cover the window', async () => {
      const { dialog } = await openFullScreen();

      expect(dialog.getBoundingClientRect().toJSON()).toMatchObject({
        x: 0,
        y: 0,
        width: innerWidth,
        height: innerHeight,
      });
    });

    it('should render the background color', async () => {
      const values = await resolveView(['contained.background.color']);
      const { dialog } = await openFullScreen();

      expect(getComputedStyle(dialog).backgroundColor).toBe(
        resolveComputed(
          'background-color',
          String(values['contained.background.color']),
        ),
      );
    });

    it.each([
      ['top-left', 'border-top-left-radius'],
      ['top-right', 'border-top-right-radius'],
      ['bottom-right', 'border-bottom-right-radius'],
      ['bottom-left', 'border-bottom-left-radius'],
    ] as const)('should render the %s corner', async (corner, property) => {
      const token = `full-screen.container.shape.${corner}`;
      const values = await resolveView([token]);
      const { dialog } = await openFullScreen();

      expect(getComputedStyle(dialog).getPropertyValue(property)).toBe(
        values[token],
      );
    });

    it('should be the bar height, centred in the header', async () => {
      const values = await resolveView([
        'contained.full-screen.bar.container.height',
        'full-screen.header.container.height',
      ]);
      const { header } = await openFullScreen();
      const bar = pixels(values['contained.full-screen.bar.container.height']!);
      const headerHeight = pixels(
        values['full-screen.header.container.height']!,
      );
      const rect = header.getBoundingClientRect();

      expect([rect.height, rect.top]).toEqual([bar, (headerHeight - bar) / 2]);
    });

    it('should place the bar at the margins from the window’s sides', async () => {
      const values = await resolveView([
        'contained.leading-margin',
        'contained.trailing-margin',
      ]);
      const { dialog, header } = await openFullScreen();
      const [start, end] = span(header, dialog);

      expect([start, innerWidth - end]).toEqual([
        pixels(values['contained.leading-margin']!),
        pixels(values['contained.trailing-margin']!),
      ]);
    });

    it('should render the bar’s color and shape', async () => {
      const values = await resolveView(['container.color']);
      const shape = await resolveMaterialToken(BAR_SHAPE);
      const { header } = await openFullScreen();
      const style = getComputedStyle(header);

      expect([style.backgroundColor, style.borderTopLeftRadius]).toEqual([
        resolveComputed('background-color', String(values['container.color'])),
        radius(shape, header.getBoundingClientRect().height),
      ]);
    });

    it('should start the results below the header', async () => {
      const values = await resolveView(['full-screen.header.container.height']);
      const { results } = await openFullScreen();

      expect(results.getBoundingClientRect().top).toBe(
        pixels(values['full-screen.header.container.height']!),
      );
    });

    it('should scroll the results while the header stays', async () => {
      const { header, results } = await openFullScreen();
      const before = header.getBoundingClientRect().toJSON();
      results.scrollTop = 200;
      await nextFrame();

      expect([
        results.scrollTop,
        header.getBoundingClientRect().toJSON(),
        results.getBoundingClientRect().bottom,
      ]).toEqual([200, before, innerHeight]);
    });

    it('should draw no shadow and no visible scrim', async () => {
      const { dialog, header } = await openFullScreen();

      expect([
        getComputedStyle(dialog).boxShadow,
        getComputedStyle(header).boxShadow,
        paintedColor(dialog, 'background-color', '::backdrop')[3],
      ]).toEqual(['none', 'none', 0]);
    });
  },
);

describe.each(['ltr', 'rtl'] as const)('mx-search-view docked, %s', (dir) => {
  async function openDocked(anchorWidth = 500, results = 3): Promise<View> {
    const view = await createView({
      dir,
      layout: 'docked',
      lead: 'icon',
      results,
      anchorWidth,
    });
    await open(view);
    return view;
  }

  it.each([300, 500, 800])(
    'should cover the top of a %ipx anchor, centred on it',
    async (anchorWidth) => {
      const { header, opener } = await openDocked(anchorWidth);
      const anchor = opener.getBoundingClientRect();
      const rect = header.getBoundingClientRect();

      expect([rect.top, centreOf(rect)]).toEqual([
        anchor.top,
        centreOf(anchor),
      ]);
    },
  );

  /*
   * The header widens by the bar's margin less the view's on each side, and
   * the docked container's width clamps it.
   */
  it.each([300, 500, 800])(
    'should widen the header from a %ipx anchor',
    async (anchorWidth) => {
      const values = await resolveView(['contained.leading-margin']);
      const barMargin = pixels(await resolveMaterialToken(BAR_MARGIN));
      const { min, max } = LITERALS.dockedWidth.value;
      const widened =
        anchorWidth +
        2 * (barMargin - pixels(values['contained.leading-margin']!));
      const { header } = await openDocked(anchorWidth);

      expect(header.getBoundingClientRect().width).toBe(
        Math.min(max, Math.max(min, widened)),
      );
    },
  );

  it('should be the header height, in the container color and the bar shape', async () => {
    const values = await resolveView([
      'docked.header.container.height',
      'container.color',
      'contained.docked.bar.shape',
    ]);
    const { header } = await openDocked();
    const style = getComputedStyle(header);
    const { height } = header.getBoundingClientRect();

    expect([height, style.backgroundColor, style.borderTopLeftRadius]).toEqual([
      pixels(values['docked.header.container.height']!),
      resolveComputed('background-color', String(values['container.color'])),
      `${height / 2}px`,
    ]);
  });

  it('should place the results the gap below the header', async () => {
    const values = await resolveView(['contained.docked.bar-results.gap']);
    const { header, results } = await openDocked();

    expect(
      results.getBoundingClientRect().top -
        header.getBoundingClientRect().bottom,
    ).toBe(pixels(values['contained.docked.bar-results.gap']!));
  });

  it('should render the results in the container color and the results shape', async () => {
    const values = await resolveView([
      'container.color',
      'contained.docked.results.shape',
    ]);
    const { results } = await openDocked();
    const style = getComputedStyle(results);

    expect([style.backgroundColor, style.borderTopLeftRadius]).toEqual([
      resolveComputed('background-color', String(values['container.color'])),
      values['contained.docked.results.shape'],
    ]);
  });

  it('should be the minimum height with no results', async () => {
    const { dialog } = await openDocked(500, 0);

    expect(dialog.getBoundingClientRect().height).toBe(
      LITERALS.dockedHeight.value.min,
    );
  });

  it('should be two thirds of the window with many results, which scroll', async () => {
    const { dialog, results } = await openDocked(500, 30);

    // An engine can round the height down by one layout unit.
    expect([
      dialog.getBoundingClientRect().height,
      results.scrollHeight > results.clientHeight,
      getComputedStyle(results).overflowY,
    ]).toEqual([
      expect.closeTo(innerHeight * LITERALS.dockedHeight.value.maxFraction, 1),
      true,
      'auto',
    ]);
  });

  it('should draw the scrim', async () => {
    const scrim = await resolveMaterialToken(SCRIM);
    const { dialog } = await openDocked();

    expect(paintedColor(dialog, 'background-color', '::backdrop')).toEqual(
      expectedColor(scrim, LITERALS.scrimOpacity.value),
    );
  });

  it('should draw no shadow', async () => {
    const { dialog, header, results } = await openDocked();

    expect(
      [dialog, header, results].map((box) => getComputedStyle(box).boxShadow),
    ).toEqual(['none', 'none', 'none']);
  });
});

const HEADER_CASES = [
  [undefined, 'icon', 'ltr'],
  [undefined, 'icon', 'rtl'],
  [undefined, 'button', 'ltr'],
  [undefined, 'button', 'rtl'],
  ['docked', 'icon', 'ltr'],
  ['docked', 'icon', 'rtl'],
  ['docked', 'button', 'ltr'],
  ['docked', 'button', 'rtl'],
] as const;

describe.each(HEADER_CASES)(
  'mx-search-view header content, %s layout, with an %s, %s',
  (layout, kind, dir) => {
    async function openWith(lead: boolean): Promise<View> {
      const view = await createView({
        layout,
        dir,
        lead: lead ? kind : undefined,
        trail: kind,
      });
      await open(view);
      return view;
    }

    it('should centre the lead on its column at the leading space', async () => {
      const values = await resolveView(['leading-space']);
      const icon = pixels(await resolveMaterialToken(ICON_SIZE));
      const { view, header } = await openWith(true);
      const [start, end] = span(
        boxOf(view.querySelector('[slot="lead"]')!),
        header,
      );

      expect((start + end) / 2).toBe(
        pixels(values['leading-space']!) + icon / 2,
      );
    });

    it('should start the field after the lead', async () => {
      const values = await resolveView([
        'leading-space',
        'leading-icon.leading-icon-label-space',
      ]);
      const icon = pixels(await resolveMaterialToken(ICON_SIZE));
      const { header, field } = await openWith(true);

      expect(span(field, header)[0]).toBe(
        pixels(values['leading-space']!) +
          icon +
          pixels(values['leading-icon.leading-icon-label-space']!),
      );
    });

    it('should start the field at the leading space without a lead', async () => {
      const values = await resolveView(['leading-space']);
      const { header, field } = await openWith(false);

      expect(span(field, header)[0]).toBe(pixels(values['leading-space']!));
    });

    it('should centre the trail on its column at the trailing space', async () => {
      const values = await resolveView(['trailing-space']);
      const icon = pixels(await resolveMaterialToken(ICON_SIZE));
      const { view, header } = await openWith(true);
      const [start, end] = span(
        boxOf(view.querySelector('[slot="trail"]')!),
        header,
      );

      expect(header.getBoundingClientRect().width - (start + end) / 2).toBe(
        pixels(values['trailing-space']!) + icon / 2,
      );
    });

    it('should end the field before the trail', async () => {
      const values = await resolveView([
        'trailing-space',
        'trailing-icon.label-trailing-icon-space',
      ]);
      const icon = pixels(await resolveMaterialToken(ICON_SIZE));
      const { header, field } = await openWith(true);

      expect(
        header.getBoundingClientRect().width - span(field, header)[1],
      ).toBe(
        pixels(values['trailing-space']!) +
          icon +
          pixels(values['trailing-icon.label-trailing-icon-space']!),
      );
    });
  },
);

describe.each([undefined, 'docked'] as const)(
  'mx-search-view header colors and type, %s layout',
  (layout) => {
    it.each([
      ['lead', 'header.leading-icon.color'],
      ['trail', 'header.trailing-icon.color'],
    ] as const)('should render the %s icon color', async (slot, token) => {
      const values = await resolveView([token]);
      const view = await createView({ layout, lead: 'icon', trail: 'icon' });
      await open(view);

      expect(
        getComputedStyle(view.view.querySelector(`[slot="${slot}"]`)!).color,
      ).toBe(resolveComputed('color', String(values[token])));
    });

    const TYPE = [
      ['size', 'font-size'],
      ['weight', 'font-weight'],
      ['font', 'font-family'],
      ['tracking', 'letter-spacing'],
      ['color', 'color'],
    ] as const;

    // The placeholder lies on the field's line, so the text's line height is
    // both.
    it.each(TYPE)(
      'should render the placeholder’s %s',
      async (token, property) => {
        const name = `header.supporting-text.${token}`;
        const values = await resolveView([name]);
        const view = await createView({ layout });
        await open(view);

        expect(
          getComputedStyle(view.field, '::placeholder').getPropertyValue(
            property,
          ),
        ).toBe(resolveComputed(property, String(values[name])));
      },
    );

    it.each([...TYPE, ['line-height', 'line-height'] as const])(
      'should render the text’s %s',
      async (token, property) => {
        const name = `header.input-text.${token}`;
        const values = await resolveView([name]);
        const view = await createView({ layout });
        view.view.value = 'tokens';
        await open(view);

        expect(getComputedStyle(view.field).getPropertyValue(property)).toBe(
          resolveComputed(property, String(values[name])),
        );
      },
    );
  },
);

describe('mx-search-view field part', () => {
  it('should name the field part', async () => {
    const view = await createView();

    expect(part(view.view, '[part~="field"]')).toBe(view.field);
  });
});

/** The red, green and blue of the pixel of `image` at `x` and `y`. */
function pixelAt(image: ImageData, x: number, y: number): readonly number[] {
  const index = (y * image.width + x) * 4;
  return [...image.data.slice(index, index + 3)];
}

// Playwright emulates forced colors in Chromium and Firefox, not WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-search-view docked results in forced colors',
  { tags: ['playwright'] },
  () => {
    // The list and its items have no page rule, so they paint their own
    // surface, which forced colors make Canvas.
    it('should draw a CanvasText edge on each side beside every slotted item', async () => {
      await commands.emulateForcedColors(true);
      const view = await createView({ layout: 'docked', results: 3 });
      await open(view);
      const image = await capture(view.dialog);
      const box = view.dialog.getBoundingClientRect();
      const scale = image.width / box.width;
      const edge = srgb(resolveComputed('color', 'CanvasText')).slice(0, 3);
      const items = [...view.list!.children].map((item) =>
        item.shadowRoot!.querySelector('.host')!.getBoundingClientRect(),
      );

      expect(
        items.map(({ top, height }) => {
          const y = Math.round((top + height / 2 - box.top) * scale);
          return [pixelAt(image, 0, y), pixelAt(image, image.width - 1, y)];
        }),
      ).toEqual(items.map(() => [edge, edge]));
    });
  },
);
