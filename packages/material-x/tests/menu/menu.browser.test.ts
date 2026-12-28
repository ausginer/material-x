import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/menu/menu.ts';
import type MenuItem from '../../src/menu/menu-item.ts';
import type Menu from '../../src/menu/menu.ts';
import { nextFrame, settleAnimations } from '../browser.ts';
import { createWrapper } from '../wrapper.fixtures.ts';
import { AWAY, frameAndTask, openAfterPresses, press } from './menu-opener.ts';
import {
  countWhole,
  createLabels,
  cutLabels,
  inlineEdges,
  isInWindow,
  isWhole,
  setPageDirection,
  setWindow,
  WIDE_LABEL,
} from './menu-place.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';
const SHIFT_TAB = `{Shift>}${TAB}{/Shift}`;

const LABELS = ['Cut', 'Copy', 'Paste', 'Delete'] as const;

type MenuInit = Readonly<{
  labels?: readonly string[];
  disabled?: readonly string[];
  invoker?: 'popovertarget' | 'commandfor';
}>;

type Fixture = Readonly<{
  button: HTMLButtonElement;
  menu: Menu;
  items: readonly MenuItem[];
}>;

function createMenu({
  labels = LABELS,
  disabled = [],
  invoker = 'popovertarget',
}: MenuInit = {}): Fixture {
  const button = document.createElement('button');
  button.textContent = 'Edit';

  const menu = document.createElement('mx-menu');
  menu.id = 'menu';

  const items = labels.map((label) => {
    const item = document.createElement('mx-menu-item');
    item.textContent = label;
    item.toggleAttribute('disabled', disabled.includes(label));
    return item;
  });

  menu.append(...items);

  if (invoker === 'popovertarget') {
    button.setAttribute('popovertarget', 'menu');
  } else {
    button.setAttribute('commandfor', 'menu');
    button.setAttribute('command', 'toggle-popover');
  }

  document.body.append(button, menu);

  return { button, menu, items };
}

/**
 * Finishes the menu's entry, which scales the host. In WebKit, finishing the
 * entry's animations after a frame has drawn them starts the host's `scale` and
 * `opacity` transitions from the animated values at the next style change,
 * which `getAnimations()` makes, so the loop finishes those as well (#585).
 */
function finishEntry(menu: Menu): void {
  for (
    let animations = menu.getAnimations();
    animations.length > 0;
    animations = menu.getAnimations()
  ) {
    for (const animation of animations) {
      animation.finish();
    }
  }
}

function isOpen(menu: HTMLElement): boolean {
  return menu.matches(':popover-open');
}

/** Opens the menu by `act`, and waits for its `toggle`. */
async function openBy(act: () => Promise<void>, menu: Menu): Promise<void> {
  const toggled = new Promise((resolve) => {
    menu.addEventListener('toggle', resolve, { once: true });
  });

  await act();
  await toggled;
  finishEntry(menu);
  await nextFrame();
}

/**
 * Resolves after `ms`. Only for a row whose property is a duration, such as a
 * position that holds for a time.
 */
async function wait(ms: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Opens the menu by a press on its button. */
async function open(button: HTMLButtonElement, menu: Menu): Promise<void> {
  await openBy(async () => await userEvent.click(button), menu);
}

/**
 * Opens the menu by a key on its focused button. A press gives the button no
 * focus in Safari, and then the menu has no focus to return.
 */
async function openByKey(button: HTMLButtonElement, menu: Menu): Promise<void> {
  button.focus();
  await openBy(async () => await userEvent.keyboard('{Enter}'), menu);
}

/** Counts the `click` events that reach `item`. */
function countClicks(item: MenuItem): () => number {
  let count = 0;

  item.addEventListener('click', () => {
    count += 1;
  });

  return () => count;
}

describe('mx-menu opening', () => {
  it.each(['popovertarget', 'commandfor'] as const)(
    'should open from a %s button',
    async (invoker) => {
      const { button, menu } = createMenu({ invoker });

      await open(button, menu);

      expect(isOpen(menu)).toBe(true);
    },
  );

  it.each(['popovertarget', 'commandfor'] as const)(
    'should place the menu below its %s button, from its inline start',
    async (invoker) => {
      const { button, menu } = createMenu({ invoker });
      button.style.margin = '100px 200px';

      await open(button, menu);

      const buttonBox = button.getBoundingClientRect();
      const menuBox = menu.getBoundingClientRect();
      expect([menuBox.top, menuBox.left]).toEqual([
        buttonBox.bottom,
        buttonBox.left,
      ]);
    },
  );

  it('should write popover="auto" on a menu that has none', () => {
    const { menu } = createMenu();

    expect(menu.getAttribute('popover')).toBe('auto');
  });

  it("should keep the consumer's popover", () => {
    const menu = document.createElement('mx-menu');
    menu.setAttribute('popover', 'manual');
    document.body.append(menu);

    expect(menu.getAttribute('popover')).toBe('manual');
  });
});

describe('mx-menu focus and keys', () => {
  it('should focus the first item when it opens', async () => {
    const { button, menu, items } = createMenu();

    await open(button, menu);

    expect(document.activeElement).toBe(items[0]);
  });

  it('should give each item tabindex="-1"', () => {
    const { items } = createMenu();

    expect(items.map((item) => item.getAttribute('tabindex'))).toEqual(
      LABELS.map(() => '-1'),
    );
  });

  it('should focus the next item on ArrowDown', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);

    await userEvent.keyboard('{ArrowDown}');

    expect(document.activeElement).toBe(items[1]);
  });

  it('should wrap from the last item to the first on ArrowDown', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    items.at(-1)!.focus();

    await userEvent.keyboard('{ArrowDown}');

    expect(document.activeElement).toBe(items[0]);
  });

  it('should wrap from the first item to the last on ArrowUp', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);

    await userEvent.keyboard('{ArrowUp}');

    expect(document.activeElement).toBe(items.at(-1));
  });

  it('should focus the last item on End and the first on Home', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);

    await userEvent.keyboard('{End}');
    const afterEnd = document.activeElement;
    await userEvent.keyboard('{Home}');

    expect([afterEnd, document.activeElement]).toEqual([
      items.at(-1),
      items[0],
    ]);
  });

  it('should focus the next item whose label starts with a typed character', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);

    await userEvent.keyboard('d');

    expect(document.activeElement).toBe(items[3]);
  });

  it('should focus a disabled item', async () => {
    const { button, menu, items } = createMenu({ disabled: ['Copy'] });
    await open(button, menu);

    await userEvent.keyboard('{ArrowDown}');

    expect(document.activeElement).toBe(items[1]);
  });

  // RD-188 property 3 (#553): the menu reads no ancestor of the element that
  // takes focus.
  it('should stay open when focus moves from an item to a descendant of slotted content', async () => {
    const { button, menu, items } = createMenu();
    const wrapper = document.createElement('div');
    const nested = document.createElement('button');
    nested.textContent = 'Nested';
    wrapper.append(nested);
    menu.append(wrapper);
    await open(button, menu);

    nested.focus();
    await afterDispatch();

    expect([isOpen(menu), document.activeElement, items[0]]).toEqual([
      true,
      nested,
      items[0],
    ]);
  });

  // RD-188 property 3: focus that moves to no element, as when the window
  // loses focus, leaves the menu open.
  it('should stay open when focus moves from an item to no element', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    items[0]!.focus();

    items[0]!.blur();
    await afterDispatch();

    expect([isOpen(menu), document.activeElement]).toEqual([
      true,
      document.body,
    ]);
  });

  it('should take no focus itself', () => {
    const { menu } = createMenu();

    expect(menu.tabIndex).toBe(-1);
  });
});

