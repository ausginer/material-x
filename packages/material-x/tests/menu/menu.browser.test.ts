import { describe, expect, it } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import '../../src/menu/menu.ts';
import type MenuItem from '../../src/menu/menu-item.ts';
import type Menu from '../../src/menu/menu.ts';
import { nextFrame } from '../browser.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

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

/** Finishes the menu's entry, which scales the host. */
function finishEntry(menu: Menu): void {
  for (const animation of menu.getAnimations()) {
    animation.finish();
  }
}

function isOpen(menu: HTMLElement): boolean {
  return menu.matches(':popover-open');
}

/** Opens the menu by a press on its button, and waits for its `toggle`. */
async function open(button: HTMLButtonElement, menu: Menu): Promise<void> {
  const toggled = new Promise((resolve) => {
    menu.addEventListener('toggle', resolve, { once: true });
  });

  await userEvent.click(button);
  await toggled;
  finishEntry(menu);
  await nextFrame();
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

  it('should take no focus itself', () => {
    const { menu } = createMenu();

    expect(menu.tabIndex).toBe(-1);
  });
});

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
      await open(button, menu);

      await userEvent.keyboard(key);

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

    expect(isOpen(menu)).toBe(false);
  });

  it('should stay open when a listener cancels the click', async () => {
    const { button, menu, items } = createMenu();
    await open(button, menu);
    document.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });

    await userEvent.click(items[2]!);

    expect(isOpen(menu)).toBe(true);
  });

  it('should fire nothing at a pressed disabled item', async () => {
    const { button, menu, items } = createMenu({ disabled: ['Paste'] });
    await open(button, menu);
    const clicks = countClicks(items[2]!);

    await userEvent.click(items[2]!);

    expect([clicks(), isOpen(menu)]).toEqual([0, true]);
  });

  it('should fire nothing at a disabled item on Enter', async () => {
    const { button, menu, items } = createMenu({ disabled: ['Cut'] });
    await open(button, menu);
    const clicks = countClicks(items[0]!);

    await userEvent.keyboard('{Enter}');

    expect([clicks(), isOpen(menu)]).toEqual([0, true]);
  });

  it('should close and return focus to the button on Escape', async () => {
    const { button, menu } = createMenu();
    await open(button, menu);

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
      mx-menu > slot { display: block; flex: 0 1 auto; min-block-size: 0; overflow-y: auto; }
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

  it('should stay open on a press on foreign content', async () => {
    const composing = createComposing();
    await showMenu(composing.menu);

    await userEvent.click(composing.querySelector('div')!);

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

  it('should pass the vibrant colour style to foreign content', () => {
    const composing = createComposing(1);
    const content = composing.querySelector('div')!;
    const standard = getComputedStyle(content).color;

    composing.menu.setAttribute('color', 'vibrant');

    expect(getComputedStyle(content).color).not.toBe(standard);
  });
});

describe('mx-menu alone', () => {
  it('should scroll its own slot, with each item at its height', async () => {
    const { menu, items } = createMenu({
      labels: Array.from({ length: 20 }, (_, index) => `Item ${index}`),
    });
    menu.style.maxBlockSize = '200px';
    await showMenu(menu);
    const own = menu.shadowRoot!.querySelector('slot')!;

    expect({
      scrolls: own.scrollHeight > own.clientHeight,
      height: items[0]!.getBoundingClientRect().height,
    }).toEqual({ scrolls: true, height: 44 });
  });
});
