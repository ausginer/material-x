/**
 * `repo:RD-280`: `mx-menu` closes at an item's `click` before the page's
 * listeners run, `keepopen` keeps it open, and the menu gives the focus back.
 */
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/button/split-button.ts';
import '../../src/menu/menu.ts';
import type MenuItem from '../../src/menu/menu-item.ts';
import type Menu from '../../src/menu/menu.ts';
import { clickCentre, nextFrame, settleAnimations } from '../browser.ts';
import { deepActiveElement } from '../tooltip/tooltip.fixtures.ts';
import { createWrapper } from '../wrapper.fixtures.ts';
import {
  addMenuListeners,
  ANCHOR_RULE,
  AWAY,
  frameAndTask,
  isOpen,
  pressEnter,
} from './menu-opener.ts';

const ITEMS =
  '<mx-menu-item>One</mx-menu-item><mx-menu-item>Two</mx-menu-item>';
const BUTTON = '<button id="opener" popovertarget="menu">Menu</button>';

type Fixture = Readonly<{
  opener: HTMLElement;
  menu: Menu;
  items: readonly MenuItem[];
}>;

/** A button and its menu in the document, with `content` in the menu. */
function createOwn(content = ITEMS): Fixture {
  const container = document.createElement('div');
  container.style.cssText = AWAY;
  container.innerHTML = `${BUTTON}<mx-menu id="menu" aria-label="Menu">${content}</mx-menu>`;
  document.body.append(container);

  return {
    opener: container.querySelector<HTMLElement>('#opener')!,
    menu: container.querySelector('mx-menu')!,
    items: [...container.querySelectorAll('mx-menu-item')],
  };
}

/**
 * A page's element with `button` and the menu in its shadow tree. The menu's
 * content is `content`, and `light` is the element's own.
 */
function createWrapped(content: string, light = '', button = BUTTON): Fixture {
  const { wrapper, find, findAll } = createWrapper(
    `${button}<mx-menu id="menu" aria-label="Menu">${content}</mx-menu>`,
    light,
  );
  wrapper.style.cssText = AWAY;

  return {
    opener: find('#opener'),
    menu: find('mx-menu'),
    items: findAll('mx-menu-item') as MenuItem[],
  };
}

/** The menu's items are the page's, and its element passes them on. */
const createPassedOn = (): Fixture => createWrapped('<slot></slot>', ITEMS);

/** Opens the menu by `act`, with focus on its first item, and ends its motion. */
async function openBy(
  { menu, items }: Fixture,
  act: () => Promise<void> | void,
): Promise<void> {
  await act();
  await expect.poll(deepActiveElement).toBe(items[0]);
  await settleAnimations(menu);
  await nextFrame();
}

/** Opens the menu by Enter on its button. */
async function open(fixture: Fixture): Promise<void> {
  await openBy(fixture, async () => await pressEnter(fixture.opener));
}

function hasFocus(element: Element): boolean {
  return deepActiveElement() === element;
}

/** Adds a `click` listener to the document that runs before the menu's. */
function captureOnDocument(listener: (event: Event) => void): void {
  const controller = new AbortController();
  onTestFinished(() => controller.abort());
  document.addEventListener('click', listener, {
    capture: true,
    signal: controller.signal,
  });
}

function addButton(): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = 'Other';
  document.body.append(button);

  return button;
}

function addDialog(): HTMLDialogElement {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = '<button>In the dialog</button>';
  document.body.append(dialog);

  return dialog;
}

const ACTIVATIONS: ReadonlyArray<
  readonly [how: string, activate: (item: HTMLElement) => Promise<void>]
> = [
  [
    'Enter',
    async (item) => {
      item.focus();
      await userEvent.keyboard('{Enter}');
    },
  ],
  ['a press', async (item) => await clickCentre(item)],
];

const PLACES: ReadonlyArray<readonly [place: string, create: () => Fixture]> = [
  ['the page writes in the menu', createOwn],
  ["a page's element passes on", createPassedOn],
];