/** Waits a task, for the menu's decision after a `click`'s dispatch. */
async function afterDispatch(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
}

describe('mx-menu activation and closing', () => {
  it.each(['{Enter}', ' '])(
    'should fire one click at the focused item on %s',
    async (key) => {
      const { button, menu, items } = createMenu();
      await open(button, menu);
      const clicks = countClicks(items[0]!);

      await userEvent.keyboard(key);

      expect(clicks()).toBe(1);
    },
  );

  it.each(['{Enter}', ' '])(
    'should close and return focus to the button on %s',
    async (key) => {
      const { button, menu } = createMenu();
      await openByKey(button, menu);

      await userEvent.keyboard(key);
      await afterDispatch();

      expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
    },
  );

  it('should fire one click at a pressed item', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    const clicks = countClicks(items[2]!);

    await userEvent.click(items[2]!);

    expect(clicks()).toBe(1);
  });

  it('should close on a press on an item', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);

    await userEvent.click(items[2]!);
    await afterDispatch();

    expect(isOpen(menu)).toBe(false);
  });

  it('should stay open when a listener cancels the click', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    document.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });

    await userEvent.click(items[2]!);
    await afterDispatch();

    expect(isOpen(menu)).toBe(true);
  });

  // A `click` stopped before it reaches the menu closes nothing (RD-147,
  // which inverts #429 fp-2).
  it('should stay open when a listener on the item stops the click', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    items[2]!.addEventListener('click', (event) => event.stopPropagation());

    await userEvent.click(items[2]!);
    await afterDispatch();

    expect(isOpen(menu)).toBe(true);
  });

  it('should stay open when a capturing listener on the document stops the click', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    const stop = (event: Event): void => event.stopPropagation();
    document.addEventListener('click', stop, { capture: true });
    onTestFinished(() => {
      document.removeEventListener('click', stop, { capture: true });
    });

    await userEvent.click(items[2]!);
    await afterDispatch();

    expect(isOpen(menu)).toBe(true);
  });

  it('should fire nothing at a pressed disabled item', async () => {
    const { button, menu, items } = createMenu({ disabled: ['Paste'] });
    await open(button, menu);
    const clicks = countClicks(items[2]!);

    await userEvent.click(items[2]!);
    await afterDispatch();

    expect([clicks(), isOpen(menu)]).toEqual([0, true]);
  });

  it('should fire nothing at a disabled item on Enter', async () => {
    const { button, menu, items } = createMenu({ disabled: ['Cut'] });
    await open(button, menu);
    const clicks = countClicks(items[0]!);

    await userEvent.keyboard('{Enter}');
    await afterDispatch();

    expect([clicks(), isOpen(menu)]).toEqual([0, true]);
  });

  it('should close and return focus to the button on Escape', async () => {
    const { button, menu } = createMenu();
    await openByKey(button, menu);

    await userEvent.keyboard('{Escape}');

    expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
  });

  it('should close on Tab', async () => {
    const { button, menu } = createMenu();
    const after = document.createElement('button');
    after.textContent = 'After';
    button.after(after);
    await open(button, menu);

    await userEvent.keyboard(TAB);

    expect(isOpen(menu)).toBe(false);
  });
});

