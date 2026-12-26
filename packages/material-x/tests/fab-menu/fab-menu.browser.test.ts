/**
 * `repo:RD-196` properties 2 to 7, 11 and 12: what `mx-fab-menu` does and how
 * it opens and closes.
 */
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import type { FABColor, FABSize } from '../../src/fab-menu/fab-menu.ts';
import {
  capture,
  centreOf,
  clickCentre,
  nextFrame,
  settleAnimations,
} from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import {
  createTooltip,
  deepActiveElement,
  frameAndTask,
  hover,
  HOVER_DELAY,
  hoverAway,
  tabOnto,
} from '../tooltip/tooltip.fixtures.ts';
import {
  CORNER,
  isOpen,
  LABELS,
  markup,
  open,
  partsOf,
  readFrames,
  render,
  resume,
  settle,
  setWindow,
  SIX_LABELS,
  stopAt,
  type FABMenuParts,
} from './fab-menu.fixtures.ts';

const SIZES: readonly FABSize[] = ['regular', 'medium', 'large'];
const COLORS: readonly FABColor[] = ['tertiary', 'primary', 'secondary'];

/** Where two boxes that share an edge may differ, in a frame of a motion. */
const TOLERANCE = 0.7;

const PAGE_BUTTONS =
  '<button id="before" style="position: fixed; top: 0; left: 0">Before</button>';

function hasFocus(element: Element): boolean {
  return deepActiveElement() === element;
}

/** Whether the FAB is drawn, and not only in place. */
function isFABDrawn({ fab }: FABMenuParts): boolean {
  const { filter, visibility } = getComputedStyle(fab);

  return filter !== 'opacity(0)' && visibility === 'visible';
}

function isExpanded({ fab }: FABMenuParts): string | null {
  return fab.getAttribute('aria-expanded');
}

/** What an open or closed FAB menu that rests is like. */
function readState(parts: FABMenuParts): Readonly<Record<string, unknown>> {
  return {
    open: isOpen(parts),
    layer: parts.layer.matches(':popover-open'),
    fab: isFABDrawn(parts),
    expanded: isExpanded(parts),
  };
}

const CLOSED = { open: false, layer: false, fab: true, expanded: 'false' };
const OPEN = { open: true, layer: true, fab: false, expanded: 'true' };

/** Each way in which a user closes the FAB menu. */
const WAYS: ReadonlyArray<
  readonly [way: string, close: (parts: FABMenuParts) => Promise<void>]
> = [
  [
    'a press on the close button',
    async ({ close }) => await clickCentre(close),
  ],
  [
    'Escape',
    async () => {
      await userEvent.keyboard('{Escape}');
    },
  ],
  ['a press on an item', async ({ buttons }) => await clickCentre(buttons[1]!)],
  [
    'a press outside',
    async () => await clickCentre(document.querySelector('#before')!),
  ],
  [
    'Tab out of it',
    async ({ close, items }) => {
      close.focus();
      await userEvent.keyboard(TAB.repeat(items.length + 1));
    },
  ],
];

afterEach(() => {
  document.documentElement.removeAttribute('dir');
});