describe("mx-menu at an item's click", () => {
  it.each(ACTIVATIONS)(
    'should be closed with focus on its button when the listener of an item activated by %s runs (#1170)',
    async (_, activate) => {
      const fixture = createOwn();
      const { opener, menu, items } = fixture;
      const readings: unknown[] = [];
      items[1]!.addEventListener('click', () => {
        readings.push([isOpen(menu), hasFocus(opener)]);
      });
      await open(fixture);
      await activate(items[1]!);

      expect(readings).toEqual([[false, true]]);
    },
  );

  it.each(
    PLACES.flatMap(([place, create]) =>
      ACTIVATIONS.map(
        ([how, activate]) => [place, how, create, activate] as const,
      ),
    ),
  )(
    'should have focus on its button after a dialog that the listener of an item that %s opened by %s (#1170, #1225)',
    async (_place, _how, create, activate) => {
      const fixture = create();
      const { opener, items } = fixture;
      const dialog = addDialog();
      const readings: unknown[] = [];
      items[1]!.addEventListener('click', () => {
        readings.push(hasFocus(opener));
        dialog.showModal();
      });
      await open(fixture);
      await activate(items[1]!);
      await frameAndTask();
      readings.push(dialog.contains(document.activeElement));
      dialog.close();
      await frameAndTask();
      readings.push(hasFocus(opener));

      expect(readings).toEqual([true, true, true]);
    },
  );

  it.each(ACTIVATIONS)(
    'should close at the click of an item that a listener on it removes, by %s, with focus on its button (#1242)',
    async (_, activate) => {
      const fixture = createOwn();
      const { opener, menu, items } = fixture;
      items[1]!.addEventListener('click', () => items[1]!.remove());
      await open(fixture);
      await activate(items[1]!);
      await frameAndTask();

      expect([isOpen(menu), hasFocus(opener)]).toEqual([false, true]);
    },
  );

  it.each(ACTIVATIONS)(
    "should close at the click of an item that a page's element passes on and a listener removes, by %s (#1242)",
    async (_, activate) => {
      const fixture = createPassedOn();
      const { menu, items } = fixture;
      items[1]!.addEventListener('click', () => items[1]!.remove());
      await open(fixture);
      await activate(items[1]!);
      await frameAndTask();

      expect(isOpen(menu)).toBe(false);
    },
  );

  it('should close at the click of an item that a microtask of its listener replaces (#1242)', async () => {
    const fixture = createOwn();
    const { menu, items } = fixture;
    items[1]!.addEventListener('click', () => {
      queueMicrotask(() => {
        items[1]!.replaceWith(items[1]!.cloneNode(true));
      });
    });
    await open(fixture);
    await clickCentre(items[1]!);
    await frameAndTask();

    expect(isOpen(menu)).toBe(false);
  });

  it('should close at the click of an item that a capturing listener on the document removes (#1242)', async () => {
    const fixture = createOwn();
    const { menu, items } = fixture;
    // Added once the menu is open, because the opening makes a `click` too.
    await open(fixture);
    captureOnDocument(() => items[1]!.remove());
    await clickCentre(items[1]!);
    await frameAndTask();

    expect(isOpen(menu)).toBe(false);
  });

  it('should stay open at a click in slotted content that is no item, also on an item inside it (#1242)', async () => {
    const fixture = createOwn(
      `${ITEMS}<div><span>Text</span><mx-menu-item id="inside">Inside</mx-menu-item></div>`,
    );
    const { menu } = fixture;
    await open(fixture);
    await clickCentre(menu.querySelector('span')!);
    const afterText = isOpen(menu);
    await clickCentre(menu.querySelector('#inside')!);
    await frameAndTask();

    expect([afterText, isOpen(menu)]).toEqual([true, true]);
  });

  it('should stay open at a press on a disabled item', async () => {
    const fixture = createOwn();
    const { menu, items } = fixture;
    items[1]!.toggleAttribute('disabled', true);
    await open(fixture);
    await clickCentre(items[1]!);
    await frameAndTask();

    expect(isOpen(menu)).toBe(true);
  });

  it('should throw nothing at the click of an item before the menu is connected', () => {
    const menu = document.createElement('mx-menu');
    const onError = vi.fn<(event: ErrorEvent) => void>((event) =>
      event.preventDefault(),
    );
    const controller = new AbortController();
    onTestFinished(() => controller.abort());
    window.addEventListener('error', onError, { signal: controller.signal });
    menu.innerHTML = ITEMS;
    menu.querySelector('mx-menu-item')!.click();

    expect(onError).not.toHaveBeenCalled();
  });
});