describe('mx-menu focus after a dialog and at a click (#1170)', () => {
  /** A menu, a modal dialog and a field of the page. */
  const setUp = () => {
    const fixture = createMenu();
    const dialog = document.createElement('dialog');
    const field = document.createElement('input');
    dialog.innerHTML = '<button>OK</button>';
    document.body.append(dialog, field);

    return { ...fixture, dialog, field };
  };

  const byEnter = async () => {
    await userEvent.keyboard('{Enter}');
  };

  /** Waits for the dialog, and closes it by `Escape`. */
  const closeDialog = async (dialog: HTMLDialogElement) => {
    await expect.poll(() => dialog.open).toBe(true);
    // The menu's `toggle` fires.
    await frameAndTask();
    await frameAndTask();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog.open).toBe(false);
  };

  it.each([
    ['Enter', 'the listener', byEnter, (show: () => void) => show()],
    ['a press', 'the listener', press, (show: () => void) => show()],
    [
      'Enter',
      'a task',
      byEnter,
      (show: () => void) => {
        setTimeout(show);
      },
    ],
  ] as const)(
    'should return focus to the button after a dialog that %s opened in %s',
    async (_, _where, activate, run) => {
      const { button, menu, items, dialog } = setUp();
      items[0]!.addEventListener('click', () => {
        run(() => dialog.showModal());
      });
      await openByKey(button, menu);
      await activate(items[0]!);
      await closeDialog(dialog);

      expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
    },
  );

  it('should return focus to the button after a dialog that a task of a canceled click opened', async () => {
    const { button, menu, items, dialog } = setUp();
    items[0]!.addEventListener('click', (event) => {
      event.preventDefault();
      setTimeout(() => dialog.showModal());
    });
    await openByKey(button, menu);
    await byEnter();
    await closeDialog(dialog);

    expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
  });

  it('should return focus to the button after a dialog that opened with focus in a field of the menu', async () => {
    const { button, menu, dialog, field } = setUp();
    menu.append(field);
    await openByKey(button, menu);
    field.focus();
    dialog.showModal();
    await closeDialog(dialog);

    expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
  });

  it('should return focus to the button when the page focused an item right after showPopover()', async () => {
    const { button, menu, items, dialog } = setUp();
    items[0]!.addEventListener('click', () => dialog.showModal());
    button.focus();
    await openBy(async () => {
      menu.showPopover();
      items[1]!.focus();
      await Promise.resolve();
    }, menu);
    items[0]!.focus();
    await byEnter();
    await closeDialog(dialog);

    expect(document.activeElement).toBe(button);
  });

  it('should not focus the button of an earlier opening after a dialog, when nothing had focus at this one', async () => {
    const { button, menu, items, dialog } = setUp();
    items[0]!.addEventListener('click', () => dialog.showModal());
    await openByKey(button, menu);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen(menu)).toBe(false);
    button.blur();
    await openBy(async () => {
      menu.showPopover();
      await Promise.resolve();
    }, menu);
    await byEnter();
    await closeDialog(dialog);

    expect(document.activeElement).not.toBe(button);
  });

  it.each([
    ['a modal dialog', '<dialog><button>OK</button></dialog>'],
    ["a page's popover", '<div popover><button>OK</button></div>'],
  ])(
    'should not be drawn or take a press, closed under %s that has the focus',
    async (_, markup) => {
      const { button, menu, items } = setUp();
      const layer = document.createElement('div');
      layer.innerHTML = markup;
      document.body.append(layer);
      const surface = layer.firstElementChild as HTMLElement;
      const target = vi.fn<EventListener>();
      menu.addEventListener('pointerdown', target);
      await openByKey(button, menu);

      if (surface instanceof HTMLDialogElement) {
        surface.showModal();
      } else {
        surface.showPopover();
        surface.querySelector('button')!.focus();
      }

      await expect.poll(() => getComputedStyle(menu).opacity).toBe('0');

      const { x, y, width, height } = items[0]!.getBoundingClientRect();
      const pressItem = async () => {
        await commands.pointerPress(x + width / 2, y + height / 2);
        await commands.pointerRelease();
      };
      await pressItem();

      if (surface instanceof HTMLDialogElement) {
        surface.close();
      }

      // The box is there until the `display` transition ends.
      await pressItem();

      // The box is what lets the item take the focus back.
      expect([isOpen(menu), width > 0, target.mock.calls.length]).toEqual([
        false,
        true,
        0,
      ]);
    },
  );

  it.each(['preventDefault', 'stopPropagation'] as const)(
    'should leave focus on the item, with the menu open, at a click on which a listener called %s()',
    async (method) => {
      const { button, menu, items } = setUp();
      const during: Array<Element | null> = [];
      const buttonFocus = vi.fn<EventListener>();
      items[0]!.addEventListener('click', (event) => {
        during.push(document.activeElement);
        event[method]();
      });
      await openByKey(button, menu);
      button.addEventListener('focus', buttonFocus);
      await byEnter();
      await frameAndTask();
      await frameAndTask();

      expect([
        isOpen(menu),
        during,
        document.activeElement,
        buttonFocus.mock.calls.length,
      ]).toEqual([true, [items[0]], items[0], 0]);
    },
  );

  it.each([
    ['a field of the page', ({ field }: ReturnType<typeof setUp>) => field],
    ['the button', ({ button }: ReturnType<typeof setUp>) => button],
  ] as const)(
    'should leave focus on %s that the listener of a canceled click focused',
    async (_, getTarget) => {
      const fixture = setUp();
      const { button, menu, items } = fixture;
      items[0]!.addEventListener('click', (event) => {
        event.preventDefault();
        getTarget(fixture).focus();
      });
      await openByKey(button, menu);
      await byEnter();
      await frameAndTask();
      await frameAndTask();

      expect([isOpen(menu), document.activeElement]).toEqual([
        true,
        getTarget(fixture),
      ]);
    },
  );

  it('should not click the button at a second Enter after a canceled click that removed its item', async () => {
    const { button, menu, items } = setUp();
    const buttonClick = vi.fn<EventListener>();
    items[0]!.addEventListener('click', (event) => {
      event.preventDefault();
      items[0]!.remove();
    });
    await openByKey(button, menu);
    button.addEventListener('click', buttonClick);
    await byEnter();
    await byEnter();

    expect([items[0]!.isConnected, buttonClick.mock.calls.length]).toEqual([
      false,
      0,
    ]);
  });

  it.each([
    [
      'a click() by a script',
      async (item: MenuItem) => {
        item.click();
        await Promise.resolve();
      },
    ],
    [
      'a press with a canceled mousedown',
      async (item: MenuItem) => {
        item.addEventListener('mousedown', (event) => event.preventDefault());
        await press(item);
      },
    ],
  ] as const)(
    'should leave focus on a field inside the menu at a canceled click from %s',
    async (_, activate) => {
      const { button, menu, items, field } = setUp();
      const click = vi.fn<EventListener>((event) => event.preventDefault());
      const blur = vi.fn<EventListener>();
      menu.append(field);
      items[0]!.addEventListener('click', click);
      await openByKey(button, menu);
      field.focus();
      field.addEventListener('blur', blur);
      await activate(items[0]!);
      await frameAndTask();
      await frameAndTask();

      expect([
        isOpen(menu),
        click.mock.calls.length,
        document.activeElement,
        blur.mock.calls.length,
      ]).toEqual([true, 1, field, 0]);
    },
  );

  /**
   * Whether `item` has the focus, and whether its `focus()` moves it: a menu
   * that waits for a dialog passes the focus on.
   */
  const readFocusable = async (menu: Menu, item: HTMLElement) => {
    // The `display` transition can start at the `toggle`.
    await frameAndTask();
    await frameAndTask();
    await settleAnimations(menu);
    await frameAndTask();
    await frameAndTask();
    const before = document.activeElement;
    item.focus();

    return [before === item, document.activeElement !== before];
  };

  it('should have no focusable item after Escape when its button is disabled by then', async () => {
    const { button, menu, items } = setUp();
    await openByKey(button, menu);
    button.disabled = true;
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen(menu)).toBe(false);

    expect(await readFocusable(menu, items[0]!)).toEqual([false, false]);
  });

  it('should have no focusable item after hidePopover() and a focus() of a field', async () => {
    const { button, menu, items, field } = setUp();
    await openByKey(button, menu);
    menu.hidePopover();
    field.focus();

    expect(await readFocusable(menu, items[0]!)).toEqual([false, false]);
  });

  it('should have no focusable item once removed while open and inserted again', async () => {
    const { button, menu, items } = setUp();
    await openByKey(button, menu);
    menu.remove();
    document.body.append(menu);

    expect(await readFocusable(menu, items[0]!)).toEqual([false, false]);
  });

  describe("whose items a page's own element passes on", () => {
    const setUpPassedOn = async () => {
      const button = document.createElement('button');
      const dialog = document.createElement('dialog');
      document.body.append(button, dialog);
      const { find } = createWrapper(
        '<mx-menu><slot></slot></mx-menu>',
        '<mx-menu-item>Cut</mx-menu-item><mx-menu-item>Copy</mx-menu-item>',
      );
      const menu = find('mx-menu');
      const item = find('mx-menu-item');
      button.focus();
      await openBy(async () => {
        menu.showPopover();
        await Promise.resolve();
      }, menu);

      return { button, dialog, menu, item };
    };

    it('should return focus to the button after a dialog that an item opened', async () => {
      const { button, dialog, menu, item } = await setUpPassedOn();
      item.addEventListener('click', () => dialog.showModal());
      await byEnter();
      await closeDialog(dialog);

      expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
    });

    it('should have no focusable item after Escape', async () => {
      const { menu, item } = await setUpPassedOn();
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => isOpen(menu)).toBe(false);

      expect(await readFocusable(menu, item)).toEqual([false, false]);
    });
  });
});