describe('mx-fab-menu opening', () => {
  it('should open by a press on the FAB, with focus on the close button', async () => {
    const parts = await render();
    await clickCentre(parts.fab);

    expect([isOpen(parts), hasFocus(parts.close)]).toEqual([true, true]);
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'should open by %s on the FAB, with focus on the close button',
    async (_, key) => {
      const parts = await render();
      parts.fab.focus();
      await userEvent.keyboard(key);
      await nextFrame();

      expect([isOpen(parts), hasFocus(parts.close)]).toEqual([true, true]);
    },
  );

  it('should have a FAB that takes no press while it is open', async () => {
    const parts = await render(markup(`size="large" style="${CORNER}"`));
    const { left, bottom } = parts.fab.getBoundingClientRect();
    // In the FAB's box and outside the close button's.
    const point = [left + 30, bottom - 10] as const;
    const onClick = vi.fn<(event: Event) => void>();
    parts.fab.addEventListener('click', onClick);
    await commands.pointerPress(...point);
    await commands.pointerRelease();
    await settle(parts);
    const opened = isOpen(parts);
    await commands.pointerPress(...point);
    await commands.pointerRelease();

    // The second press is outside, and closes the FAB menu.
    expect([opened, isOpen(parts), onClick.mock.calls.length]).toEqual([
      true,
      false,
      1,
    ]);
  });

  it('should keep the box of its host', async () => {
    const parts = await render(`<p>${markup('size="large"')}</p>`);
    const before = parts.menu.getBoundingClientRect().toJSON() as unknown;
    await open(parts);

    expect(parts.menu.getBoundingClientRect().toJSON()).toEqual(before);
  });

  it('should be as large as its FAB', async () => {
    const parts = await render(markup('size="large"'));

    expect(parts.menu.getBoundingClientRect().toJSON()).toEqual(
      parts.fab.getBoundingClientRect().toJSON(),
    );
  });

  it('should focus the FAB by focus() while it is closed', async () => {
    const parts = await render();
    parts.menu.focus();

    expect(hasFocus(parts.fab)).toBe(true);
  });

  it('should focus the close button by focus() while it is open', async () => {
    const parts = await render(`${PAGE_BUTTONS}${markup()}`);
    await open(parts);
    document.querySelector<HTMLElement>('#before')!.focus();
    parts.menu.focus();

    expect(hasFocus(parts.close)).toBe(true);
  });
});

describe('mx-fab-menu order of focus', () => {
  it('should move from the close button through the items from the top by Tab', async () => {
    const parts = await render();
    await open(parts);
    const reached: boolean[] = [];

    for (const button of parts.buttons) {
      // oxlint-disable-next-line no-await-in-loop -- each key follows the last
      await userEvent.keyboard(TAB);
      reached.push(hasFocus(button));
    }

    expect(reached).toEqual(LABELS.map(() => true));
  });

  it('should close and let focus go on by Tab from the last item', async () => {
    const parts = await render(`${markup()}<button id="after">After</button>`);
    await open(parts);
    parts.items.at(-1)!.focus();
    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([
      isOpen(parts),
      hasFocus(document.querySelector('#after')!),
    ]).toEqual([false, true]);
  });

  it('should close by Shift+Tab from the close button', async () => {
    const parts = await render(`${PAGE_BUTTONS}${markup()}`);
    await open(parts);
    await userEvent.keyboard(SHIFT_TAB);
    await frameAndTask();

    expect([
      isOpen(parts),
      hasFocus(document.querySelector('#before')!),
    ]).toEqual([false, true]);
  });

  it('should stay open when a script moves focus out of it', async () => {
    const parts = await render(`${PAGE_BUTTONS}${markup()}`);
    await open(parts);
    document.querySelector<HTMLElement>('#before')!.focus();
    await frameAndTask();

    expect(isOpen(parts)).toBe(true);
  });

  it('should move no focus by the arrow keys', async () => {
    const parts = await render();
    await open(parts);
    parts.items[1]!.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowUp}');

    expect(hasFocus(parts.buttons[1]!)).toBe(true);
  });
});