describe('mx-menu and an item with keepopen', () => {
  const createKeepOpen = (): Fixture => {
    const fixture = createOwn();
    fixture.items[1]!.toggleAttribute('keepopen', true);

    return fixture;
  };

  it.each(ACTIVATIONS)(
    'should stay open with focus on the item, which gets one click, by %s, and close by Escape (#1170)',
    async (_, activate) => {
      const fixture = createKeepOpen();
      const { opener, menu, items } = fixture;
      const onClick = vi.fn<() => void>();
      items[1]!.addEventListener('click', onClick);
      await open(fixture);
      await activate(items[1]!);
      await frameAndTask();
      const kept = [
        isOpen(menu),
        hasFocus(items[1]!),
        onClick.mock.calls.length,
      ];
      await userEvent.keyboard('{Escape}');

      expect({ kept, closed: [isOpen(menu), hasFocus(opener)] }).toEqual({
        kept: [true, true, 1],
        closed: [false, true],
      });
    },
  );

  it('should stay open when a capturing listener on the document sets keepopen at the click (#1170)', async () => {
    const fixture = createOwn();
    const { menu, items } = fixture;
    await open(fixture);
    captureOnDocument(() => {
      items[1]!.keepopen = true;
    });
    await clickCentre(items[1]!);
    await frameAndTask();

    expect(isOpen(menu)).toBe(true);
  });

  it('should close when the listener on the item sets keepopen', async () => {
    const fixture = createOwn();
    const { menu, items } = fixture;
    items[1]!.addEventListener('click', () => {
      items[1]!.keepopen = true;
    });
    await open(fixture);
    await clickCentre(items[1]!);

    expect(isOpen(menu)).toBe(false);
  });

  it('should stay open when the listener removes the item (#1242)', async () => {
    const fixture = createKeepOpen();
    const { menu, items } = fixture;
    items[1]!.addEventListener('click', () => items[1]!.remove());
    await open(fixture);
    await clickCentre(items[1]!);
    await frameAndTask();

    expect(isOpen(menu)).toBe(true);
  });

  it('should have focus on its button after a dialog that the listener opens after hidePopover()', async () => {
    const fixture = createKeepOpen();
    const { opener, menu, items } = fixture;
    const dialog = addDialog();
    items[1]!.addEventListener('click', () => {
      menu.hidePopover();
      dialog.showModal();
    });
    await open(fixture);
    await clickCentre(items[1]!);
    dialog.close();
    await frameAndTask();

    expect(hasFocus(opener)).toBe(true);
  });
});

describe('mx-menu at a key that the page cancels (#1170)', () => {
  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'should give an item with keepopen one click by %s, and stay open, when a keydown listener on the item clicks it',
    async (_, key) => {
      const fixture = createOwn();
      const { menu, items } = fixture;
      const item = items[0]!;
      const onClick = vi.fn<() => void>();
      item.toggleAttribute('keepopen', true);
      item.addEventListener('click', onClick);
      item.addEventListener('keydown', (event) => {
        event.preventDefault();
        item.click();
      });
      await open(fixture);
      await userEvent.keyboard(key);
      await frameAndTask();

      expect([onClick.mock.calls.length, isOpen(menu)]).toEqual([1, true]);
    },
  );

  it.each(['Enter', 'ArrowDown'])(
    'should give an item no click by %s, and stay open with focus on it, when a keydown listener on the item only cancels the key',
    async (key) => {
      const fixture = createOwn();
      const { menu, items } = fixture;
      const item = items[0]!;
      const onClick = vi.fn<() => void>();
      item.addEventListener('click', onClick);
      item.addEventListener('keydown', (event) => event.preventDefault());
      await open(fixture);
      await userEvent.keyboard(`{${key}}`);
      await frameAndTask();

      expect([onClick.mock.calls.length, isOpen(menu), hasFocus(item)]).toEqual(
        [0, true, true],
      );
    },
  );
});