describe('mx-menu and a second press on its button (#786)', () => {
  it.each(['popovertarget', 'commandfor'] as const)(
    'should close on a second press on its %s button, and open on a third',
    async (invoker) => {
      const { button, menu } = createMenu({ invoker });
      button.style.cssText = AWAY;

      expect(await openAfterPresses(button, menu, 3)).toEqual([
        true,
        false,
        true,
      ]);
    },
  );

  // A press gives a button no focus in Safari.
  it
    .skipIf(server.browser === 'safari')
    .each(['popovertarget', 'commandfor'] as const)(
    'should leave focus on its %s button after a second press',
    async (invoker) => {
      const { button, menu } = createMenu({ invoker });
      button.style.cssText = AWAY;

      await openAfterPresses(button, menu, 2);

      expect(document.activeElement).toBe(button);
    },
  );
});

// RD-188: of the moves of focus, only Tab out of the menu closes it (#786).
describe('mx-menu and focus that leaves an item', () => {
  type FocusFixture = Fixture &
    Readonly<{
      /** A button outside the menu, next in the tab order after its button. */
      after: HTMLButtonElement;
      /** A button in slotted content that isn't an item. */
      nested: HTMLButtonElement;
    }>;

  /** Opens a menu by a press. Focus is then on its first item. */
  async function openWithNested(): Promise<FocusFixture> {
    const fixture = createMenu();
    const { button, menu } = fixture;
    const opener = document.createElement('div');
    opener.style.cssText = AWAY;
    const after = document.createElement('button');
    after.textContent = 'After';
    button.before(opener);
    opener.append(button, after);

    const wrapper = document.createElement('div');
    const nested = document.createElement('button');
    nested.textContent = 'Nested';
    wrapper.append(nested);
    menu.append(wrapper);
    await open(button, menu);

    return { ...fixture, after, nested };
  }

  /**
   * Answers Tab on `target` as a page does, by `answer`. The keydown of a
   * modifier pressed with Tab, such as Option in Safari, gets no answer.
   */
  function onTab(
    target: HTMLElement,
    answer: (event: KeyboardEvent) => void,
  ): void {
    target.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        answer(event);
      }
    });
  }

  it('should close on Shift+Tab to its button, which keeps focus', async () => {
    const { button, menu } = await openWithNested();

    await userEvent.keyboard(SHIFT_TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([false, button]);
  });

  it('should close on Tab from slotted content to an element outside it', async () => {
    const { after, menu, nested } = await openWithNested();
    nested.focus();

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([false, after]);
  });

  it('should stay open on Tab from an item to slotted content', async () => {
    const { menu, nested } = await openWithNested();

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([true, nested]);
  });

  it('should stay open when a script moves focus to an element outside it', async () => {
    const { after, menu } = await openWithNested();

    after.focus();
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([true, after]);
  });

  it('should stay open when the page cancels Tab and moves focus out of it', async () => {
    const { after, menu } = await openWithNested();
    onTab(menu, (event) => {
      event.preventDefault();
      after.focus();
    });

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([true, after]);
  });

  it.each([
    ['that the page cancels', TAB, true],
    [
      'with Ctrl and Alt, which moves no focus',
      '{Control>}{Alt>}{Tab}{/Alt}{/Control}',
      false,
    ],
  ] as const)(
    'should close on a press on its button after a Tab %s',
    async (_, keys, cancelled) => {
      const { button, items, menu } = await openWithNested();
      onTab(menu, (event) => {
        if (cancelled) {
          event.preventDefault();
        }
      });

      await userEvent.keyboard(keys);
      await frameAndTask();
      const afterTab = [isOpen(menu), document.activeElement];
      await press(button);

      expect([afterTab, isOpen(menu)]).toEqual([[true, items[0]], false]);
    },
  );

  it('should close on Tab from an item into a frame, which keeps focus', async () => {
    const { button, menu } = createMenu();
    button.style.cssText = AWAY;
    const frame = document.createElement('iframe');
    frame.srcdoc = '<button>In</button>';
    const loaded = new Promise((resolve) => {
      frame.addEventListener('load', resolve, { once: true });
    });
    button.after(frame);
    await loaded;
    await open(button, menu);

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([false, frame]);
  });

  // Firefox moves focus with Meta+Tab and WebKit with Alt+Tab, and Chromium
  // with neither (#871).
  it.for([
    ['Alt', '{Alt>}{Tab}{/Alt}'],
    ['Shift+Alt', '{Shift>}{Alt>}{Tab}{/Alt}{/Shift}'],
    ['Meta', '{Meta>}{Tab}{/Meta}'],
  ] as const)(
    'should close on %s+Tab from an item when focus leaves it, and stay open when focus stays (#871)',
    async ([key, keys], { skip }) => {
      // WebdriverIO, which drives Safari, has no key named `Meta`.
      skip(
        server.browser === 'safari' && key === 'Meta',
        'the driver has no key named Meta',
      );
      const { button, menu } = createMenu();
      const opener = document.createElement('div');
      opener.style.cssText = AWAY;
      const after = document.createElement('button');
      after.textContent = 'After';
      button.before(opener);
      opener.append(button, after);
      await open(button, menu);

      await userEvent.keyboard(keys);
      await frameAndTask();
      const focusInMenu = menu.matches(':focus-within');

      expect({ open: isOpen(menu), focusInMenu }).toEqual({
        open: focusInMenu,
        focusInMenu,
      });
    },
  );

  it('should close on Tab from an item when nothing follows its button', async () => {
    const { button, menu } = createMenu();
    button.style.cssText = AWAY;
    await open(button, menu);

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect(isOpen(menu)).toBe(false);
  });

  it('should open on a press on its button after Tab moved focus out, and close on the next', async () => {
    const { after, button, menu, nested } = await openWithNested();
    nested.focus();

    await userEvent.keyboard(TAB);
    await frameAndTask();
    const afterTab = [isOpen(menu), document.activeElement];

    expect([afterTab, await openAfterPresses(button, menu, 2)]).toEqual([
      [false, after],
      [true, false],
    ]);
  });

  it('should close on Tab after a listener moves focus to the last button of its slotted content', async () => {
    const { after, menu, nested } = await openWithNested();
    onTab(menu, () => {
      nested.focus();
    });

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([false, after]);
  });

  it('should open on a press on its button after a listener moved focus out at Tab, and close on the next', async () => {
    const { after, button, menu } = await openWithNested();
    const last = document.createElement('button');
    last.textContent = 'Last';
    after.after(last);
    onTab(menu, () => {
      after.focus();
    });

    await userEvent.keyboard(TAB);
    await frameAndTask();
    const afterTab = [isOpen(menu), document.activeElement];

    expect([afterTab, await openAfterPresses(button, menu, 2)]).toEqual([
      [false, last],
      [true, false],
    ]);
  });

  it('should open on a press on its button after a listener on the item moved focus out at Tab, and close on the next', async () => {
    const { after, button, items, menu } = await openWithNested();
    const last = document.createElement('button');
    last.textContent = 'Last';
    after.after(last);
    onTab(items[0]!, () => {
      after.focus();
    });

    await userEvent.keyboard(TAB);
    await frameAndTask();
    const afterTab = [isOpen(menu), document.activeElement];

    expect([afterTab, await openAfterPresses(button, menu, 2)]).toEqual([
      [false, last],
      [true, false],
    ]);
  });

  it('should close on Tab to slotted content whose focusin listener moves focus out of it', async () => {
    const { after, menu, nested } = await openWithNested();
    nested.addEventListener('focusin', () => {
      after.focus();
    });

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([false, after]);
  });

  it('should stay open when the page moves focus out of it and then cancels Tab', async () => {
    const { after, menu } = await openWithNested();
    onTab(menu, (event) => {
      after.focus();
      event.preventDefault();
    });

    await userEvent.keyboard(TAB);
    await frameAndTask();

    expect([isOpen(menu), document.activeElement]).toEqual([true, after]);
  });
});