describe('mx-fab-menu closing', () => {
  it.each(WAYS.slice(0, 3))(
    'should close by %s, with focus on the FAB',
    async (_, close) => {
      const parts = await render();
      await open(parts);
      await close(parts);
      await frameAndTask();

      expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([false, true]);
    },
  );

  it('should close by a press outside', async () => {
    const parts = await render(`${PAGE_BUTTONS}${markup()}`);
    await open(parts);
    await clickCentre(document.querySelector('#before')!);

    expect(isOpen(parts)).toBe(false);
  });

  it('should fire click at the item that is pressed', async () => {
    const parts = await render();
    const onClick = vi.fn<(event: Event) => void>();
    parts.items[1]!.addEventListener('click', onClick);
    await open(parts);
    await clickCentre(parts.buttons[1]!);

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("should stay open when a listener on the document cancels an item's click", async () => {
    const controller = new AbortController();
    onTestFinished(() => controller.abort());
    document.addEventListener('click', (event) => event.preventDefault(), {
      signal: controller.signal,
    });
    const parts = await render();
    await open(parts);
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(true);
  });

  it("should stay open when an item's click is stopped at the item", async () => {
    const parts = await render();
    parts.items[1]!.addEventListener('click', (event) => {
      event.stopPropagation();
    });
    await open(parts);
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(true);
  });

  it('should stay closed after the release of the press on the close button', async () => {
    const parts = await render();
    await open(parts);
    await clickCentre(parts.close);
    await settle(parts);

    expect(readState(parts)).toEqual(CLOSED);
  });
});

describe('mx-fab-menu attributes', () => {
  it('should give its size, color and tonal to its FAB', async () => {
    const { menu } = await render();
    const fab = menu.shadowRoot!.querySelector('mx-fab')!;
    const read = () => [fab.size, fab.color, fab.tonal];
    menu.size = 'large';
    menu.color = 'primary';
    menu.tonal = true;
    const given = read();
    menu.size = null;
    menu.color = null;
    menu.tonal = false;

    expect({ given, taken: read() }).toEqual({
      given: ['large', 'primary', true],
      taken: [null, null, false],
    });
  });

  it.each(COLORS)(
    'should draw the close button as the FAB of color="%s", and an item as its tonal FAB',
    async (color) => {
      const parts = await render(
        `${markup(`color="${color}" style="${CORNER}"`)}<mx-fab color="${color}"></mx-fab><mx-fab color="${color}" tonal></mx-fab>`,
      );
      await open(parts);
      const background = (element: Element) =>
        getComputedStyle(element).backgroundColor;
      const [fab, tonalFAB] = [
        ...document.querySelectorAll('body > mx-fab'),
      ].map((element) => element.shadowRoot!.querySelector('button')!);

      expect([
        background(parts.fab),
        background(parts.close),
        background(parts.buttons[0]!),
      ]).toEqual([background(fab!), background(fab!), background(tonalFAB!)]);
    },
  );

  it('should draw the same close button and items with tonal', async () => {
    const parts = await render(markup(`tonal style="${CORNER}"`));
    await open(parts);
    const read = () =>
      [parts.close, parts.buttons[0]!].map(
        (element) => getComputedStyle(element).backgroundColor,
      );
    const tonal = read();
    parts.menu.tonal = false;
    await settle(parts);

    expect(read()).toEqual(tonal);
  });
});

describe('mx-fab-menu placement', () => {
  const DIRECTIONS = [
    ['ltr', 'ltr'],
    ['rtl', 'rtl'],
    ['ltr', 'rtl'],
    ['rtl', 'ltr'],
  ] as const;

  /** How far the close button's top trailing corner is from the FAB's. */
  const cornerDistance = ({ close, fab, menu }: FABMenuParts) => {
    const edge = menu.matches(':dir(rtl)') ? 'left' : 'right';
    const from = close.getBoundingClientRect();
    const to = fab.getBoundingClientRect();

    return [Math.abs(from[edge] - to[edge]), Math.abs(from.top - to.top)];
  };

  const expectAtCorner = (parts: FABMenuParts) => {
    for (const distance of cornerDistance(parts)) {
      expect(distance).toBeLessThanOrEqual(0.5);
    }
  };

  describe.each(DIRECTIONS)(
    'in a %s page and a %s part',
    (pageDir, partDir) => {
      it.each(SIZES)(
        'should have the close button\'s top trailing corner at the FAB\'s with size="%s"',
        async (size) => {
          document.documentElement.dir = pageDir;
          const parts = await render(
            `<div dir="${partDir}">${markup(`size="${size}" style="position: fixed; left: 500px; top: 500px"`)}</div>`,
          );
          await open(parts);

          expectAtCorner(parts);
        },
      );
    },
  );

  it("should stay at the FAB's corner when the window's size changes", async () => {
    const parts = await render(markup(`size="large" style="${CORNER}"`));
    await open(parts);
    await setWindow(900, 600);
    await nextFrame();

    expectAtCorner(parts);
  });

  it("should stay at the FAB's corner when the page scrolls", async () => {
    const parts = await render(
      `<div style="height: 3000px; padding-top: 600px">${markup('')}</div>`,
    );
    await open(parts);
    window.scrollTo(0, 80);
    await nextFrame();
    await nextFrame();

    expectAtCorner(parts);
  });

  it('should stack the items above the close button, 4 apart and 8 from it', async () => {
    const parts = await render();
    await open(parts);
    const boxes = [...parts.buttons, parts.close].map((element) =>
      element.getBoundingClientRect(),
    );

    expect(
      boxes.slice(1).map(({ top }, index) => top - boxes[index]!.bottom),
    ).toEqual([4, 4, 8]);
  });

  it.each(['ltr', 'rtl'] as const)(
    "should have items as wide as their content on the close button's trailing edge in %s",
    async (dir) => {
      const parts = await render(
        `<div dir="${dir}">${markup('style="position: fixed; left: 500px; top: 500px"')}</div>`,
      );
      await open(parts);
      const edge = dir === 'rtl' ? 'left' : 'right';
      const boxes = parts.buttons.map((button) =>
        button.getBoundingClientRect(),
      );
      const { [edge]: trailing } = parts.close.getBoundingClientRect();
      const content = parts.items.map((item) => {
        const range = document.createRange();
        range.selectNodeContents(item);
        // 24 at each inline edge.
        return Math.round(range.getBoundingClientRect().width) + 48;
      });

      for (const box of boxes) {
        expect(box[edge]).toBeCloseTo(trailing, 2);
      }

      expect(boxes.map(({ width }) => Math.round(width))).toEqual(content);
    },
  );

  it('should let a press beside an item reach the page', async () => {
    const parts = await render(
      `<div id="page" style="position: fixed; inset: 0"></div>${markup()}`,
    );
    await open(parts);
    const wide = parts.buttons[0]!.getBoundingClientRect();
    const [, y] = centreOf(parts.buttons[1]!);

    expect(document.elementFromPoint(wide.left + 4, y)?.id).toBe('page');
  });
});

describe.each(['regular', 'large'] as const)(
  'mx-fab-menu scrolling with size="%s"',
  (size) => {
    /** In a window that is too short for six items. */
    const renderShort = async () => {
      await setWindow(1000, 380);
      return await render(
        markup(`size="${size}" style="${CORNER}"`, SIX_LABELS),
      );
    };

    const openShort = async () => {
      const parts = await renderShort();
      await open(parts);
      return parts;
    };

    /** At a scroll position between the two ends. */
    const openBetween = async () => {
      const parts = await openShort();
      parts.list.scrollTop = 30;
      return parts;
    };

    /** How far the last item is above the close button. */
    const lastGap = ({ close, buttons }: FABMenuParts) =>
      close.getBoundingClientRect().top -
      buttons.at(-1)!.getBoundingClientRect().bottom;

    /** Whether an item is whole in the area and clear of the close button. */
    const isInView = ({ close, list }: FABMenuParts, button: Element) => {
      const { top, bottom } = button.getBoundingClientRect();

      return (
        top >= list.getBoundingClientRect().top &&
        bottom <= close.getBoundingClientRect().top - 8
      );
    };

    it("should end the items' area at the FAB's bottom edge", async () => {
      const parts = await openShort();

      expect(parts.list.getBoundingClientRect().bottom).toBeCloseTo(
        parts.fab.getBoundingClientRect().bottom,
        1,
      );
    });

    it('should open at the end of the items, with the last one 8 above the close button', async () => {
      const parts = await openShort();

      expect(lastGap(parts)).toBeCloseTo(8, 1);
    });

    it('should open at the end of the items again after a scroll to the top', async () => {
      const parts = await openShort();
      parts.list.scrollTop = 0;
      const scrolled = lastGap(parts);
      await userEvent.keyboard('{Escape}');
      await settle(parts);
      await open(parts);

      expect(scrolled).toBeLessThan(0);
      expect(lastGap(parts)).toBeCloseTo(8, 1);
    });

    it('should show the first item by a scroll', async () => {
      const parts = await openShort();
      const first = parts.buttons[0]!;
      const isShown = isInView(parts, first);
      parts.list.scrollTop = 0;

      expect([
        isShown,
        isInView(parts, first),
        document.elementFromPoint(...centreOf(first)),
      ]).toEqual([false, true, parts.items[0]]);
    });

    it('should have the close button above an item that is behind it, and take its press', async () => {
      const parts = await openBetween();
      const [x, y] = centreOf(parts.close);
      const isBehind = document
        .elementsFromPoint(x, y)
        .some((element) => parts.items.includes(element as HTMLElement));

      expect([
        isBehind,
        parts.close.contains(parts.menu.shadowRoot!.elementFromPoint(x, y)),
      ]).toEqual([true, true]);
    });

    it('should bring each item that Tab focuses whole into view, clear of the close button', async () => {
      const parts = await openShort();
      const reached: boolean[] = [];

      for (const button of parts.buttons) {
        // oxlint-disable-next-line no-await-in-loop -- each key follows the last
        await userEvent.keyboard(TAB);
        reached.push(hasFocus(button) && isInView(parts, button));
      }

      expect(reached).toEqual(SIX_LABELS.map(() => true));
    });

    it('should have the first item whole in view after a Tab during the opening', async () => {
      const parts = await renderShort();
      parts.fab.focus();
      await userEvent.keyboard('{Enter}');
      stopAt(parts, 0);
      await userEvent.keyboard(TAB);
      resume(parts);
      await settle(parts);
      const first = parts.buttons[0]!;

      expect([hasFocus(first), isInView(parts, first)]).toEqual([true, true]);
    });

    it('should scroll nothing on a press on an item that is partly behind the close button', async () => {
      const parts = await openBetween();
      const before = parts.list.scrollTop;
      const onClick = vi.fn<(event: Event) => void>();
      const { top } = parts.close.getBoundingClientRect();
      const index = parts.buttons.findIndex(
        (button) => button.getBoundingClientRect().bottom > top,
      );
      parts.items[index]!.addEventListener('click', onClick);
      const { left, top: itemTop } =
        parts.buttons[index]!.getBoundingClientRect();
      await commands.pointerPress(left + 20, itemTop + 4);
      const pressed = parts.list.scrollTop;
      await commands.pointerRelease();

      expect([before, pressed, onClick.mock.calls.length]).toEqual([30, 30, 1]);
    });
  },
);

/** A small box that clips its content, and a bar of the page over it. */
function inClippingBox(content: string): string {
  return `<div style="position: absolute; left: 300px; top: 300px; width: 260px; height: 120px; overflow: hidden; transform: translate(0)">${content}</div><div style="position: fixed; inset: 0; z-index: 10; background: rgb(255, 200, 0)"></div>`;
}

const IN_BOX = 'style="position: absolute; right: 8px; bottom: 8px"';

/** The color that the page paints at a point, by a screenshot. */
async function paintedAt(x: number, y: number): Promise<readonly number[]> {
  const frame = document.createElement('div');
  frame.style.cssText = `position: fixed; left: ${Math.round(x) - 2}px; top: ${Math.round(y) - 2}px; width: 4px; height: 4px; pointer-events: none;`;
  document.body.append(frame);
  const { data, width } = await capture(frame);
  frame.remove();

  return [...data.slice((width + 1) * 4, (width + 1) * 4 + 3)];
}

/** A point of an item's container that its label doesn't draw on. */
function containerPoint(button: Element): readonly [number, number] {
  const { left, top, height } = button.getBoundingClientRect();

  return [left + 12, top + height / 2];
}

/** The items' container color, `tertiary-container`. */
const ITEM_COLOR = [188, 236, 231];

describe('mx-fab-menu layering', () => {
  it('should be whole and above the page in a box that clips it', async () => {
    const parts = await render(inClippingBox(markup(IN_BOX)));
    // The bar over the page takes the pointer.
    parts.fab.click();
    await settle(parts);

    expect(
      parts.buttons.map((button) =>
        document.elementFromPoint(...centreOf(button)),
      ),
    ).toEqual(parts.items);
  });

  it('should be drawn whole and above the page there while it closes', async () => {
    const parts = await render(inClippingBox(markup(IN_BOX)));
    parts.fab.click();
    await settle(parts);
    parts.close.click();
    // The last item to leave hasn't started.
    stopAt(parts, 50);

    expect(await paintedAt(...containerPoint(parts.buttons.at(-1)!))).toEqual(
      ITEM_COLOR,
    );
  });

  const OVER =
    '<div id="over" popover="manual" style="position: fixed; inset: auto 0 0 auto; margin: 0; border: none; padding: 0; width: 300px; height: 300px; background: rgb(200, 0, 0)"></div>';

  it.each(['before', 'during'])(
    "should stay below a page's popover that opens %s its closing",
    async (when) => {
      const parts = await render(`${markup()}${OVER}`);
      const over = document.querySelector<HTMLElement>('#over')!;
      await open(parts);

      if (when === 'before') {
        over.showPopover();
      }

      parts.close.click();
      stopAt(parts, 50);

      if (when === 'during') {
        over.showPopover();
      }

      expect(await paintedAt(...containerPoint(parts.buttons.at(-1)!))).toEqual(
        [200, 0, 0],
      );
    },
  );

  it("should leave a page's popover around it open, when it opens and when Escape closes it", async () => {
    const parts = await render(
      `<div id="outer" popover style="width: 300px; height: 300px">${markup(IN_BOX)}</div>`,
    );
    const outer = document.querySelector<HTMLElement>('#outer')!;
    outer.showPopover();
    await open(parts);
    const read = () => [outer.matches(':popover-open'), isOpen(parts)];
    const opened = read();
    await userEvent.keyboard('{Escape}');

    expect({ opened, closed: read() }).toEqual({
      opened: [true, true],
      closed: [true, false],
    });
  });

  it('should leave a modal dialog around it open, when it opens and when Escape closes it', async () => {
    const parts = await render(
      `<dialog style="width: 300px; height: 300px">${markup(IN_BOX)}</dialog>`,
    );
    const dialog = document.querySelector('dialog')!;
    dialog.showModal();
    await open(parts);
    const read = () => [dialog.open, isOpen(parts)];
    const opened = read();
    await userEvent.keyboard('{Escape}');

    expect({ opened, closed: read() }).toEqual({
      opened: [true, true],
      closed: [true, false],
    });
  });
});

/** What one frame of the closing draws. */
type Frame = Readonly<{
  /** The close button's size over the FAB's. */
  scale: number;
  corner: number;
  isFABDrawn: boolean;
  radius: string;
  background: string;
  /** Whether the close icon has its full opacity and isn't turned. */
  isIconWhole: boolean;
  items: readonly number[];
}>;

function readFrame(parts: FABMenuParts): Frame {
  const close = parts.close.getBoundingClientRect();
  const fab = parts.fab.getBoundingClientRect();
  const { borderRadius, backgroundColor } = getComputedStyle(parts.close);
  const { opacity: iconOpacity, rotate } = getComputedStyle(
    parts.close.querySelector('.glyph')!,
  );

  return {
    scale: close.width - fab.width,
    corner: Math.max(
      Math.abs(close.right - fab.right),
      Math.abs(close.top - fab.top),
    ),
    isFABDrawn: isFABDrawn(parts),
    radius: borderRadius,
    background: backgroundColor,
    isIconWhole: iconOpacity === '1' && rotate === 'none',
    items: parts.buttons.map((button) =>
      Number(getComputedStyle(button).opacity),
    ),
  };
}

const CLOSING_CASES = [
  ...WAYS.map(([way, close]) => [way, 'size="large"', close] as const),
  ['a press on the close button', 'tonal', WAYS[0]![1]] as const,
  ['a press on the close button', 'size="large" tonal', WAYS[0]![1]] as const,
];

describe('mx-fab-menu closing animation', () => {
  /** The frames of a closing, and what is at its end. */
  const readClosing = async (
    attributes: string,
    close: (parts: FABMenuParts) => Promise<void>,
  ) => {
    const parts = await render(
      `${PAGE_BUTTONS}${markup(`${attributes} style="${CORNER}"`)}`,
    );
    await open(parts);
    // The way out takes frames of its own, so the frames are read from the
    // start of the motion and not from its first drawn one.
    const started = new Promise<readonly Frame[]>((resolve) => {
      parts.popover.addEventListener('beforetoggle', () => {
        queueMicrotask(() => {
          resolve(readFrames(parts, () => readFrame(parts)));
        });
      });
    });
    await close(parts);

    return { parts, frames: await started };
  };

  describe.each(CLOSING_CASES)('by %s, with %s', (_, attributes, close) => {
    it("should move the close button to the FAB's size with its corner at the FAB's, and fade the items", async () => {
      const { frames } = await readClosing(attributes, close);
      const isLarge = attributes.includes('large');

      expect({
        between:
          !isLarge ||
          frames.some(({ scale }) => scale < -TOLERANCE && scale > -39),
        corner: frames.every(({ corner }) => corner <= TOLERANCE),
        faded: frames.some(({ items }) =>
          items.some((opacity) => opacity > 0 && opacity < 1),
        ),
      }).toEqual({ between: true, corner: true, faded: true });
    });

    it('should draw the FAB only once the close button has its size, shape and color', async () => {
      const { parts, frames } = await readClosing(attributes, close);
      const { borderRadius, backgroundColor } = getComputedStyle(parts.fab);
      const early = frames.filter(
        (frame) =>
          frame.isFABDrawn &&
          (Math.abs(frame.scale) > TOLERANCE ||
            Math.abs(parseFloat(frame.radius) - parseFloat(borderRadius)) >
              TOLERANCE ||
            frame.background !== backgroundColor),
      );

      expect([
        early,
        frames.some((frame) => frame.isFABDrawn),
        frames[0]!.isFABDrawn,
      ]).toEqual([[], true, false]);
    });

    it('should keep its close icon whole in every frame', async () => {
      const { frames } = await readClosing(attributes, close);

      expect(frames.every(({ isIconWhole }) => isIconWhole)).toBe(true);
    });

    it('should fade the item furthest from the FAB first', async () => {
      const { frames } = await readClosing(attributes, close);

      expect(
        frames.every(({ items }) =>
          items.every(
            (opacity, index) =>
              index === 0 || opacity >= items[index - 1]! - 0.001,
          ),
        ),
      ).toBe(true);
    });

    it('should end with the FAB alone', async () => {
      const { parts } = await readClosing(attributes, close);
      resume(parts);
      await settle(parts);

      expect([readState(parts), parts.popover.checkVisibility()]).toEqual([
        CLOSED,
        false,
      ]);
    });
  });

  it('should end by itself', async () => {
    const parts = await render();
    await open(parts);
    await clickCentre(parts.close);
    const started = readState(parts);
    await vi.waitFor(() => {
      expect(readState(parts)).toEqual(CLOSED);
    });

    expect(started).toEqual({ ...CLOSED, layer: true, fab: false });
  });

  it('should end when it closes before a frame has drawn it', async () => {
    const parts = await render();
    parts.fab.click();
    parts.close.click();
    await vi.waitFor(() => {
      expect(readState(parts)).toEqual(CLOSED);
    });
  });

  it("should start the opening from the FAB's size, shape and colors", async () => {
    const parts = await render(markup(`size="large" tonal style="${CORNER}"`));
    const { borderRadius, backgroundColor } = getComputedStyle(parts.fab);
    parts.fab.click();
    const [first] = readFrames(parts, () => readFrame(parts));

    expect({
      scale: first!.scale,
      radius: first!.radius,
      background: first!.background,
      items: first!.items,
    }).toEqual({
      scale: 0,
      radius: borderRadius,
      background: backgroundColor,
      items: [0, 0, 0],
    });
  });

  it('should show the item next to the FAB first on opening', async () => {
    const parts = await render();
    parts.fab.click();
    const frames = readFrames(parts, () => readFrame(parts));

    expect(
      frames.every(({ items }) =>
        items.every(
          (opacity, index) =>
            index === 0 || opacity >= items[index - 1]! - 0.001,
        ),
      ),
    ).toBe(true);
  });
});

describe('mx-fab-menu during closing', () => {
  const renderClosing = async () => {
    const parts = await render();
    await open(parts);
    parts.close.click();
    stopAt(parts, 150);
    return parts;
  };

  it('should have focus on its FAB, which is collapsed', async () => {
    const parts = await renderClosing();
    await nextFrame();

    expect([hasFocus(parts.fab), isExpanded(parts)]).toEqual([true, 'false']);
  });

  it('should have a close button and items that take no press', async () => {
    const parts = await renderClosing();

    const root = parts.menu.shadowRoot!;

    expect([
      parts.popover.contains(root.elementFromPoint(...centreOf(parts.close))),
      parts.items.includes(
        document.elementFromPoint(
          ...centreOf(parts.buttons[0]!),
        ) as HTMLElement,
      ),
    ]).toEqual([false, false]);
  });

  it('should have a close button and items that take no focus', async () => {
    const parts = await renderClosing();
    parts.close.focus();
    parts.items[0]!.focus();

    expect(hasFocus(parts.fab)).toBe(true);
  });

  it('should open again by a press on the FAB, and stay open after the motion', async () => {
    const parts = await renderClosing();
    await clickCentre(parts.fab);
    resume(parts);
    await settle(parts);
    // Past the time at which the first closing would have ended.
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });

    expect([readState(parts), hasFocus(parts.close)]).toEqual([OPEN, true]);
  });

  it("should open again from the close button's size", async () => {
    const parts = await render(markup(`size="large" style="${CORNER}"`));
    await open(parts);
    const readWidth = () => parts.close.getBoundingClientRect().width;
    const opened = readWidth();
    parts.close.click();

    // In the motion's own time, because Firefox and WebKit don't start a
    // transition from the value of one that a script has stopped or moved.
    while (readWidth() < opened + 15) {
      // oxlint-disable-next-line no-await-in-loop -- the frames are in sequence
      await nextFrame();
    }

    const width = readWidth();
    parts.fab.click();

    // Firefox gives the new transition the time of a later frame.
    expect(Math.abs(readWidth() - width)).toBeLessThan(8);
  });
});