describe('mx-menu return of focus (#1225)', () => {
  const CLOSES: ReadonlyArray<
    readonly [how: string, close: (fixture: Fixture) => Promise<void> | void]
  > = [
    [
      'Escape',
      async () => {
        await userEvent.keyboard('{Escape}');
      },
    ],
    [
      'Enter on an item',
      async () => {
        await userEvent.keyboard('{Enter}');
      },
    ],
    ['hidePopover()', ({ menu }) => menu.hidePopover()],
  ];

  const FORMS: ReadonlyArray<readonly [form: string, create: () => Fixture]> = [
    ["with items that a page's element passes on", createPassedOn],
    ['in a shadow tree with its button', () => createWrapped(ITEMS)],
  ];

  it.each(
    FORMS.flatMap(([form, create]) =>
      CLOSES.map(([how, close]) => [form, how, create, close] as const),
    ),
  )(
    'should focus its button when a menu %s closes by %s',
    async (_form, _how, create, close) => {
      const fixture = create();
      await open(fixture);
      await close(fixture);

      expect([isOpen(fixture.menu), hasFocus(fixture.opener)]).toEqual([
        false,
        true,
      ]);
    },
  );

  it('should focus the trailing button of an mx-split-button that opened it', async () => {
    const fixture = createWrapped(
      '<slot></slot>',
      ITEMS,
      `${ANCHOR_RULE}<mx-split-button id="opener" secondarylabel="More">Save</mx-split-button>`,
    );
    const { opener, menu } = fixture;
    addMenuListeners(opener, menu, 'secondaryaction');
    const trailing = opener
      .shadowRoot!.querySelector('[part=trailing]')!
      .shadowRoot!.querySelector<HTMLElement>('.host')!;
    await openBy(fixture, async () => await pressEnter(trailing));
    await userEvent.keyboard('{Escape}');

    expect([isOpen(menu), hasFocus(trailing)]).toEqual([false, true]);
  });

  it('should leave focus on an element outside it that a script focused', async () => {
    const fixture = createPassedOn();
    const button = addButton();
    await open(fixture);
    button.focus();
    fixture.menu.hidePopover();
    await frameAndTask();

    expect(hasFocus(button)).toBe(true);
  });

  it('should not focus the button of an earlier opening', async () => {
    const fixture = createPassedOn();
    const { opener, menu } = fixture;
    await open(fixture);
    await userEvent.keyboard('{Escape}');
    opener.blur();
    await openBy(fixture, () => menu.showPopover());
    await userEvent.keyboard('{Escape}');
    await settleAnimations(menu);
    await frameAndTask();

    expect([isOpen(menu), deepActiveElement()]).toEqual([false, document.body]);
  });

  it('should leave focus on no item when its button is disabled by then', async () => {
    const fixture = createPassedOn();
    const { opener, menu, items } = fixture;
    await open(fixture);
    opener.toggleAttribute('disabled', true);
    await userEvent.keyboard('{Escape}');
    await settleAnimations(menu);
    await frameAndTask();

    expect([isOpen(menu), items.some(hasFocus)]).toEqual([false, false]);
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'should give an item one click by %s, and stay closed, when a keydown listener of the page on the item clicks it',
    async (_, key) => {
      const fixture = createOwn();
      const { menu, items } = fixture;
      const item = items[1]!;
      const onClick = vi.fn<() => void>();
      item.addEventListener('click', onClick);
      item.addEventListener('keydown', () => item.click());
      await open(fixture);
      item.focus();
      await userEvent.keyboard(key);
      await frameAndTask();

      expect([onClick.mock.calls.length, isOpen(menu)]).toEqual([1, false]);
    },
  );

  // The item of the closed menu keeps the focus only for a moment, and a real
  // key can come after it, so the row dispatches both presses in one task.
  it('should give an item one click by two presses of Enter when its button is disabled by then', async () => {
    const fixture = createOwn();
    const { opener, items } = fixture;
    const item = items[1]!;
    const onClick = vi.fn<() => void>();
    item.addEventListener('click', onClick);
    await open(fixture);
    item.focus();
    opener.toggleAttribute('disabled', true);
    const pressEnterOnItem = () =>
      item.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        }),
      );
    pressEnterOnItem();
    const keepsFocus = hasFocus(item);
    pressEnterOnItem();

    expect([keepsFocus, onClick.mock.calls.length]).toEqual([true, 1]);
  });

  it('should scroll nothing', async () => {
    const button = addButton();
    const spacer = document.createElement('div');
    spacer.style.height = '3000px';
    document.body.append(spacer);
    const fixture = createPassedOn();
    const { menu } = fixture;
    button.focus();
    await openBy(fixture, () => menu.showPopover());
    window.scrollTo(0, 1500);
    onTestFinished(() => window.scrollTo(0, 0));
    await userEvent.keyboard('{Escape}');
    await nextFrame();

    expect([hasFocus(button), window.scrollY]).toEqual([true, 1500]);
  });
});