/**
 * Records the type of each listener that is added to the window or the
 * document during the test.
 */
function recordGlobalListeners(): () => readonly string[] {
  const spies = [window, document].map((target) =>
    vi.spyOn(target, 'addEventListener'),
  );
  onTestFinished(() => {
    for (const spy of spies) {
      spy.mockRestore();
    }
  });

  return () =>
    spies.flatMap((spy, index) =>
      spy.mock.calls.map(
        ([type]) => `${index ? 'document' : 'window'}:${type}`,
      ),
    );
}

// The menu listens to nothing outside its host (RD-147 property 1, #553).
describe('mx-menu listeners outside its host', () => {
  it('should add none to the window or the document while it opens and an item is pressed', async () => {
    const added = recordGlobalListeners();
    const { button, menu, items } = createMenu();

    await open(button, menu);
    await userEvent.click(items[2]!);
    await afterDispatch();

    expect([isOpen(menu), added()]).toEqual([false, []]);
  });
});

describe('mx-menu color', () => {
  it('should match :state(vibrant) while color is vibrant', () => {
    const { menu } = createMenu();

    menu.setAttribute('color', 'vibrant');

    expect(menu.matches(':state(vibrant)')).toBe(true);
  });

  it('should stop matching :state(vibrant) when color is removed', () => {
    const { menu } = createMenu();
    menu.setAttribute('color', 'vibrant');

    menu.removeAttribute('color');

    expect(menu.matches(':state(vibrant)')).toBe(false);
  });
});

