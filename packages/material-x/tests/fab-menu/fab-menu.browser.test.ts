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
  setReducedMotion,
  settleAnimations,
  srgb,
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
import { createWrapper } from '../wrapper.fixtures.ts';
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
  whenWaveEnds,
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

function opacityOf(element: Element): number {
  return Number(getComputedStyle(element).opacity);
}

function widthOf(element: Element): number {
  return element.getBoundingClientRect().width;
}

function isExpanded({ fab }: FABMenuParts): string | null {
  return fab.getAttribute('aria-expanded');
}

/** What an open or closed FAB menu that rests is like. */
function readState(parts: FABMenuParts): Readonly<Record<string, unknown>> {
  return {
    open: isOpen(parts),
    state: parts.menu.matches(':state(open)'),
    layer: parts.layer.matches(':popover-open'),
    expanded: isExpanded(parts),
    // The host's box keeps the closed FAB's size.
    asLargeAsHost:
      Math.abs(widthOf(parts.fab) - widthOf(parts.menu)) < TOLERANCE,
    icons: [opacityOf(parts.icon), opacityOf(parts.glyph)],
    items: parts.buttons.some((button) => button.checkVisibility()),
  };
}

/** With a FAB of the size `large`, whose size changes. */
const CLOSED = {
  open: false,
  state: false,
  layer: false,
  expanded: 'false',
  asLargeAsHost: true,
  icons: [1, 0],
  items: false,
};
const OPEN = {
  open: true,
  state: true,
  layer: true,
  expanded: 'true',
  asLargeAsHost: false,
  icons: [0, 1],
  items: true,
};

/**
 * For a wait on the motion, which starts and advances only when the browser
 * draws a frame. Timers run without one, so the limit is far above the motion's
 * half second, for a browser that draws no frame for a while.
 */
const MOTION_WAIT = { timeout: 10_000 };

/** Waits until the FAB menu rests in `state`. */
async function waitForState(
  parts: FABMenuParts,
  state: typeof CLOSED,
): Promise<void> {
  await vi.waitFor(() => {
    expect(readState(parts)).toEqual(state);
  }, MOTION_WAIT);
}

const LARGE = markup(`size="large" style="${CORNER}"`);

/**
 * The items' scroll position in each frame of a closing by `close`, until they
 * have faded. Each frame is drawn, because the browser can lose the position
 * between two frames and not in a style read.
 */
async function readClosingScroll(
  parts: FABMenuParts,
  close: (parts: FABMenuParts) => Promise<void>,
): Promise<readonly number[]> {
  const { list, popover } = parts;
  const positions: number[] = [];

  // The motion stops at its start, because `close` takes frames of its own.
  popover.addEventListener(
    'beforetoggle',
    () => {
      queueMicrotask(() => stopAt(parts, 0));
    },
    { once: true },
  );
  await close(parts);
  positions.push(list.scrollTop);

  for (
    let time = 0;
    getComputedStyle(list).visibility === 'visible';
    time += 1000 / 60
  ) {
    stopAt(parts, time);
    // oxlint-disable-next-line no-await-in-loop -- the frames are in sequence
    await nextFrame();
    positions.push(list.scrollTop);
  }

  return positions;
}

/** Each way in which a user closes the FAB menu. */
const WAYS: ReadonlyArray<
  readonly [way: string, close: (parts: FABMenuParts) => Promise<void>]
> = [
  ['a press on the button', async (parts) => await clickCentre(parts.fab)],
  [
    'Escape',
    async () => {
      await userEvent.keyboard('{Escape}');
    },
  ],
  ['a press on an item', async (parts) => await clickCentre(parts.buttons[1]!)],
  [
    'a press outside',
    async () => await clickCentre(document.querySelector('#before')!),
  ],
  [
    'Tab out of it',
    async ({ fab, items }) => {
      fab.focus();
      await userEvent.keyboard(TAB.repeat(items.length + 1));
    },
  ],
];

afterEach(() => {
  document.documentElement.removeAttribute('dir');
});

describe('mx-fab-menu opening', () => {
  it.each([
    ['a press', async ({ fab }: FABMenuParts) => await clickCentre(fab)],
    [
      'Enter',
      async ({ fab }: FABMenuParts) => {
        fab.focus();
        await userEvent.keyboard('{Enter}');
      },
    ],
    [
      'Space',
      async ({ fab }: FABMenuParts) => {
        fab.focus();
        await userEvent.keyboard(' ');
      },
    ],
  ])('should open by %s on the FAB, with focus on it', async (_, act) => {
    const parts = await render();
    await act(parts);
    await nextFrame();

    expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([true, true]);
  });

  it("should open by a script's click on the FAB while another element has focus, with focus on the FAB", async () => {
    const parts = await render(`${PAGE_BUTTONS}${markup()}`);
    document.querySelector<HTMLElement>('#before')!.focus();
    parts.fab.click();

    expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([true, true]);
  });

  it('should have one button, which has focus and takes the press closed, open and closed again', async () => {
    const parts = await render();
    const onClick = vi.fn<(event: Event) => void>();
    parts.fab.addEventListener('click', onClick);
    const read = () => [
      isOpen(parts),
      hasFocus(parts.fab),
      parts.menu.shadowRoot!.querySelectorAll('button, mx-fab').length,
    ];
    parts.menu.focus();
    const closed = read();
    await open(parts);
    const opened = read();
    await clickCentre(parts.fab);
    await settle(parts);

    expect({
      closed,
      opened,
      again: read(),
      clicks: onClick.mock.calls.length,
    }).toEqual({
      closed: [false, true, 1],
      opened: [true, true, 1],
      again: [false, true, 1],
      clicks: 2,
    });
  });

  it('should keep the box of its host', async () => {
    const parts = await render(`<p>${markup('size="large"')}</p>`);
    const before = parts.menu.getBoundingClientRect().toJSON() as unknown;
    await open(parts);

    expect(parts.menu.getBoundingClientRect().toJSON()).toEqual(before);
  });

  it.each(
    SIZES.flatMap((size) => [
      [size, ''] as const,
      [
        size,
        '--md-fab-container-width: 70px; --md-fab-container-height: 60px;',
      ] as const,
    ]),
  )(
    'should have the box and the shape of an mx-fab of size %s while it is closed, with the style "%s"',
    async (size, style) => {
      const { fab } = await render(
        `<div style="${style}">${markup(`size="${size}"`)}<mx-fab size="${size}" aria-label="Add"><mx-icon slot="icon">add</mx-icon></mx-fab></div>`,
      );
      const read = (button: Element) => {
        const { width, height } = button.getBoundingClientRect();

        return [width, height, getComputedStyle(button).borderRadius];
      };

      expect(read(fab)).toEqual(
        read(
          document
            .querySelector('div > mx-fab')!
            .shadowRoot!.querySelector('.host')!,
        ),
      );
    },
  );

  it('should be as large as its FAB', async () => {
    const parts = await render(markup('size="large"'));

    expect(parts.menu.getBoundingClientRect().toJSON()).toEqual(
      parts.fab.getBoundingClientRect().toJSON(),
    );
  });

  it.each(['closed', 'open'])(
    'should focus its FAB by focus() while it is %s',
    async (when) => {
      const parts = await render(`${PAGE_BUTTONS}${markup()}`);

      if (when === 'open') {
        await open(parts);
      }

      document.querySelector<HTMLElement>('#before')!.focus();
      parts.menu.focus();

      expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([
        when === 'open',
        true,
      ]);
    },
  );
});