describe('mx-menu and a held key (#1260)', { tags: ['playwright'] }, () => {
  /**
   * Holds `key` for four `keydown` events, three of them repeats. The menu
   * opens or closes and moves the focus between two events, as it does at a
   * keyboard's rate.
   */
  const holdKey = async (key: string): Promise<void> => {
    for (let index = 0; index < 4; index++) {
      // oxlint-disable-next-line no-await-in-loop -- each event follows the last
      await commands.keyPress(key);
      // oxlint-disable-next-line no-await-in-loop -- as above
      await frameAndTask();
    }

    await commands.keyRelease(key);
    await frameAndTask();
  };

  /** Counts the `click`s that the menu's items get. */
  const countClicks = ({ menu }: Fixture) => {
    const onClick = vi.fn<() => void>();
    menu.addEventListener('click', onClick);

    return onClick;
  };

  it('should give an item one click by Enter held on it', async () => {
    const fixture = createOwn();
    const onClick = countClicks(fixture);
    await open(fixture);
    await holdKey('Enter');

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should give no item a click by Enter held on its button, and stay open', async () => {
    const fixture = createOwn();
    const { opener, menu, items } = fixture;
    const onClick = countClicks(fixture);
    opener.focus();
    await holdKey('Enter');

    expect([
      onClick.mock.calls.length,
      isOpen(menu),
      hasFocus(items[0]!),
    ]).toEqual([0, true, true]);
  });

  it('should give an item with keepopen one click for each hold of Enter and of Space', async () => {
    const fixture = createOwn();
    const { menu, items } = fixture;
    const onClick = countClicks(fixture);
    items[0]!.toggleAttribute('keepopen', true);
    await open(fixture);
    await holdKey('Enter');
    const afterEnter = onClick.mock.calls.length;
    await holdKey('Space');

    expect([afterEnter, onClick.mock.calls.length, isOpen(menu)]).toEqual([
      1,
      2,
      true,
    ]);
  });

  it('should type one space by Space held while a label is typed', async () => {
    const fixture = createOwn(
      ['Cut', 'New file', 'New window']
        .map((label) => `<mx-menu-item>${label}</mx-menu-item>`)
        .join(''),
    );
    const onClick = countClicks(fixture);
    await open(fixture);

    // A pause of half a second ends the typed text, and real keys can be that
    // slow on a busy machine, so the row dispatches the events itself.
    for (const [key, repeat] of [
      ['n', false],
      ['e', false],
      ['w', false],
      [' ', false],
      [' ', true],
      [' ', true],
      ['w', false],
    ] as const) {
      deepActiveElement()!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          repeat,
          bubbles: true,
          cancelable: true,
        }),
      );
    }

    expect([onClick.mock.calls.length, hasFocus(fixture.items[2]!)]).toEqual([
      0,
      true,
    ]);
  });

  // Fails without the cancellation of a repeat only in Firefox and WebKit.
  // Chromium scrolls no page for a key in the menu.
  it('should scroll nothing by Space held on an item with keepopen', async () => {
    const spacer = document.createElement('div');
    spacer.style.height = '3000px';
    document.body.append(spacer);
    const fixture = createOwn();
    fixture.items[0]!.toggleAttribute('keepopen', true);
    await open(fixture);
    onTestFinished(() => window.scrollTo(0, 0));
    await holdKey('Space');

    expect(window.scrollY).toBe(0);
  });
});