/**
 * A minimal composing element: it slots its light content into an `mx-menu`
 * of its shadow tree, writes `role="listbox"` on it, places it on an anchor of
 * its own, and makes its own slot the scroll container.
 */
class ComposingElement extends HTMLElement {
  readonly menu: Menu;
  readonly anchor: HTMLElement;
  readonly scroller: HTMLSlotElement;

  constructor() {
    super();

    const root = this.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      .anchor { display: block; anchor-name: --composing; margin: 300px 100px 0; block-size: 20px; inline-size: 100px; }
      mx-menu { position-anchor: --composing; position-area: block-start span-inline-end; max-block-size: 200px; }
      mx-menu > slot { display: block; min-block-size: 0; overflow-y: auto; }
    `);
    root.adoptedStyleSheets = [sheet];
    root.innerHTML =
      '<span class="anchor"></span><mx-menu role="listbox"><slot></slot></mx-menu>';

    this.anchor = root.querySelector('.anchor')!;
    this.menu = root.querySelector('mx-menu')!;
    this.scroller = root.querySelector('slot')!;
  }
}

customElements.define('test-composing', ComposingElement);

function createComposing(count = 20): ComposingElement {
  const composing = document.createElement(
    'test-composing',
  ) as ComposingElement;

  for (let index = 0; index < count; index++) {
    const option = document.createElement('div');
    option.textContent = `Option ${index}`;
    option.style.blockSize = '40px';
    composing.append(option);
  }

  const focusable = document.createElement('button');
  focusable.textContent = 'Foreign';
  composing.append(focusable);

  document.body.append(composing);

  return composing;
}

async function showMenu(menu: Menu): Promise<void> {
  const toggled = new Promise((resolve) => {
    menu.addEventListener('toggle', resolve, { once: true });
  });

  menu.showPopover();
  await toggled;
  finishEntry(menu);
  await nextFrame();
}

describe('mx-menu composed by another element', () => {
  it('should move no focus when it opens with no items', async () => {
    const { menu } = createComposing();
    const before = document.activeElement;

    await showMenu(menu);

    expect(document.activeElement).toBe(before);
  });

  it('should handle no key on foreign content', async () => {
    const composing = createComposing();
    await showMenu(composing.menu);
    const focusable = composing.querySelector('button')!;
    focusable.focus();
    let prevented = false;
    composing.addEventListener('keydown', (event) => {
      prevented = event.defaultPrevented;
    });

    await userEvent.keyboard('{ArrowDown}');

    expect([document.activeElement, prevented]).toEqual([focusable, false]);
  });

  // A focusable descendant of slotted content that isn't an item is in the
  // menu's flat tree, and the menu reads no ancestor to know it (RD-188
  // property 3, #553).
  it('should stay open when focus moves from an item to a descendant of foreign content', async () => {
    const composing = createComposing(2);
    const item = document.createElement('mx-menu-item');
    item.textContent = 'Item';
    const wrapper = document.createElement('div');
    const nested = document.createElement('button');
    nested.textContent = 'Nested';
    wrapper.append(nested);
    composing.prepend(item);
    composing.append(wrapper);
    await showMenu(composing.menu);
    item.focus();

    nested.focus();
    await afterDispatch();

    expect([isOpen(composing.menu), document.activeElement]).toEqual([
      true,
      nested,
    ]);
  });

  // Content slotted through the composing element's slot is in the menu's
  // flat tree, and not among its light children (#429 fp-3).
  it('should stay open when focus moves between foreign content', async () => {
    const composing = createComposing();
    const field = document.createElement('input');
    composing.append(field);
    await showMenu(composing.menu);
    composing.querySelector('button')!.focus();

    field.focus();
    await nextFrame();

    expect([isOpen(composing.menu), document.activeElement]).toEqual([
      true,
      field,
    ]);
  });

  it('should stay open on a press on foreign content', async () => {
    const composing = createComposing();
    await showMenu(composing.menu);

    await userEvent.click(composing.querySelector('div')!);
    await afterDispatch();

    expect(isOpen(composing.menu)).toBe(true);
  });

  it('should keep the role that the composing element writes', () => {
    const { menu } = createComposing();

    expect(menu.getAttribute('role')).toBe('listbox');
  });

  it("should take the composing tree's placement rules", async () => {
    const composing = createComposing(2);

    await showMenu(composing.menu);

    expect(composing.menu.getBoundingClientRect().bottom).toBe(
      composing.anchor.getBoundingClientRect().top,
    );
  });

  it("should let the composing element's slot scroll in place of its own", async () => {
    const composing = createComposing();
    await showMenu(composing.menu);
    const own = composing.menu.shadowRoot!.querySelector('slot')!;

    expect({
      composing:
        composing.scroller.scrollHeight > composing.scroller.clientHeight,
      own: own.scrollHeight > own.clientHeight,
    }).toEqual({ composing: true, own: false });
  });

  it('should pass the vibrant colour style to foreign content', async () => {
    const composing = createComposing(1);
    const content = composing.querySelector('div')!;
    await showMenu(composing.menu);
    const standard = getComputedStyle(content).color;

    composing.menu.setAttribute('color', 'vibrant');

    expect(getComputedStyle(content).color).not.toBe(standard);
  });
});

describe('mx-menu alone', () => {
  // A slot that isn't a scroll container has more content than its height
  // too, so the row scrolls it and reads where the items go (#429 fp-4).
  it('should scroll its own slot, with each item at its height', async () => {
    const { menu, items } = createMenu({
      labels: Array.from({ length: 20 }, (_, index) => `Item ${index}`),
    });
    menu.style.maxBlockSize = '200px';
    await showMenu(menu);
    const own = menu.shadowRoot!.querySelector('slot')!;
    const { top } = items[0]!.getBoundingClientRect();

    own.scrollTop = 100;

    expect({
      scrollTop: own.scrollTop,
      moved: top - items[0]!.getBoundingClientRect().top,
      height: items[0]!.getBoundingClientRect().height,
    }).toEqual({ scrollTop: 100, moved: 100, height: 44 });
  });

  // The menu's slotted children don't shrink, so a divider keeps its
  // thickness in a menu that scrolls (#429 fp-5).
  it('should keep a divider at its thickness while it scrolls', async () => {
    await import('../../src/divider/divider.ts');
    const { menu } = createMenu({
      labels: Array.from({ length: 6 }, (_, index) => `Item ${index}`),
    });
    const divider = document.createElement('mx-divider');
    divider.setAttribute('role', 'separator');
    menu.children[2]!.before(divider);
    await showMenu(menu);
    const thickness = divider.getBoundingClientRect().height;

    menu.style.maxBlockSize = '100px';
    await nextFrame();

    expect([thickness > 0, divider.getBoundingClientRect().height]).toEqual([
      true,
      thickness,
    ]);
  });
});

describe('mx-menu placement', () => {
  /** A menu and its button, which is 24px high at a fixed place of the window. */
  function createPlacedMenu(labels: readonly string[], place: string): Fixture {
    const fixture = createMenu({ labels });
    fixture.button.textContent = 'More';
    fixture.button.style.cssText = `position: fixed; block-size: 24px; ${place}`;

    return fixture;
  }

  function listOf(menu: Menu): HTMLElement {
    return menu.shadowRoot!.querySelector('slot')!;
  }

  describe.each(['ltr', 'rtl'] as const)('in a page that is %s', (dir) => {
    it.each([4, 60])(
      'should open at the inline end of a button %ipx from the window’s, with its labels whole (#768)',
      async (gap) => {
        setPageDirection(dir);
        const { button, menu, items } = createPlacedMenu(
          ['Mark as read', 'Archive', 'Delete'],
          // The button's own width is its system font's, and the room with it.
          `inset-block-start: 40px; inset-inline-end: ${gap}px; inline-size: 32px;`,
        );

        await open(button, menu);

        expect({
          end: inlineEdges(menu.getBoundingClientRect(), dir).end,
          cut: cutLabels(items),
        }).toEqual({ end: 1280 - gap, cut: [] });
      },
    );

    it('should open below a button near the window’s inline end, with room above it too (#768)', async () => {
      setPageDirection(dir);
      const { button, menu } = createPlacedMenu(
        LABELS,
        'inset-block-start: 350px; inset-inline-end: 4px; inline-size: 32px;',
      );

      await open(button, menu);
      const menuBox = menu.getBoundingClientRect();

      expect({
        top: menuBox.top,
        end: inlineEdges(menuBox, dir).end,
      }).toEqual({ top: button.getBoundingClientRect().bottom, end: 1276 });
    });

    it.each([
      [300, 'start'],
      [800, 'end'],
    ] as const)(
      'should open above a low button %ipx from the window’s inline start, at its inline %s and as wide as the room, with a label wider than both sides (#768)',
      async (offset, side) => {
        setPageDirection(dir);
        const { button, menu, items } = createPlacedMenu(
          createLabels(15, WIDE_LABEL),
          `inset-block-end: 40px; inset-inline-start: ${offset}px;`,
        );

        await open(button, menu);
        const buttonBox = button.getBoundingClientRect();
        const menuBox = menu.getBoundingClientRect();

        expect({
          bottom: menuBox.bottom,
          inline: inlineEdges(menuBox, dir),
          inWindow: isInWindow(menuBox),
          threeWhole: countWhole(items, menu) >= 3,
          cut: cutLabels(items),
        }).toEqual({
          bottom: buttonBox.top,
          inline:
            side === 'start'
              ? { start: offset, end: 1280 }
              : { start: 0, end: inlineEdges(buttonBox, dir).end },
          inWindow: true,
          threeWhole: true,
          cut: [0],
        });
      },
    );

    it('should open below its button, at its inline end and as wide as the room, in a window where no side has the width or the height (#768)', async () => {
      setPageDirection(dir);
      await setWindow(1280, 200);
      const { button, menu, items } = createPlacedMenu(
        createLabels(15, WIDE_LABEL),
        'inset-block-start: 80px; inset-inline-start: 800px;',
      );

      await open(button, menu);
      const buttonBox = button.getBoundingClientRect();
      const menuBox = menu.getBoundingClientRect();

      expect({
        top: menuBox.top,
        inline: inlineEdges(menuBox, dir),
        inWindow: isInWindow(menuBox),
        cut: cutLabels(items),
      }).toEqual({
        top: buttonBox.bottom,
        inline: { start: 0, end: inlineEdges(buttonBox, dir).end },
        inWindow: true,
        cut: [0],
      });
    });
  });

  it.each([
    [15, 1280, 720],
    [8, 740, 360],
  ])(
    'should open %i items above a low button in a %ix%i window, and scroll to the last (#776)',
    async (count, width, height) => {
      await setWindow(width, height);
      const { button, menu, items } = createPlacedMenu(
        createLabels(count),
        'inset-block-end: 40px; inset-inline-start: 20px;',
      );

      await open(button, menu);
      const menuBox = menu.getBoundingClientRect();
      const threeWhole = countWhole(items, menu) >= 3;
      const list = listOf(menu);
      list.scrollTop = list.scrollHeight;
      await nextFrame();

      expect({
        bottom: menuBox.bottom,
        inWindow: isInWindow(menuBox),
        threeWhole,
        lastWhole: isWhole(items.at(-1)!, menu),
      }).toEqual({
        bottom: button.getBoundingClientRect().top,
        inWindow: true,
        threeWhole: true,
        lastWhole: true,
      });
    },
  );

  // Firefox doesn't scroll to a focused item of which enough is in view, and
  // the list then has 1px to 24px to scroll (#780).
  it('should keep the whole item that End and Home focus within the list, with 1px to 24px to scroll (#780)', async () => {
    const { button, menu, items } = createPlacedMenu(
      createLabels(15),
      'inset-block-start: 44px; inset-inline-start: 20px;',
    );
    await open(button, menu);
    const list = listOf(menu);
    const room = list.scrollHeight - list.clientHeight;
    const isWithin = (item: MenuItem) => {
      const { top, bottom } = item.getBoundingClientRect();
      const box = list.getBoundingClientRect();
      return top >= box.top && bottom <= box.bottom;
    };

    await userEvent.keyboard('{End}');
    const lastWithin = isWithin(items.at(-1)!);
    await userEvent.keyboard('{Home}');

    expect({
      buttonBottom: button.getBoundingClientRect().bottom,
      scrolls: room >= 1 && room <= 24,
      lastWithin,
      firstWithin: isWithin(items[0]!),
    }).toEqual({
      buttonBottom: 68,
      scrolls: true,
      lastWithin: true,
      firstWithin: true,
    });
  });

  // Firefox scales the list at the key, and `focus()` there leaves the item
  // cut once the entry ends unless the scroll divides by the scale (#877).
  it('should keep the whole item that End focuses during the entry within the list once the entry ends, with 1px to 24px to scroll (#877)', async () => {
    const { button, menu, items } = createPlacedMenu(
      createLabels(15),
      'inset-block-start: 44px; inset-inline-start: 20px;',
    );
    const toggled = new Promise((resolve) => {
      menu.addEventListener('toggle', resolve, { once: true });
    });
    await userEvent.click(button);
    await toggled;
    // The entry held at the scale at which it starts.
    for (const animation of menu.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
    const list = listOf(menu);
    const room = list.scrollHeight - list.clientHeight;
    const scaled = list.getBoundingClientRect().height < list.offsetHeight;

    await userEvent.keyboard('{End}');
    finishEntry(menu);
    await nextFrame();
    const { top, bottom } = items.at(-1)!.getBoundingClientRect();
    const box = list.getBoundingClientRect();

    expect({
      buttonBottom: button.getBoundingClientRect().bottom,
      scrolls: room >= 1 && room <= 24,
      scaled,
      lastWithin: top >= box.top && bottom <= box.bottom,
    }).toEqual({
      buttonBottom: 68,
      scrolls: true,
      scaled: true,
      lastWithin: true,
    });
  });

  it('should be as high as its two items and its padding with room below (#776)', async () => {
    const { button, menu, items } = createPlacedMenu(
      createLabels(2),
      'inset-block-start: 40px; inset-inline-start: 20px;',
    );

    await open(button, menu);
    const { paddingBlockStart, paddingBlockEnd } = getComputedStyle(menu);

    expect(menu.getBoundingClientRect().height).toBe(
      items[0]!.getBoundingClientRect().height +
        items[1]!.getBoundingClientRect().height +
        Number.parseFloat(paddingBlockStart) +
        Number.parseFloat(paddingBlockEnd),
    );
  });

  describe.each([
    ['ltr', 'rtl'],
    ['rtl', 'ltr'],
  ] as const)('%s in a page that is %s', (dir, pageDir) => {
    async function openMixed(): Promise<readonly [DOMRect, DOMRect]> {
      setPageDirection(pageDir);
      const { button, menu } = createPlacedMenu(
        ['Mark as read', 'Archive', 'Delete'],
        'top: 40px; left: 600px;',
      );
      const part = document.createElement('div');
      part.dir = dir;
      document.body.append(part);
      part.append(button, menu);

      await open(button, menu);

      return [button.getBoundingClientRect(), menu.getBoundingClientRect()];
    }

    it.skipIf(server.browser === 'firefox')(
      'should open at its button’s inline start (#769)',
      async () => {
        const [button, menu] = await openMixed();

        expect(inlineEdges(menu, dir).start).toBe(
          inlineEdges(button, dir).start,
        );
      },
    );

    // Firefox misplaces a menu whose direction isn't the page's. The row fails
    // when Firefox places it right, and the documented limit goes then.
    it.runIf(server.browser === 'firefox')(
      'should read Firefox’s misplaced menu (#769)',
      async () => {
        const [button, menu] = await openMixed();

        expect(inlineEdges(menu, dir).start).not.toBe(
          inlineEdges(button, dir).start,
        );
      },
    );
  });

  it('should be no wider than the window without an anchor', async () => {
    const { menu } = createMenu({ labels: [WIDE_LABEL] });

    await showMenu(menu);

    expect(menu.getBoundingClientRect().width).toBe(1280);
  });

  // The keys are pressed once the animations that the menu has 100 ms after its
  // opening end. WebKit starts a `scale` transition after them, and a menu
  // that a fallback sizes loses its scroll position while it runs. `open`
  // finishes that transition, so the row doesn't use it.
  it.each(['{ArrowDown}'.repeat(8), '{End}'])(
    'should keep the item that %s focuses in view in a menu with room on neither side (#365)',
    async (keys) => {
      const { button, menu } = createPlacedMenu(
        createLabels(30),
        'inset-block-end: 300px; inset-inline-start: 20px;',
      );

      await userEvent.click(button);
      await wait(100);
      await Promise.all(
        menu.getAnimations().map(async ({ finished }) => await finished),
      );
      await userEvent.keyboard(keys);
      await wait(500);
      const list = listOf(menu).getBoundingClientRect();
      const { top, height } = document.activeElement!.getBoundingClientRect();
      const middle = top + height / 2;

      expect([middle > list.top, middle < list.bottom]).toEqual([true, true]);
    },
  );

  it('should stay within 1px of its list’s end while the pointer rests on an item, in a window without room for three items (#365)', async () => {
    await setWindow(1280, 200);
    const { button, menu, items } = createPlacedMenu(
      createLabels(30),
      'inset-block-start: 80px; inset-inline-start: 20px;',
    );

    await open(button, menu);
    const list = listOf(menu);
    const end = list.scrollHeight - list.clientHeight;
    await userEvent.hover(items[0]!);
    list.scrollTop = end;
    await wait(500);

    expect({
      scrolls: end > 0,
      atEnd: end - list.scrollTop <= 1,
    }).toEqual({ scrolls: true, atEnd: true });
  });
});