describe('mx-fab-menu order of focus', () => {
  it('should move from the FAB through the items from the top by Tab', async () => {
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

  it('should stay open by Shift+Tab from the first item, with focus on the FAB', async () => {
    const parts = await render();
    await open(parts);
    await userEvent.keyboard(TAB);
    await userEvent.keyboard(SHIFT_TAB);
    await frameAndTask();

    expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([true, true]);
  });

  it('should close by Shift+Tab from the FAB', async () => {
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

  const CANCELS: ReadonlyArray<
    readonly [how: string, cancel: (parts: FABMenuParts) => void]
  > = [
    [
      'canceled by a listener on the document',
      () => {
        const controller = new AbortController();
        onTestFinished(() => controller.abort());
        document.addEventListener('click', (event) => event.preventDefault(), {
          signal: controller.signal,
        });
      },
    ],
    [
      'stopped at the item',
      ({ items }) => {
        items[1]!.addEventListener('click', (event) => {
          event.stopPropagation();
        });
      },
    ],
  ];

  it.each(CANCELS)(
    "should close with focus on the FAB when the item's click is %s (#1170)",
    async (_, cancel) => {
      const parts = await render();
      await open(parts);
      cancel(parts);
      await clickCentre(parts.buttons[1]!);
      await frameAndTask();

      expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([false, true]);
    },
  );

  /** Runs `listener` at each `click`, before the FAB menu's own listener. */
  const captureOnDocument = (listener: (event: Event) => void) => {
    const controller = new AbortController();
    onTestFinished(() => controller.abort());
    document.addEventListener('click', listener, {
      capture: true,
      signal: controller.signal,
    });
  };

  it("should stay open when a capturing listener on the document stops the item's click (#1170)", async () => {
    const parts = await render();
    await open(parts);
    captureOnDocument((event) => event.stopPropagation());
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(true);
  });

  const ACTIVATIONS: ReadonlyArray<
    readonly [
      how: string,
      activate: (parts: FABMenuParts, index: number) => Promise<void>,
    ]
  > = [
    [
      'Enter',
      async ({ items }, index) => {
        items[index]!.focus();
        await userEvent.keyboard('{Enter}');
      },
    ],
    [
      'a press',
      async ({ buttons }, index) => await clickCentre(buttons[index]!),
    ],
  ];

  it.each(ACTIVATIONS)(
    'should be closed with focus on the FAB when the listener of an item activated by %s runs (#1170)',
    async (_, activate) => {
      const parts = await render();
      const readings: unknown[] = [];
      parts.items[1]!.addEventListener('click', () => {
        readings.push([isOpen(parts), hasFocus(parts.fab)]);
      });
      await open(parts);
      await activate(parts, 1);

      expect(readings).toEqual([[false, true]]);
    },
  );

  // A script's `click()` runs no microtask between two listeners, as a key and a
  // press can.
  it("should be closed with focus on the FAB when the listener of an item activated by a script's click() runs (#1170)", async () => {
    const parts = await render();
    const item = parts.items[1]!;
    const readings: unknown[] = [];
    item.addEventListener('click', () => {
      readings.push([isOpen(parts), hasFocus(parts.fab)]);
    });
    await open(parts);
    item.focus();
    item.click();

    expect(readings).toEqual([[false, true]]);
  });

  it.each(ACTIVATIONS)(
    'should close at the click of an item that a listener on it removes, by %s, with focus on the FAB (#1242)',
    async (_, activate) => {
      const parts = await render();
      parts.items[1]!.addEventListener('click', () => parts.items[1]!.remove());
      await open(parts);
      await activate(parts, 1);
      await frameAndTask();

      expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([false, true]);
    },
  );

  it('should close at the click of an item that a microtask of its listener replaces (#1242)', async () => {
    const parts = await render();
    const item = parts.items[1]!;
    item.addEventListener('click', () => {
      queueMicrotask(() => {
        item.replaceWith(item.cloneNode(true));
      });
    });
    await open(parts);
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(false);
  });

  it('should close at the click of an item that a capturing listener on the document removes (#1242)', async () => {
    const parts = await render();
    await open(parts);
    captureOnDocument(() => parts.items[1]!.remove());
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(false);
  });

  it.each(ACTIVATIONS)(
    "should close at the click of an item that a page's element passes on and a listener removes, by %s (#1242)",
    async (_, activate) => {
      const { find, findAll } = createWrapper(
        `<mx-fab-menu aria-label="Actions" style="${CORNER}"><slot></slot></mx-fab-menu>`,
        LABELS.map(
          (label) => `<mx-fab-menu-item>${label}</mx-fab-menu-item>`,
        ).join(''),
      );
      await nextFrame();
      const parts = partsOf(find('mx-fab-menu'), findAll('mx-fab-menu-item'));
      parts.items[1]!.addEventListener('click', () => parts.items[1]!.remove());
      await open(parts);
      await activate(parts, 1);
      await frameAndTask();

      expect(isOpen(parts)).toBe(false);
    },
  );

  it('should stay open at a click in slotted content that is no item, also on an item inside it (#1242)', async () => {
    const parts = await render(
      `<mx-fab-menu aria-label="Actions" style="${CORNER}"><div><span>Text</span><mx-fab-menu-item>Inside</mx-fab-menu-item></div><mx-fab-menu-item>Item</mx-fab-menu-item></mx-fab-menu>`,
    );
    await open(parts);
    document.querySelector('span')!.click();
    const afterText = isOpen(parts);
    parts.items[0]!.click();
    await frameAndTask();

    expect([afterText, isOpen(parts)]).toEqual([true, true]);
  });

  /** A FAB menu whose second item has `keepopen`. */
  const renderKeepOpen = async (html?: string): Promise<FABMenuParts> => {
    const parts = await render(html);
    parts.items[1]!.toggleAttribute('keepopen', true);

    return parts;
  };

  it.each(ACTIVATIONS)(
    'should stay open with focus on an item with keepopen, which gets one click, by %s, and close by Escape (#1170)',
    async (_, activate) => {
      const parts = await renderKeepOpen();
      const onClick = vi.fn<() => void>();
      parts.items[1]!.addEventListener('click', onClick);
      await open(parts);
      await activate(parts, 1);
      await frameAndTask();
      const kept = [
        isOpen(parts),
        hasFocus(parts.buttons[1]!),
        onClick.mock.calls.length,
      ];
      await userEvent.keyboard('{Escape}');

      expect({ kept, closed: [isOpen(parts), hasFocus(parts.fab)] }).toEqual({
        kept: [true, true, 1],
        closed: [false, true],
      });
    },
  );

  it('should stay open when a capturing listener on the document sets keepopen at the click (#1170)', async () => {
    const parts = await render();
    await open(parts);
    captureOnDocument(() => {
      parts.items[1]!.toggleAttribute('keepopen', true);
    });
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(true);
  });

  it('should stay open when the listener of an item with keepopen removes it (#1242)', async () => {
    const parts = await renderKeepOpen();
    parts.items[1]!.addEventListener('click', () => parts.items[1]!.remove());
    await open(parts);
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect(isOpen(parts)).toBe(true);
  });

  const PRESS_KEYS = [
    ['Enter', '{Enter}'],
    ['Space', '[Space]'],
  ] as const;

  it.each(PRESS_KEYS)(
    'should close by %s at the FAB after the click of an item with keepopen',
    async (_, key) => {
      const parts = await renderKeepOpen();
      await open(parts);
      parts.items[1]!.focus();
      await userEvent.keyboard('{Enter}');
      const isFocusOnItem = hasFocus(parts.buttons[1]!);
      parts.fab.focus();
      await userEvent.keyboard(key);

      expect([isFocusOnItem, isOpen(parts)]).toEqual([true, false]);
    },
  );

  it.each(PRESS_KEYS)(
    "should open by %s at the FAB after an item's click that closed it",
    async (_, key) => {
      const parts = await render();
      await open(parts);
      parts.items[1]!.focus();
      await userEvent.keyboard('{Enter}');
      const isClosed = !isOpen(parts);
      const isFocusOnFAB = hasFocus(parts.fab);
      await userEvent.keyboard(key);

      expect([isClosed, isFocusOnFAB, isOpen(parts)]).toEqual([
        true,
        true,
        true,
      ]);
    },
  );

  /** Opens a FAB menu, focuses its second item and counts the FAB's clicks. */
  const openAtItem = async (html?: string) => {
    const parts = await render(html);
    const onFABClick = vi.fn<() => void>();
    await open(parts);
    parts.fab.addEventListener('click', onFABClick);
    parts.items[1]!.focus();

    return { parts, onFABClick };
  };

  /** Holds `key` down, and waits for a frame and a task. */
  const holdKey = async (key: string) => {
    await commands.keyPress(key);
    await frameAndTask();
  };

  /**
   * Repeats a held `key` three times, because an even number of presses would
   * leave the FAB menu as it was.
   */
  const repeatKey = async (key: string) => {
    await commands.keyPress(key);
    await commands.keyPress(key);
    await commands.keyPress(key);
  };

  it(
    'should stay open by a held Enter after the click of an item with keepopen whose listener focuses the FAB (#1224)',
    { tags: ['playwright'] },
    async () => {
      const { parts, onFABClick } = await openAtItem();
      parts.items[1]!.toggleAttribute('keepopen', true);
      parts.items[1]!.addEventListener('click', () => parts.fab.focus());
      await holdKey('Enter');
      const isFocusOnFAB = hasFocus(parts.fab);
      await repeatKey('Enter');

      expect([
        isFocusOnFAB,
        onFABClick.mock.calls.length,
        isOpen(parts),
      ]).toEqual([true, 0, true]);
    },
  );

  it(
    "should stay closed by a held Enter when focus leaves the FAB and comes back after an item's click (#1224)",
    { tags: ['playwright'] },
    async () => {
      const { parts, onFABClick } = await openAtItem(
        `${PAGE_BUTTONS}${markup()}`,
      );
      await holdKey('Enter');
      document.querySelector<HTMLElement>('#before')!.focus();
      parts.fab.focus();
      await repeatKey('Enter');

      expect([onFABClick.mock.calls.length, isOpen(parts)]).toEqual([0, false]);
    },
  );

  it.each(PRESS_KEYS)(
    "should stay closed by a held Enter after an item's click, and open by a new press of %s, when the page stops each keydown (#1224)",
    { tags: ['playwright'] },
    async (_, key) => {
      const { parts, onFABClick } = await openAtItem();
      const controller = new AbortController();
      onTestFinished(() => controller.abort());
      window.addEventListener('keydown', (event) => event.stopPropagation(), {
        capture: true,
        signal: controller.signal,
      });
      await holdKey('Enter');
      const isFocusOnFAB = hasFocus(parts.fab);
      await repeatKey('Enter');
      const held = [onFABClick.mock.calls.length, isOpen(parts)];
      await commands.keyRelease('Enter');
      await userEvent.keyboard(key);

      expect({
        isFocusOnFAB,
        held,
        pressed: [onFABClick.mock.calls.length, isOpen(parts)],
      }).toEqual({ isFocusOnFAB: true, held: [0, false], pressed: [1, true] });
    },
  );

  it(
    "should stay closed by a held Space whose keydown a listener of the page turns into an item's click (#1224)",
    { tags: ['playwright'] },
    async () => {
      const { parts, onFABClick } = await openAtItem();
      const item = parts.items[1]!;
      item.addEventListener('keydown', () => item.click(), { once: true });
      await holdKey('Space');
      const isFocusOnFAB = hasFocus(parts.fab);
      await commands.keyPress('Space');
      await commands.keyRelease('Space');

      expect([
        isFocusOnFAB,
        onFABClick.mock.calls.length,
        isOpen(parts),
      ]).toEqual([true, 0, false]);
    },
  );

  it(
    "should stay closed by a held Enter after an item's click that closed it (#1224)",
    { tags: ['playwright'] },
    async () => {
      const { parts, onFABClick } = await openAtItem();
      await holdKey('Enter');
      const isFocusOnFAB = hasFocus(parts.fab);
      await repeatKey('Enter');

      expect([
        isFocusOnFAB,
        onFABClick.mock.calls.length,
        isOpen(parts),
      ]).toEqual([true, 0, false]);
    },
  );

  it(
    'should open once by a held Enter on the FAB (#1224)',
    { tags: ['playwright'] },
    async () => {
      const parts = await render();
      const onFABClick = vi.fn<() => void>();
      parts.fab.addEventListener('click', onFABClick);
      parts.fab.focus();
      await commands.keyPress('Enter');
      await repeatKey('Enter');

      expect([onFABClick.mock.calls.length, isOpen(parts)]).toEqual([1, true]);
    },
  );

  it(
    'should let a held Tab move focus past the FAB (#1224)',
    { tags: ['playwright'] },
    async () => {
      const parts = await render(
        `${PAGE_BUTTONS}${markup()}<button id="after">After</button>`,
      );
      document.querySelector<HTMLElement>('#before')!.focus();
      await commands.keyPress('Tab');
      const isFocusOnFAB = hasFocus(parts.fab);
      await commands.keyPress('Tab');

      expect([
        isFocusOnFAB,
        hasFocus(document.querySelector('#after')!),
      ]).toEqual([true, true]);
    },
  );

  describe(
    'at a key held on an item with keepopen (#1341)',
    { tags: ['playwright'] },
    () => {
      /** Opens a FAB menu, focuses its item with `keepopen` and counts its clicks. */
      const openAtKeepOpen = async (html?: string) => {
        const parts = await renderKeepOpen(html);
        const onClick = vi.fn<() => void>();
        parts.items[1]!.addEventListener('click', onClick);
        await open(parts);
        parts.items[1]!.focus();

        return { parts, onClick };
      };

      /** Holds `key` for four `keydown` events and releases it. */
      const holdAndRelease = async (key: string) => {
        await commands.keyPress(key);
        await repeatKey(key);
        await commands.keyRelease(key);
        await frameAndTask();
      };

      it.each(['Enter', 'Space'])(
        'should give the item one click for each hold of %s',
        async (key) => {
          const { parts, onClick } = await openAtKeepOpen();
          await holdAndRelease(key);
          const first = onClick.mock.calls.length;
          await holdAndRelease(key);

          expect([first, onClick.mock.calls.length, isOpen(parts)]).toEqual([
            1,
            2,
            true,
          ]);
        },
      );

      it('should give the item one click by a held Enter when the page stops each keydown', async () => {
        const { onClick } = await openAtKeepOpen();
        const controller = new AbortController();
        onTestFinished(() => controller.abort());
        window.addEventListener('keydown', (event) => event.stopPropagation(), {
          capture: true,
          signal: controller.signal,
        });
        await holdAndRelease('Enter');

        expect(onClick).toHaveBeenCalledOnce();
      });

      it.each(['Enter', 'Space'])(
        'should give the item no click by a held %s that was first pressed on another element',
        async (key) => {
          const { parts, onClick } = await openAtKeepOpen(
            `${PAGE_BUTTONS}${markup()}`,
          );
          document.querySelector<HTMLElement>('#before')!.focus();
          await commands.keyPress(key);
          parts.items[1]!.focus();
          await repeatKey(key);
          await commands.keyRelease(key);
          await frameAndTask();

          expect([
            onClick.mock.calls.length,
            hasFocus(parts.buttons[1]!),
          ]).toEqual([0, true]);
        },
      );

      it('should move focus on from the item at each repeat of Tab', async () => {
        const { parts } = await openAtKeepOpen();
        parts.fab.focus();
        const focused: boolean[] = [];

        for (const button of parts.buttons) {
          // oxlint-disable-next-line no-await-in-loop -- each event follows the last
          await commands.keyPress('Tab');
          focused.push(hasFocus(button));
        }

        await commands.keyRelease('Tab');

        expect(focused).toEqual([true, true, true]);
      });
    },
  );

  it('should leave focus where the listener of an item with keepopen puts it', async () => {
    const parts = await renderKeepOpen(`${PAGE_BUTTONS}${markup()}`);
    const button = document.querySelector<HTMLElement>('#before')!;
    parts.items[1]!.addEventListener('click', () => button.focus());
    await open(parts);
    await clickCentre(parts.buttons[1]!);
    await frameAndTask();

    expect([isOpen(parts), hasFocus(button)]).toEqual([true, true]);
  });

  it('should stay closed after the release of the press on the button', async () => {
    const parts = await render(LARGE);
    await open(parts);
    await clickCentre(parts.fab);
    await settle(parts);

    expect(readState(parts)).toEqual(CLOSED);
  });
});

/** Closes by its own rules, and has the FAB menu in it or beside it. */
const DIALOG = '<dialog><button id="in">In the dialog</button></dialog>';

describe('mx-fab-menu and a dialog', () => {
  const renderWithDialog = async () => {
    const parts = await render(`${LARGE}${DIALOG}`);

    return { parts, dialog: document.querySelector('dialog')! };
  };

  const expectClosed = async (parts: FABMenuParts) =>
    await waitForState(parts, CLOSED);

  const OPENINGS: ReadonlyArray<
    readonly [
      how: string,
      act: (parts: FABMenuParts, dialog: HTMLDialogElement) => Promise<void>,
    ]
  > = [
    [
      "showModal() in an item's click",
      async ({ items, buttons }, dialog) => {
        items[1]!.addEventListener('click', () => dialog.showModal());
        await clickCentre(buttons[1]!);
      },
    ],
    [
      "show() in an item's click",
      async ({ items, buttons }, dialog) => {
        items[1]!.addEventListener('click', () => dialog.show());
        await clickCentre(buttons[1]!);
      },
    ],
    [
      'showModal() in a script',
      async (_, dialog) => {
        dialog.showModal();
        await Promise.resolve();
      },
    ],
  ];

  const expectClosedByDialog = async (act: (typeof OPENINGS)[number][1]) => {
    const { parts, dialog } = await renderWithDialog();
    await open(parts);
    await act(parts, dialog);
    await expectClosed(parts);
    dialog.close();
    await nextFrame();
    await expectClosed(parts);
    await open(parts);

    expect(readState(parts)).toEqual(OPEN);
  };

  it.each(OPENINGS)(
    'should be closed under a dialog that opens and after it by %s, and open by the next press',
    async (_, act) => {
      await expectClosedByDialog(act);
    },
  );

  it.each(OPENINGS)(
    'should be closed under a dialog that opens and after it by %s under reduced motion',
    { tags: ['playwright'] },
    async (_, act) => {
      await setReducedMotion(true);
      onTestFinished(async () => await setReducedMotion(false));
      await expectClosedByDialog(act);
    },
  );

  it('should be closed in a modal dialog that closes over the open FAB menu and opens again', async () => {
    const parts = await render(
      `<dialog style="width: 400px; height: 500px">${markup('size="large" style="position: absolute; right: 8px; bottom: 8px"')}</dialog>`,
    );
    const dialog = document.querySelector('dialog')!;
    dialog.showModal();
    await open(parts);
    dialog.close();
    await nextFrame();
    dialog.showModal();
    await expectClosed(parts);
    await open(parts);

    expect(readState(parts)).toEqual(OPEN);
  });

  it.each([
    [
      'Enter',
      async ({ items }: FABMenuParts) => {
        items[1]!.focus();
        await userEvent.keyboard('{Enter}');
      },
    ],
    [
      'a press',
      async ({ buttons }: FABMenuParts) => await clickCentre(buttons[1]!),
    ],
  ])(
    'should have focus on its FAB when Escape closes a dialog that an item opened by %s',
    async (_, act) => {
      const { parts, dialog } = await renderWithDialog();
      parts.items[1]!.addEventListener('click', () => dialog.showModal());
      await open(parts);
      await act(parts);
      await frameAndTask();
      const opened = dialog.open;
      await userEvent.keyboard('{Escape}');
      await frameAndTask();

      expect([opened, dialog.open, hasFocus(parts.fab)]).toEqual([
        true,
        false,
        true,
      ]);
    },
  );

  const OTHER_OPENINGS: typeof OPENINGS = [
    [
      'the listener of an item with keepopen',
      async ({ items, buttons }, dialog) => {
        items[1]!.toggleAttribute('keepopen', true);
        items[1]!.addEventListener('click', () => dialog.showModal());
        await clickCentre(buttons[1]!);
      },
    ],
    [
      'a script',
      async ({ items }, dialog) => {
        items[1]!.focus();
        dialog.showModal();
        await Promise.resolve();
      },
    ],
  ];

  it.each(OTHER_OPENINGS)(
    'should have focus on its FAB by focus() at the close event of a dialog that %s opens',
    async (_, act) => {
      const { parts, dialog } = await renderWithDialog();
      dialog.addEventListener('close', () => parts.menu.focus());
      await open(parts);
      await act(parts, dialog);
      await expectClosed(parts);
      dialog.close();
      await frameAndTask();

      expect([isOpen(parts), hasFocus(parts.fab)]).toEqual([false, true]);
    },
  );
});

describe('mx-fab-menu attributes', () => {
  const backgroundOf = (element: Element) =>
    getComputedStyle(element).backgroundColor;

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
    'should draw the button as the FAB of color="%s", open and closed, and an item as its tonal FAB',
    async (color) => {
      const parts = await render(
        `${markup(`color="${color}" style="${CORNER}"`)}<mx-fab color="${color}"></mx-fab><mx-fab color="${color}" tonal></mx-fab>`,
      );
      const closed = backgroundOf(parts.fab);
      await open(parts);
      const [fab, tonalFAB] = [
        ...document.querySelectorAll('body > mx-fab'),
      ].map((element) => element.shadowRoot!.querySelector('button')!);

      expect([
        closed,
        backgroundOf(parts.fab),
        backgroundOf(parts.buttons[0]!),
      ]).toEqual([
        backgroundOf(fab!),
        backgroundOf(fab!),
        backgroundOf(tonalFAB!),
      ]);
    },
  );

  it('should draw the closed FAB alone with tonal, and a change of it at the close', async () => {
    const parts = await render(
      `${markup(`tonal style="${CORNER}"`)}<mx-fab></mx-fab><mx-fab tonal></mx-fab>`,
    );
    const [plain, tonal] = [...document.querySelectorAll('body > mx-fab')].map(
      (element) => backgroundOf(element.shadowRoot!.querySelector('button')!),
    );
    const readings = [backgroundOf(parts.fab)];
    await open(parts);
    readings.push(backgroundOf(parts.fab));
    parts.menu.tonal = false;
    await clickCentre(parts.fab);
    await settle(parts);
    readings.push(backgroundOf(parts.fab));
    await open(parts);
    parts.menu.tonal = true;
    await settle(parts);
    readings.push(backgroundOf(parts.fab));
    await clickCentre(parts.fab);
    await settle(parts);
    readings.push(backgroundOf(parts.fab));

    expect(readings).toEqual([tonal, plain, plain, plain, tonal]);
  });
});

describe('mx-fab-menu placement', () => {
  const DIRECTIONS = [
    ['ltr', 'ltr'],
    ['rtl', 'rtl'],
    ['ltr', 'rtl'],
    ['rtl', 'ltr'],
  ] as const;

  /** How far the button's top trailing corner is from the closed FAB's. */
  const cornerDistance = ({ fab, menu }: FABMenuParts) => {
    const edge = menu.matches(':dir(rtl)') ? 'left' : 'right';
    const from = fab.getBoundingClientRect();
    // The host's box keeps the closed FAB's place.
    const to = menu.getBoundingClientRect();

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
        'should have the open button\'s top trailing corner at the closed FAB\'s with size="%s"',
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

  it('should stack the items above the button, 4 apart and 8 from it', async () => {
    const parts = await render();
    await open(parts);
    const boxes = [...parts.buttons, parts.fab].map((element) =>
      element.getBoundingClientRect(),
    );

    expect(
      boxes.slice(1).map(({ top }, index) => top - boxes[index]!.bottom),
    ).toEqual([4, 4, 8]);
  });

  it.each(['ltr', 'rtl'] as const)(
    "should have items as wide as their content on the button's trailing edge in %s",
    async (dir) => {
      const parts = await render(
        `<div dir="${dir}">${markup('style="position: fixed; left: 500px; top: 500px"')}</div>`,
      );
      await open(parts);
      const edge = dir === 'rtl' ? 'left' : 'right';
      const boxes = parts.buttons.map((button) =>
        button.getBoundingClientRect(),
      );
      const { [edge]: trailing } = parts.fab.getBoundingClientRect();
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

  it('should have a label that is wider than the window on more lines, 16 inside it', async () => {
    await setWindow(320, 700);
    const parts = await render(
      markup(undefined, [
        'Verschiebe die Unterhaltung in den Ordner der abgeschlossenen Projekte',
        'Share',
      ]),
    );
    await open(parts);
    const [long, short] = parts.buttons.map((button) =>
      button.getBoundingClientRect(),
    );
    const { scrollWidth, clientWidth } = parts.buttons[0]!;

    expect({
      left: long!.left,
      right: long!.right,
      cut: scrollWidth > clientWidth,
      higher: long!.height > short!.height,
      short: [short!.height, short!.width < 120],
    }).toEqual({
      left: 16,
      right: 304,
      cut: false,
      higher: true,
      short: [56, true],
    });
  });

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

describe('mx-fab-menu under a CSS zoom', () => {
  const ZOOM = 1.5;

  const renderZoomed = async (size: FABSize) =>
    await render(
      `<div style="zoom: ${ZOOM}">${markup(`size="${size}" style="${CORNER}"`)}<mx-fab size="${size}" aria-label="Add"><mx-icon slot="icon">add</mx-icon></mx-fab></div>`,
    );

  /** The drawn size of a button, and its corner radius without the zoom. */
  const read = (button: Element) => {
    const { width, height } = button.getBoundingClientRect();

    return [width, height, getComputedStyle(button).borderRadius];
  };

  it.each(SIZES)(
    'should have the closed button as large and as round as an mx-fab with size="%s"',
    async (size) => {
      const { fab } = await renderZoomed(size);

      expect(read(fab)).toEqual(
        read(
          document
            .querySelector('div > mx-fab')!
            .shadowRoot!.querySelector('.host')!,
        ),
      );
    },
  );

  it.each(SIZES)(
    'should have the open button at the zoomed size of the close button, with its corner in place, with size="%s"',
    async (size) => {
      const parts = await renderZoomed(size);
      const closed = parts.fab.getBoundingClientRect();
      await open(parts);
      const opened = parts.fab.getBoundingClientRect();

      expect(read(parts.fab)).toEqual([56 * ZOOM, 56 * ZOOM, '28px']);
      expect(opened.right).toBeCloseTo(closed.right, 1);
      expect(opened.top).toBeCloseTo(closed.top, 1);
    },
  );

  it.each(['opening', 'closing'])(
    'should have a size between the two during the %s of a large one',
    async (motion) => {
      const parts = await renderZoomed('large');

      if (motion === 'closing') {
        await open(parts);
      }

      parts.fab.click();
      stopAt(parts, 80);
      const width = widthOf(parts.fab);

      // It has moved about half of the way.
      expect(width).toBeGreaterThan(66 * ZOOM);
      expect(width).toBeLessThan(82 * ZOOM);
    },
  );
});

describe.each(['regular', 'large'] as const)(
  'mx-fab-menu scrolling with size="%s"',
  (size) => {
    /** In a window that is too short for six items. */
    const renderShort = async (zoom = 1) => {
      await setWindow(1000, 380);
      return await render(
        `<div style="zoom: ${zoom}">${markup(`size="${size}" style="${CORNER}"`, SIX_LABELS)}</div>`,
      );
    };

    const openShort = async (zoom?: number) => {
      const parts = await renderShort(zoom);
      await open(parts);
      return parts;
    };

    /** At a scroll position between the two ends. */
    const openBetween = async () => {
      const parts = await openShort();
      parts.list.scrollTop = 30;
      return parts;
    };

    /** How far the last item is above the button. */
    const lastGap = ({ fab, buttons }: FABMenuParts) =>
      fab.getBoundingClientRect().top -
      buttons.at(-1)!.getBoundingClientRect().bottom;

    /** Whether an item is whole in the area and clear of the button. */
    const isInView = ({ fab, list }: FABMenuParts, button: Element) => {
      const { top, bottom } = button.getBoundingClientRect();

      return (
        top >= list.getBoundingClientRect().top &&
        bottom <= fab.getBoundingClientRect().top - 8
      );
    };

    it("should end the items' area at the closed FAB's bottom edge", async () => {
      const parts = await openShort();

      expect(parts.list.getBoundingClientRect().bottom).toBeCloseTo(
        parts.menu.getBoundingClientRect().bottom,
        1,
      );
    });

    it('should open at the end of the items, with the last one 8 above the button', async () => {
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

    it.each(['end', 'start'])(
      'should open at the end of the items by a press during a closing that began at their %s (#1318)',
      async (from) => {
        const parts = await openShort();

        if (from === 'start') {
          parts.list.scrollTop = 0;
        }

        parts.fab.click();
        stopAt(parts, 150);
        await nextFrame();
        const isClosing = parts.layer.matches(':popover-open');
        await clickCentre(parts.fab);
        resume(parts);
        await settle(parts);

        expect([isClosing, isOpen(parts)]).toEqual([true, true]);
        expect(lastGap(parts)).toBeCloseTo(8, 1);
      },
    );

    it.each(
      WAYS.slice(0, 2).flatMap(([way, close]) => [
        [way, 'at their end', openShort, close] as const,
        [way, 'between their ends', openBetween, close] as const,
      ]),
    )(
      'should keep the scroll position in each frame of the closing by %s with the items %s (#1318)',
      async (_, __, openAt, close) => {
        const parts = await openAt();
        const { scrollTop } = parts.list;
        const positions = await readClosingScroll(parts, close);

        expect(scrollTop).toBeGreaterThan(0);
        expect(new Set(positions)).toEqual(new Set([scrollTop]));
      },
    );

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

    it('should have the button above an item that is behind it, and take its press', async () => {
      const parts = await openBetween();
      const [x, y] = centreOf(parts.fab);
      const isBehind = document
        .elementsFromPoint(x, y)
        .some((element) => parts.items.includes(element as HTMLElement));

      // Asked of the shadow root, Firefox leaves out an item, which is in the
      // document's tree. The document gives the FAB menu for its button.
      expect([isBehind, document.elementFromPoint(x, y)]).toEqual([
        true,
        parts.menu,
      ]);
    });

    it.each([1, 1.5])(
      'should bring each item that Tab focuses whole into view, clear of the button, with zoom: %s',
      async (zoom) => {
        const parts = await openShort(zoom);
        const reached: boolean[] = [];

        for (const button of parts.buttons) {
          // oxlint-disable-next-line no-await-in-loop -- each key follows the last
          await userEvent.keyboard(TAB);
          reached.push(hasFocus(button) && isInView(parts, button));
        }

        expect(reached).toEqual(SIX_LABELS.map(() => true));
      },
    );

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

    it('should scroll nothing on a press on an item that is partly behind the button', async () => {
      const parts = await openBetween();
      const before = parts.list.scrollTop;
      const onClick = vi.fn<(event: Event) => void>();
      const { top } = parts.fab.getBoundingClientRect();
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

describe("mx-fab-menu and the browser's scroll anchoring", () => {
  const anchoringOf = ({ list }: FABMenuParts) =>
    getComputedStyle(list).overflowAnchor;

  const startClosing = async () => {
    const parts = await render(LARGE);
    await open(parts);
    parts.fab.click();
    return parts;
  };

  const startOpeningDuringClosing = async () => {
    const parts = await startClosing();
    stopAt(parts, 150);
    await nextFrame();
    expect(parts.layer.matches(':popover-open')).toBe(true);
    parts.fab.click();
    return parts;
  };

  const startOpening = async () => {
    const parts = await render(LARGE);
    parts.fab.click();
    return parts;
  };

  // A lost scroll position comes in some motions only, so the rows read the
  // value that prevents it.
  it.each([
    ['an opening', startOpening],
    ['a closing', startClosing],
    ['an opening during closing', startOpeningDuringClosing],
  ])('should be off in each frame of %s (#1318)', async (_, start) => {
    const parts = await start();

    expect(new Set(readFrames(parts, () => anchoringOf(parts)))).toEqual(
      new Set(['none']),
    );
  });

  it.each([
    ['an opening', startOpening],
    ['an opening during closing', startOpeningDuringClosing],
  ])('should be on when %s has ended (#1318)', async (_, start) => {
    const parts = await start();
    resume(parts);
    await settle(parts);

    expect([isOpen(parts), anchoringOf(parts)]).toEqual([true, 'auto']);
  });
});

describe('mx-fab-menu scrolling with labels on several lines', () => {
  // The place's far edge leaves the labels more lines than the window would.
  it.each([
    ['ltr', 'right'],
    ['rtl', 'left'],
  ])(
    'should keep the scroll position in each frame of the closing in %s (#1318)',
    async (direction, side) => {
      await setWindow(800, 200);
      const parts = await render(
        markup(
          `dir="${direction}" style="position: fixed; ${side}: 600px; bottom: 16px"`,
          SIX_LABELS.map((label) => `${label} and all of the other pages too`),
        ),
      );
      await open(parts);
      const { scrollTop } = parts.list;
      const positions = await readClosingScroll(parts, WAYS[0]![1]);

      expect(scrollTop).toBeGreaterThan(0);
      expect(new Set(positions)).toEqual(new Set([scrollTop]));
    },
  );
});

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
    parts.fab.click();
    // The last item to leave hasn't started.
    stopAt(parts, 50);

    expect(await paintedAt(...containerPoint(parts.buttons.at(-1)!))).toEqual(
      ITEM_COLOR,
    );
  });

  it("should stay drawn when a box of the page scrolls the FAB's place out of its view", async () => {
    const parts = await render(
      `<div id="box" style="position: fixed; left: 500px; top: 400px; width: 300px; height: 100px; overflow: auto"><div style="height: 600px; padding-top: 20px">${markup('')}</div></div>`,
    );
    await open(parts);
    await hoverAway();
    await whenWaveEnds(parts);
    const box = document.querySelector('#box')!;
    box.scrollTop = 150;
    await nextFrame();
    await nextFrame();
    await settle(parts);
    const painted = [
      await paintedAt(...containerPoint(parts.fab)),
      await paintedAt(...containerPoint(parts.buttons.at(-1)!)),
    ];

    expect({
      isOut:
        parts.menu.getBoundingClientRect().bottom <
        box.getBoundingClientRect().top,
      painted,
    }).toEqual({
      isOut: true,
      painted: [
        srgb(getComputedStyle(parts.fab).backgroundColor).slice(0, 3),
        ITEM_COLOR,
      ],
    });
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

      parts.fab.click();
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

/** What one frame of the motion draws. */
type Frame = Readonly<{
  size: number;
  /** How far the button's top trailing corner is from the closed FAB's. */
  corner: number;
  radius: number;
  background: readonly number[];
  /** The opacities of the FAB's icon and of the close icon. */
  icons: readonly number[];
  items: readonly number[];
}>;

function readFrame(parts: FABMenuParts): Frame {
  const button = parts.fab.getBoundingClientRect();
  const place = parts.menu.getBoundingClientRect();
  const { borderTopLeftRadius, backgroundColor } = getComputedStyle(parts.fab);

  return {
    size: button.width,
    corner: Math.max(
      Math.abs(button.right - place.right),
      Math.abs(button.top - place.top),
    ),
    radius: parseFloat(borderTopLeftRadius),
    background: srgb(backgroundColor),
    icons: [parts.icon, parts.glyph].map(opacityOf),
    items: parts.buttons.map(opacityOf),
  };
}

/** The largest change of size, shape and color from one frame to the next. */
function largestSteps(
  frames: readonly Frame[],
): Readonly<Record<'size' | 'radius' | 'color', number>> {
  const steps = frames.slice(1).map((frame, index) => {
    const previous = frames[index]!;

    return {
      size: Math.abs(frame.size - previous.size),
      radius: Math.abs(frame.radius - previous.radius),
      color: Math.max(
        ...frame.background.map((channel, at) =>
          Math.abs(channel - previous.background[at]!),
        ),
      ),
    };
  });

  return {
    size: Math.max(...steps.map(({ size }) => size)),
    radius: Math.max(...steps.map(({ radius }) => radius)),
    color: Math.max(...steps.map(({ color }) => color)),
  };
}

/**
 * How much more opacity an item has than the one above it, for each frame in
 * which both are on their way. The lower one starts first on opening, and the
 * upper one on closing, so the lower one has more in both.
 */
function leadsOf(frames: readonly Frame[]): readonly number[] {
  return frames.flatMap(({ items }) =>
    items
      .slice(1)
      .map((below, index) => [items[index]!, below] as const)
      .filter((pair) => pair.every((opacity) => opacity > 0 && opacity < 1))
      .map(([above, below]) => below - above),
  );
}

const MOTIONS: ReadonlyArray<
  readonly [
    way: string,
    act: (parts: FABMenuParts) => Promise<void>,
    isOpening: boolean,
  ]
> = [
  [
    'opening by a press on the button',
    async (parts) => await clickCentre(parts.fab),
    true,
  ],
  ...WAYS.map(([way, close]) => [`closing by ${way}`, close, false] as const),
];

describe('mx-fab-menu motion', () => {
  /** The frames of an opening or a closing, with what is before and after. */
  const readMotion = async (
    attributes: string,
    act: (parts: FABMenuParts) => Promise<void>,
    isOpening: boolean,
  ) => {
    const parts = await render(
      `${PAGE_BUTTONS}${markup(`${attributes} style="${CORNER}"`)}`,
    );

    if (!isOpening) {
      await open(parts);
    }

    const before = readFrame(parts);
    // The act takes frames of its own, so the frames are read from the start of
    // the motion and not from its first drawn one.
    const started = new Promise<readonly Frame[]>((resolve) => {
      parts.popover.addEventListener(
        'beforetoggle',
        () => {
          queueMicrotask(() => {
            resolve(readFrames(parts, () => readFrame(parts)));
          });
        },
        { once: true },
      );
    });
    await act(parts);
    const frames = await started;
    resume(parts);
    await settle(parts);

    return { parts, before, frames, after: readFrame(parts) };
  };

  describe.each(['size="large"', 'size="large" tonal'])(
    'with %s',
    (attributes) => {
      it.each(MOTIONS)(
        "should move the button between its two sizes with its corner at the FAB's, and fade the items, by %s",
        async (_, act, isOpening) => {
          const { before, frames, after } = await readMotion(
            attributes,
            act,
            isOpening,
          );
          const sizes = [before.size, after.size];

          expect({
            sizes,
            between: frames.some(({ size }) => size > 60 && size < 92),
            corner: frames.every(({ corner }) => corner <= TOLERANCE),
            faded: frames.some(({ items }) =>
              items.some((opacity) => opacity > 0 && opacity < 1),
            ),
          }).toEqual({
            sizes: isOpening ? [96, 56] : [56, 96],
            between: true,
            corner: true,
            faded: true,
          });
        },
      );

      it.each(MOTIONS)(
        'should have no step in the size, shape and color of the button by %s',
        async (_, act, isOpening) => {
          const { before, frames, after } = await readMotion(
            attributes,
            act,
            isOpening,
          );
          const { size, color } = largestSteps([before, ...frames, after]);

          // The springs' own largest steps, in a frame of 1/60 s: 0.14 of 40px,
          // and 0.35 of the 134 between the colors' channels.
          expect(size).toBeLessThan(6);
          expect(color).toBeLessThan(50);
        },
      );

      it.each(MOTIONS)(
        'should have an icon in every frame by %s',
        async (_, act, isOpening) => {
          const { frames } = await readMotion(attributes, act, isOpening);
          const sums = frames.map(({ icons: [own, close] }) => own! + close!);

          expect({
            least: Math.min(...sums) >= 0.9,
            most: Math.max(...sums) <= 1.1,
            both: frames.some(({ icons }) =>
              icons.every((opacity) => opacity > 0.1 && opacity < 0.9),
            ),
          }).toEqual({ least: true, most: true, both: true });
        },
      );

      it.each(MOTIONS)(
        'should move the items one after the other by %s',
        async (_, act, isOpening) => {
          const { frames } = await readMotion(attributes, act, isOpening);
          const leads = leadsOf(frames);

          expect(leads.length).toBeGreaterThan(0);
          expect(Math.min(...leads)).toBeGreaterThan(0);
        },
      );

      it.each(WAYS)(
        'should end with the closed FAB alone after %s',
        async (_, close) => {
          const parts = await render(
            `${PAGE_BUTTONS}${markup(`${attributes} style="${CORNER}"`)}`,
          );
          const closed = readFrame(parts);
          await open(parts);
          await close(parts);
          await settle(parts);
          const { size, radius, background } = readFrame(parts);

          expect([
            readState(parts),
            parts.layer.checkVisibility(),
            { size, radius, background },
          ]).toEqual([
            CLOSED,
            false,
            {
              size: closed.size,
              radius: closed.radius,
              background: closed.background,
            },
          ]);
        },
      );
    },
  );

  it.each(['ltr', 'rtl'] as const)(
    "should grow each item from the FAB's trailing edge in %s",
    async (dir) => {
      const parts = await render(
        `<div dir="${dir}">${markup('style="position: fixed; left: 500px; top: 500px"')}</div>`,
      );
      const edge = dir === 'rtl' ? 'left' : 'right';
      const { [edge]: trailing } = parts.menu.getBoundingClientRect();
      parts.fab.click();
      const frames = readFrames(parts, () =>
        parts.buttons.map((button) => {
          const { [edge]: end, width } = button.getBoundingClientRect();

          return { distance: Math.abs(end - trailing), width };
        }),
      );
      const widths = frames.map(([first]) => first!.width);

      expect(Math.max(...widths) - Math.min(...widths)).toBeGreaterThan(20);
      expect(
        Math.max(...frames.flat().map(({ distance }) => distance)),
      ).toBeLessThanOrEqual(TOLERANCE);
    },
  );

  it('should have no step in the shape of a regular button', async () => {
    const readings: number[] = [];

    for (const [, act, isOpening] of MOTIONS.slice(0, 2)) {
      // oxlint-disable-next-line no-await-in-loop -- one FAB menu at a time
      const { before, frames, after } = await readMotion('', act, isOpening);
      readings.push(largestSteps([before, ...frames, after]).radius);
    }

    // 0.14 of the 12px between the shapes.
    expect(Math.max(...readings)).toBeLessThan(2);
  });

  /** Where both sizes of the button have the pointer. */
  const pointOn = ({ menu }: FABMenuParts): readonly [number, number] => {
    const { right, top } = menu.getBoundingClientRect();

    return [right - 20, top + 20];
  };

  const levelOf = ({ fab }: FABMenuParts) =>
    Number(getComputedStyle(fab).getPropertyValue('--_level'));

  const levelMotionOf = ({ fab }: FABMenuParts) =>
    fab
      .getAnimations()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === '--_level',
      );

  it('should move the elevation from the pressed one when the release of a held press opens it (#1305)', async () => {
    onTestFinished(hoverAway);
    const parts = await render(LARGE);
    await commands.pointerMove(...pointOn(parts), 1);
    await settle(parts);
    await commands.pointerPress(...pointOn(parts));
    // Ends the motion that the press started.
    await settle(parts);
    const pressed = levelOf(parts);
    const released = new Promise<readonly number[]>((resolve) => {
      // It runs after the FAB menu's own listener. A read before that one would
      // start the motion itself.
      parts.menu.addEventListener('click', () => {
        const motion = levelMotionOf(parts);
        motion?.pause();
        resolve(
          motion
            ? [0, Number(motion.effect!.getComputedTiming().endTime)].map(
                (time) => {
                  motion.currentTime = time;
                  return levelOf(parts);
                },
              )
            : [],
        );
      });
    });
    await commands.pointerRelease();

    expect({
      pressed,
      motion: await released,
      open: isOpen(parts),
    }).toEqual({ pressed: 6, motion: [6, 8], open: true });
  });

  describe.each([
    ['opening', true],
    ['closing', false],
  ] as const)('while the elevation moves, on %s', (_, isOpening) => {
    /**
     * Each motion of the button waits at its start for the others. It is stopped
     * in the event that starts it, because the browser reports a motion's start
     * with a frame, and a late frame comes after the motion's end. The listeners
     * are on the host, so they run after the FAB menu's own `click` listener.
     */
    const holdStarts = (parts: FABMenuParts) => {
      for (const type of ['pointerdown', 'click', 'pointerleave']) {
        parts.menu.addEventListener(type, () => {
          stopAt(parts, 0);
        });
      }
    };

    const ORDERS: ReadonlyArray<
      readonly [
        order: string,
        rest: (parts: FABMenuParts) => Promise<void>,
        act: (parts: FABMenuParts) => Promise<void>,
      ]
    > = [
      [
        'the pointer arrives and the press follows',
        hoverAway,
        async (parts) => {
          await commands.pointerMove(...pointOn(parts), 1);
          await commands.pointerPress(...pointOn(parts));
          // The press ends the rise of the level that the arrival started, and
          // the release starts another one with the motion of the size.
          await expect.poll(() => levelOf(parts)).toBeLessThan(7);
          holdStarts(parts);
          await commands.pointerRelease();
        },
      ],
      [
        'the pointer leaves after the press',
        async (parts) => {
          await commands.pointerMove(...pointOn(parts), 1);
        },
        async (parts) => {
          holdStarts(parts);
          await commands.pointerPress(...pointOn(parts));
          await commands.pointerRelease();
          await hoverAway();
        },
      ],
    ];

    it.each(
      ORDERS.flatMap(([order, rest, act]) =>
        (['large', 'regular'] as const).map(
          (size) => [size, order, rest, act] as const,
        ),
      ),
    )(
      'should have no step in the size and shape of a %s button when %s',
      async (size, _order, rest, act) => {
        onTestFinished(hoverAway);
        const parts = await render(markup(`size="${size}" style="${CORNER}"`));

        if (!isOpening) {
          await open(parts);
        }

        await rest(parts);
        await nextFrame();
        await settle(parts);
        const before = readFrame(parts);
        await act(parts);
        await vi.waitFor(() => {
          expect([isOpen(parts), !!levelMotionOf(parts)]).toEqual([
            isOpening,
            true,
          ]);
        });
        const frames = readFrames(parts, () => ({
          ...readFrame(parts),
          level: levelOf(parts),
        }));
        const steps = largestSteps([before, ...frames]);

        expect({
          // The spring's own largest step is 0.14 of 40px, and of the 12px
          // between the shapes of a regular button.
          size: steps.size < 6,
          radius: steps.radius < 2,
          moves: frames.some((frame) =>
            size === 'large'
              ? frame.size > 60 && frame.size < 92
              : frame.radius > 18 && frame.radius < 26,
          ),
          // The level is 6 at rest and pressed, and 8 hovered.
          level: frames.some(({ level }) => level > 6.2 && level < 7.8),
        }).toEqual({ size: true, radius: true, moves: true, level: true });
      },
    );
  });

  it('should move the elevation when the pointer leaves the open button', async () => {
    const parts = await render(LARGE);
    await open(parts);
    const moved = new Promise<string>((resolve) => {
      parts.fab.addEventListener('transitionrun', ({ propertyName }) => {
        if (propertyName === '--_level') {
          resolve(propertyName);
        }
      });
    });
    await hoverAway();

    expect(
      await Promise.race([
        moved,
        new Promise((resolve) => {
          setTimeout(resolve, 1000, 'nothing');
        }),
      ]),
    ).toBe('--_level');
  });

  it('should end by itself', async () => {
    const parts = await render(LARGE);
    await open(parts);
    await clickCentre(parts.fab);
    const { layer, open: started, state } = readState(parts);
    await waitForState(parts, CLOSED);

    expect([layer, started, state]).toEqual([true, false, false]);
  });

  it('should end when it closes before a frame has drawn it', async () => {
    const parts = await render(LARGE);
    parts.fab.click();
    parts.fab.click();
    await waitForState(parts, CLOSED);
  });

  /**
   * The state layer of the button in each frame of an opening and of a closing
   * by `act`, with a pointer that rests on the button.
   */
  const readLayer = async (act: (parts: FABMenuParts) => Promise<void>) => {
    const parts = await render(LARGE);
    onTestFinished(hoverAway);
    // Where both sizes of the button have it.
    await hover(parts.fab);
    const { right, top } = parts.fab.getBoundingClientRect();
    await commands.pointerMove(right - 20, top + 20, 1);
    await settle(parts);
    const layer = parts.fab.querySelector('.ripple')!;
    const read = () => ({
      opacity: Number(getComputedStyle(layer, '::before').opacity),
      isFocusVisible: parts.fab.matches(':focus-visible'),
    });
    const before = read();
    const frames: Array<ReturnType<typeof read>> = [];
    const drawing = new AbortController();
    const drawn = (async () => {
      while (!drawing.signal.aborted) {
        // oxlint-disable-next-line no-await-in-loop -- the frames are in sequence
        await nextFrame();
        frames.push(read());
      }
    })();

    // Opens, then closes, each to the end of its motion.
    for (const isOpened of [true, false]) {
      // oxlint-disable-next-line no-await-in-loop -- one follows the other
      await act(parts);
      // oxlint-disable-next-line no-await-in-loop -- one follows the other
      await waitForState(parts, isOpened ? OPEN : CLOSED);
    }

    drawing.abort();
    await drawn;

    return { before, frames, after: read() };
  };

  it('should keep the state layer of a pointer that rests on the button in every frame by a press', async () => {
    const { before, frames } = await readLayer(async ({ fab }) => {
      const { right, top } = fab.getBoundingClientRect();
      await commands.pointerPress(right - 20, top + 20);
      await commands.pointerRelease();
    });

    expect([
      before.opacity > 0,
      [...new Set(frames.map(({ opacity }) => opacity))],
    ]).toEqual([true, [before.opacity]]);
  });

  it('should keep the state layer of a pointer that rests on the button in every frame by the keyboard', async () => {
    const { before, frames, after } = await readLayer(async ({ menu }) => {
      await userEvent.keyboard(
        menu.matches(':state(open)') ? '{Escape}' : `${TAB}{Enter}`,
      );
    });
    const hovered = before.opacity;
    // The spec file has the two opacities.
    const focused = after.opacity;
    // The layer goes to the focused state once, and stays there.
    const focusedAt = frames.findIndex(({ opacity }) => opacity === focused);

    expect({
      states: [before.isFocusVisible, after.isFocusVisible],
      isStronger: hovered > 0 && focused > hovered,
      unfocused: frames.filter(
        ({ opacity, isFocusVisible }) => !isFocusVisible && opacity !== hovered,
      ),
      outside: frames
        .slice(0, focusedAt)
        .filter(({ opacity }) => opacity < hovered || opacity > focused),
      later: frames
        .slice(focusedAt)
        .filter(({ opacity }) => opacity !== focused),
    }).toEqual({
      states: [false, true],
      isStronger: true,
      unfocused: [],
      outside: [],
      later: [],
    });
  });
});

describe('mx-fab-menu during closing', () => {
  const renderClosing = async () => {
    const parts = await render(LARGE);
    await open(parts);
    parts.fab.click();
    stopAt(parts, 150);
    return parts;
  };

  it('should have focus on its FAB, which is collapsed', async () => {
    const parts = await renderClosing();
    await nextFrame();

    expect([hasFocus(parts.fab), isExpanded(parts)]).toEqual([true, 'false']);
  });

  it('should have items that take no press and no focus', async () => {
    const parts = await renderClosing();
    parts.items[0]!.focus();

    expect([
      parts.items.includes(
        document.elementFromPoint(
          ...centreOf(parts.buttons[0]!),
        ) as HTMLElement,
      ),
      hasFocus(parts.fab),
    ]).toEqual([false, true]);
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

    expect([readState(parts), hasFocus(parts.fab)]).toEqual([OPEN, true]);
  });

  it.each([
    ['open again', 'closing', 96],
    ['close', 'opening', 56],
  ] as const)(
    'should %s from the size that the button has during its %s',
    async (_, first, end) => {
      const parts = await render(LARGE);

      if (first === 'closing') {
        await open(parts);
      }

      const start = widthOf(parts.fab);
      parts.fab.click();

      // In the motion's own time, because Firefox and WebKit don't start a
      // transition from the value of one that a script has stopped or moved.
      while (Math.abs(widthOf(parts.fab) - start) < 15) {
        // oxlint-disable-next-line no-await-in-loop -- the frames are in sequence
        await nextFrame();
      }

      const motion = parts.fab
        .getAnimations()
        .find(
          (animation) =>
            (animation as CSSTransition).transitionProperty ===
            '--_fab-menu-button-open',
        )!;
      // The motion goes on without the button, which leaves it at the click.
      const curve = new Animation(
        new KeyframeEffect(null, null, motion.effect!.getTiming()),
      );
      const widthAt = (time: number) => {
        curve.currentTime = time;

        return (
          start +
          (end - start) * (curve.effect!.getComputedTiming().progress ?? 1)
        );
      };
      const drawnAt = Number(motion.currentTime);
      const frame = Number(document.timeline.currentTime);
      parts.fab.click();
      const width = widthOf(parts.fab);
      // Chromium starts the new motion from the drawn frame, WebKit from there or
      // from a later point, and Firefox from where the first motion is at the
      // time of the click.
      const widths = [
        widthAt(drawnAt),
        widthAt(drawnAt + performance.now() - frame),
      ];

      expect(width).toBeGreaterThan(Math.min(...widths) - 1);
      expect(width).toBeLessThan(Math.max(...widths) + 1);
    },
  );
});

describe('mx-fab-menu removal', () => {
  it.each(['open', 'closing'])(
    'should be closed when it is connected again after a removal while it is %s, and open by a press',
    async (when) => {
      const parts = await render(`<div>${LARGE}</div>`);
      const parent = parts.menu.parentElement!;
      await open(parts);

      if (when === 'closing') {
        parts.fab.click();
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

  it('should be off before the first opening and on while it is open', async () => {
    const parts = await render();
    const before = hasState(parts);
    await open(parts);

    expect([before, hasState(parts)]).toEqual([false, true]);
  });

  it('should be off when Escape in an item returns focus to the FAB', async () => {
    const parts = await render();
    await open(parts);
    await userEvent.keyboard(TAB);
    const readings: boolean[] = [];
    parts.menu.shadowRoot!.addEventListener('focusin', () => {
      readings.push(hasState(parts));
    });
    await userEvent.keyboard('{Escape}');
    await frameAndTask();

    expect([hasFocus(parts.fab), readings]).toEqual([true, [false]]);
  });

  it.each(WAYS)(
    'should be off in every frame of the closing by %s',
    async (_, close) => {
      const parts = await render(`${PAGE_BUTTONS}${LARGE}`);
      await open(parts);
      const started = new Promise<readonly boolean[]>((resolve) => {
        parts.popover.addEventListener('beforetoggle', () => {
          queueMicrotask(() => {
            resolve(readFrames(parts, () => hasState(parts)));
          });
        });
      });
      await close(parts);

      expect(new Set(await started)).toEqual(new Set([false]));
    },
  );

  it('should be on again after a press on the FAB during closing', async () => {
    const parts = await render();
    await open(parts);
    parts.fab.click();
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