describe('mx-fab-menu removal', () => {
  it.each(['open', 'closing'])(
    'should be closed when it is connected again after a removal while it is %s, and open by a press',
    async (when) => {
      const parts = await render(`<div>${markup()}</div>`);
      const parent = parts.menu.parentElement!;
      await open(parts);

      if (when === 'closing') {
        parts.close.click();
      }

      parts.menu.remove();
      parent.append(parts.menu);
      await nextFrame();
      const connected = readState(parts);
      await open(parts);

      expect({ connected, pressed: readState(parts) }).toEqual({
        connected: CLOSED,
        pressed: OPEN,
      });
    },
  );

  it('should do nothing by a click on its FAB while it is out of the document', async () => {
    const parts = await render();
    parts.menu.remove();
    parts.fab.click();

    expect(isOpen(parts)).toBe(false);
  });
});

describe('mx-fab-menu state open', () => {
  const hasState = ({ menu }: FABMenuParts) => menu.matches(':state(open)');

  /** Whether the host has the state when `button` next gets focus. */
  const atFocusOf = async (parts: FABMenuParts, button: HTMLElement) =>
    await new Promise<boolean>((resolve) => {
      button.addEventListener('focus', () => resolve(hasState(parts)), {
        once: true,
      });
    });

  it('should be off before the first opening and on while it is open', async () => {
    const parts = await render();
    const before = hasState(parts);
    await open(parts);

    expect([before, hasState(parts)]).toEqual([false, true]);
  });

  it('should be on when the close button gets focus', async () => {
    const parts = await render();
    const focused = atFocusOf(parts, parts.close);
    await clickCentre(parts.fab);

    expect(await focused).toBe(true);
  });

  it.each(WAYS.slice(0, 3))(
    'should be off when the FAB gets focus after %s, and in every frame of the closing',
    async (_, close) => {
      const parts = await render();
      await open(parts);
      const focused = atFocusOf(parts, parts.fab);
      await close(parts);
      const atFocus = await focused;
      const frames = readFrames(parts, () => hasState(parts));

      expect([atFocus, frames.includes(true)]).toEqual([false, false]);
    },
  );

  it('should be on again after a press on the FAB during closing', async () => {
    const parts = await render();
    await open(parts);
    parts.close.click();
    stopAt(parts, 100);
    await clickCentre(parts.fab);

    expect(hasState(parts)).toBe(true);
  });

  it('should be off once the FAB menu is out of the document, and when it is connected again', async () => {
    const parts = await render();
    await open(parts);
    parts.menu.remove();
    const removed = hasState(parts);
    document.body.append(parts.menu);

    expect([removed, hasState(parts)]).toEqual([false, false]);
  });
});

describe('mx-fab-menu in an mx-tooltip', () => {
  const useTooltip = async () => {
    const host = await createTooltip(
      markup('style="position: fixed; left: 400px; top: 500px"'),
      'Actions of the message',
    );
    const parts = partsOf(host.querySelector('mx-fab-menu')!);
    await tabOnto(host);
    await userEvent.keyboard('{Enter}');
    await nextFrame();
    await settleAnimations(parts.menu);

    return { host, parts };
  };

  it('should have the tooltip closed while it is open, and shown when Escape returns focus to the FAB', async () => {
    const { host, parts } = await useTooltip();
    await userEvent.keyboard(TAB);
    const opened = [isOpen(parts), host.open];
    await userEvent.keyboard('{Escape}');
    await frameAndTask();

    expect({ opened, closed: [isOpen(parts), host.open] }).toEqual({
      opened: [true, false],
      closed: [false, true],
    });
  });

  it('should have the tooltip closed while the pointer rests on an item, and close by one Escape', async () => {
    const { host, parts } = await useTooltip();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    onTestFinished(async () => {
      vi.useRealTimers();
      await hoverAway();
    });
    await hover(parts.items[1]!);
    vi.advanceTimersByTime(HOVER_DELAY * 2);
    const hovered = [isOpen(parts), host.open];
    await userEvent.keyboard('{Escape}');

    expect({ hovered, closed: isOpen(parts) }).toEqual({
      hovered: [true, false],
      closed: false,
    });
  });
});
