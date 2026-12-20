/**
 * PROTOTYPE readings of the FAB menu's P1 (`.plan/fab-menu-1/fab-menu-plan.md`
 * §P1, A1 to A6, A8 and A9). Each row reads one assumption in the engine that
 * runs it. The tree rows read Chromium's own tree by CDP.
 */
import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import '../../src/fab-menu/fab-menu.ts';
import type FABMenuItem from '../../src/fab-menu/fab-menu-item.ts';
import type FABMenu from '../../src/fab-menu/fab-menu.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';
import { frameAndTask, press } from '../menu/menu-opener.ts';
import { setPageDirection } from '../menu/menu-place.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

const isChromium = server.browser === 'chromium';
const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';
const SHIFT_TAB = `{Shift>}${TAB}{/Shift}`;

type Init = Readonly<{
  count?: number;
  size?: string;
  layout?: string;
  dir?: 'ltr' | 'rtl';
  corner?: 'bottom' | 'top';
  style?: string;
}>;

type Fixture = Readonly<{
  wrap: HTMLElement;
  menu: FABMenu;
  items: readonly FABMenuItem[];
  fab: HTMLElement;
  fabButton: HTMLButtonElement;
  close: HTMLButtonElement;
  surface: HTMLElement;
  inner: HTMLElement;
}>;

const LABELS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];

function create({
  count = 3,
  size,
  layout,
  dir = 'ltr',
  corner = 'bottom',
  style,
}: Init = {}): Fixture {
  const wrap = document.createElement('div');
  wrap.id = 'wrap';
  wrap.dir = dir;
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Wrap');
  const place =
    corner === 'bottom'
      ? `bottom: 16px; ${dir === 'ltr' ? 'right' : 'left'}: 16px`
      : `top: 16px; ${dir === 'ltr' ? 'left' : 'right'}: 16px`;
  wrap.innerHTML = `<mx-fab-menu aria-label="Actions" style="${style ?? `position: fixed; ${place}`}"${size ? ` size="${size}"` : ''}${layout ? ` layout="${layout}"` : ''}>
    <mx-icon slot="icon">add</mx-icon>
    ${LABELS.slice(0, count)
      .map(
        (label) =>
          `<mx-fab-menu-item><mx-icon slot="icon">star</mx-icon>${label}</mx-fab-menu-item>`,
      )
      .join('')}
  </mx-fab-menu>`;
  document.body.append(wrap);
  onTestFinished(() => {
    wrap.remove();
  });

  const menu = wrap.querySelector('mx-fab-menu')!;
  const root = menu.shadowRoot!;
  const fab = root.querySelector<HTMLElement>('.fab')!;

  return {
    wrap,
    menu,
    items: [...menu.querySelectorAll('mx-fab-menu-item')],
    fab,
    fabButton: fab.shadowRoot!.querySelector('button')!,
    close: root.querySelector('.close')!,
    surface: root.querySelector('.surface')!,
    inner: root.querySelector('.menu')!,
  };
}

/** Every animation of the document and of the FAB menus' shadow trees. */
function allAnimations(): Animation[] {
  const roots: Array<Document | ShadowRoot> = [document];
  for (const host of document.querySelectorAll(
    'mx-fab-menu, mx-fab-menu-item, mx-menu, mx-menu-item',
  )) {
    roots.push(host.shadowRoot!);
    for (const inner of host.shadowRoot!.querySelectorAll('mx-menu, mx-fab')) {
      roots.push(inner.shadowRoot!);
    }
  }
  // An infinite animation, such as a closed menu's, has no end to finish at.
  return roots
    .flatMap((root) => root.getAnimations())
    .filter(
      (animation) => animation.effect?.getComputedTiming().endTime !== Infinity,
    );
}

/** Finishes every running animation and transition, until none starts. */
async function settle(): Promise<void> {
  await nextFrame();
  for (
    let animations = allAnimations();
    animations.length > 0;
    animations = allAnimations()
  ) {
    for (const animation of animations) {
      animation.finish();
    }
    // oxlint-disable-next-line no-await-in-loop -- each frame may start more
    await nextFrame();
  }
}

const isOpen = (part: Element): boolean => part.matches(':popover-open');

/** The item's button, which is its box: the item's host has none. */
const boxOf = (item: FABMenuItem): HTMLButtonElement =>
  item.shadowRoot!.querySelector('button')!;

/** The focused element of the light tree or the FAB menu's tree. */
function focusedIn(menu: FABMenu): Element | null {
  return document.activeElement === menu
    ? menu.shadowRoot!.activeElement
    : document.activeElement;
}

function find(node: AccessibilityNode, role: string): AccessibilityNode[] {
  return [
    ...(node.role === role ? [node] : []),
    ...node.children.flatMap((child) => find(child, role)),
  ];
}

async function readTree(): Promise<AccessibilityNode> {
  await nextFrame();
  return await commands.readAccessibilityTree('#wrap');
}

describe('A1, the anchor', () => {
  for (const dir of ['ltr', 'rtl'] as const) {
    // Firefox reading: a right-to-left wrapper in a left-to-right page puts
    // the open part off the window's left edge. A right-to-left page doesn't.
    const row = dir === 'rtl' && server.browser === 'firefox' ? it.fails : it;

    for (const size of ['regular', 'medium', 'large'] as const) {
      row(
        `should put the close button's top trailing corner at the FAB's, ${size}, ${dir} on a wrapper`,
        async () => {
          const { fabButton, close } = create({ size, dir });
          await nextFrame();
          await press(fabButton);
          await settle();

          const f = fabButton.getBoundingClientRect();
          const c = close.getBoundingClientRect();
          const reading = {
            top: c.top - f.top,
            trailing: dir === 'ltr' ? c.right - f.right : c.left - f.left,
          };

          expect(
            Math.abs(reading.top),
            JSON.stringify(reading),
          ).toBeLessThanOrEqual(0.5);
          expect(
            Math.abs(reading.trailing),
            JSON.stringify(reading),
          ).toBeLessThanOrEqual(0.5);
        },
      );
    }
  }

  for (const size of ['regular', 'large'] as const) {
    it(`should put the corner at the FAB's in a right-to-left page, ${size}`, async () => {
      setPageDirection('rtl');
      const { fabButton, close } = create({ size, dir: 'rtl' });
      await nextFrame();
      await press(fabButton);
      await settle();

      const f = fabButton.getBoundingClientRect();
      const c = close.getBoundingClientRect();
      const reading = { top: c.top - f.top, trailing: c.left - f.left };

      expect(
        Math.abs(reading.top),
        JSON.stringify(reading),
      ).toBeLessThanOrEqual(0.5);
      expect(
        Math.abs(reading.trailing),
        JSON.stringify(reading),
      ).toBeLessThanOrEqual(0.5);
    });
  }

  it("should keep the corner after the window's size changes while open", async () => {
    onTestFinished(async () => {
      await page.viewport(1280, 720);
    });
    const { fabButton, close } = create({ size: 'large' });
    await nextFrame();
    await press(fabButton);
    await settle();
    await page.viewport(800, 500);
    await settle();

    const f = fabButton.getBoundingClientRect();
    const c = close.getBoundingClientRect();

    expect(Math.abs(c.top - f.top)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(c.right - f.right)).toBeLessThanOrEqual(0.5);
  });
});

describe('A2, focus', () => {
  it('should focus the close button on a press of the FAB', async () => {
    const { menu, fabButton, close } = create();
    await nextFrame();
    await press(fabButton);

    expect(focusedIn(menu)).toBe(close);
  });

  for (const key of ['{Enter}', ' ']) {
    it(`should focus the close button on ${key === ' ' ? 'Space' : 'Enter'}`, async () => {
      const { menu, fab, close } = create();
      await nextFrame();
      fab.focus();
      await userEvent.keyboard(key);
      await frameAndTask();

      expect(focusedIn(menu)).toBe(close);
    });
  }

  it('should Tab through the items from the top and leave after the last', async () => {
    const { menu, items, fab, surface } = create();
    const after = document.createElement('button');
    after.textContent = 'After';
    document.body.append(after);
    onTestFinished(() => {
      after.remove();
    });
    await nextFrame();
    fab.focus();
    await userEvent.keyboard('{Enter}');
    await frameAndTask();

    const order: Array<string | null> = [];
    for (let step = 0; step < 4; step++) {
      // oxlint-disable-next-line no-await-in-loop -- each key follows the last
      await userEvent.keyboard(TAB);
      // oxlint-disable-next-line no-await-in-loop
      await frameAndTask();
      const element = focusedIn(menu);
      order.push(
        element === after ? 'after' : (element?.textContent.trim() ?? null),
      );
    }

    expect(order).toEqual(['starFirst', 'starSecond', 'starThird', 'after']);
    expect(isOpen(surface)).toBe(false);
    expect(items).toHaveLength(3);
  });

  it('should close on Shift+Tab from the close button', async () => {
    const { fab, surface } = create();
    await nextFrame();
    fab.focus();
    await userEvent.keyboard('{Enter}');
    await frameAndTask();
    await userEvent.keyboard(SHIFT_TAB);
    await frameAndTask();

    expect(isOpen(surface)).toBe(false);
  });

  for (const how of ['Escape', 'close', 'item'] as const) {
    it(`should close by ${how} and leave focus on the FAB`, async () => {
      const { menu, items, fab, close, surface } = create();
      await nextFrame();
      fab.focus();
      await userEvent.keyboard('{Enter}');
      await settle();

      if (how === 'Escape') {
        await userEvent.keyboard('{Escape}');
      } else {
        await press(how === 'close' ? close : boxOf(items[0]!));
      }
      await frameAndTask();
      await frameAndTask();

      expect(isOpen(surface)).toBe(false);
      expect(focusedIn(menu)).toBe(fab);
    });
  }
});

describe('A3, scrolling', () => {
  it('should scroll six items behind the close button in a window 360 high', async () => {
    onTestFinished(async () => {
      await page.viewport(1280, 720);
    });
    await page.viewport(400, 360);
    const { menu, items, fabButton, close } = create({ count: 6 });
    await nextFrame();
    await press(fabButton);
    await settle();

    const scroller = menu.shadowRoot!.querySelector<HTMLElement>('.items')!;
    const scrolls = scroller.scrollHeight > scroller.clientHeight;
    // Scrolls up by half an item, so that the last item lies under the close
    // button.
    scroller.scrollTop = scroller.scrollHeight - scroller.clientHeight - 60;
    await nextFrame();

    const c = close.getBoundingClientRect();
    const x = c.left + c.width / 2;
    const y = c.top + c.height / 2;
    const under = items.find((item) => {
      const r = boxOf(item).getBoundingClientRect();
      return r.left <= x && x <= r.right && r.top <= y && y <= r.bottom;
    });

    expect(scrolls).toBe(true);
    expect(under, 'an item under the close button').toBeDefined();
    expect(menu.shadowRoot!.elementFromPoint(x, y)?.closest('.close')).toBe(
      close,
    );
  });
});

describe('A4, the press outside and the second press', () => {
  it('should close once on a press outside', async () => {
    const { fabButton, surface } = create();
    await nextFrame();
    await press(fabButton);
    await settle();
    let closes = 0;
    surface.addEventListener('toggle', (event) => {
      if (event.newState === 'closed') {
        closes += 1;
      }
    });
    await commands.pointerPress(100, 100);
    await commands.pointerRelease();
    await frameAndTask();

    expect(isOpen(surface)).toBe(false);
    expect(closes).toBe(1);
  });

  it('should close on a press of the close button and open nothing on its release', async () => {
    const { fabButton, close, surface } = create();
    await nextFrame();
    await press(fabButton);
    await settle();
    let opens = 0;
    surface.addEventListener('toggle', (event) => {
      if (event.newState === 'open') {
        opens += 1;
      }
    });
    await press(close);
    await frameAndTask();

    expect(isOpen(surface)).toBe(false);
    expect(opens).toBe(0);
  });
});

describe('A5, the hidden FAB', () => {
  it('should hide the FAB and keep its box and the layout', async () => {
    const { wrap, menu, fabButton, surface } = create({
      size: 'large',
      style: 'display: inline-flex',
    });
    const sibling = document.createElement('span');
    sibling.textContent = 'After';
    wrap.append(sibling);
    await nextFrame();
    const host = menu.getBoundingClientRect();
    const next = sibling.getBoundingClientRect();
    await press(fabButton);
    await settle();

    // The large FAB's bottom leading corner, which the close button doesn't
    // cover.
    const f = fabButton.getBoundingClientRect();
    const hit = document.elementFromPoint(f.left + 8, f.bottom - 8);

    expect(isOpen(surface)).toBe(true);
    expect(getComputedStyle(fabButton).visibility).toBe('hidden');
    expect(
      hit === menu &&
        menu
          .shadowRoot!.elementFromPoint(f.left + 8, f.bottom - 8)
          ?.closest('.fab'),
    ).toBeFalsy();
    expect(menu.getBoundingClientRect().toJSON()).toEqual(host.toJSON());
    expect(sibling.getBoundingClientRect().toJSON()).toEqual(next.toJSON());
  });

  it.runIf(isChromium)(
    "should take the FAB out of Chromium's tree while open",
    async () => {
      const { fabButton } = create();
      await nextFrame();
      const before = find(await readTree(), 'button').map((node) => node.name);
      await press(fabButton);
      await settle();
      const buttons = find(await readTree(), 'button');

      expect(before).toEqual(['Actions']);
      expect(
        buttons.map((node) => [node.name, node.properties['expanded'] ?? null]),
      ).toEqual([
        ['Actions', true],
        ['First', null],
        ['Second', null],
        ['Third', null],
      ]);
    },
  );
});

describe('A6, the layering', () => {
  it('should draw the open part whole and on top', async () => {
    const clip = document.createElement('div');
    clip.style.cssText =
      'position: fixed; right: 0; bottom: 0; width: 120px; height: 100px; overflow: hidden';
    const cover = document.createElement('div');
    cover.style.cssText =
      'position: fixed; inset: 0; z-index: 10; background: rgb(0 0 0 / 0.1)';
    document.body.append(clip, cover);
    onTestFinished(() => {
      clip.remove();
      cover.remove();
    });
    const { menu, items, fabButton } = create({
      style: 'position: absolute; right: 16px; bottom: 16px',
    });
    clip.append(menu.parentElement!);
    await nextFrame();
    fabButton.click();
    await settle();

    const hits = items.map((item) => {
      const r = boxOf(item).getBoundingClientRect();
      return document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
    });

    expect(hits).toEqual(items);
  });
});

describe('A8, the menu layout', () => {
  it('should open the menu on a press, focus the first item, 4 below the FAB', async () => {
    const { items, fabButton, inner } = create({
      layout: 'menu',
      corner: 'top',
      count: 4,
    });
    await nextFrame();
    await press(fabButton);
    await settle();

    const gap =
      inner.getBoundingClientRect().top -
      fabButton.getBoundingClientRect().bottom;

    expect(isOpen(inner)).toBe(true);
    expect(document.activeElement).toBe(items[0]);
    expect(Math.round(gap)).toBe(4);
  });

  for (const key of ['{Enter}', ' ']) {
    it(`should open the menu on ${key === ' ' ? 'Space' : 'Enter'} with focus on the first item`, async () => {
      const { items, fab, inner } = create({ layout: 'menu', corner: 'top' });
      await nextFrame();
      fab.focus();
      await userEvent.keyboard(key);
      await settle();

      expect(isOpen(inner)).toBe(true);
      expect(document.activeElement).toBe(items[0]);
    });
  }

  it("should open above the FAB, 4 from it, at the window's bottom corner", async () => {
    const { fabButton, inner } = create({ layout: 'menu', count: 4 });
    await nextFrame();
    await press(fabButton);
    await settle();

    const gap =
      fabButton.getBoundingClientRect().top -
      inner.getBoundingClientRect().bottom;

    expect(Math.round(gap)).toBe(4);
  });

  it('should move focus with the arrows, Home, End and typeahead', async () => {
    const { items, fab, inner } = create({
      layout: 'menu',
      corner: 'top',
      count: 4,
    });
    await nextFrame();
    fab.focus();
    await userEvent.keyboard('{Enter}');
    await settle();
    const seen: number[] = [];
    for (const key of [
      '{ArrowDown}',
      '{ArrowDown}',
      '{ArrowUp}',
      '{End}',
      '{Home}',
      't',
    ]) {
      // oxlint-disable-next-line no-await-in-loop -- each key follows the last
      await userEvent.keyboard(key);
      seen.push(items.indexOf(document.activeElement as FABMenuItem));
    }

    expect(isOpen(inner)).toBe(true);
    expect(seen).toEqual([1, 2, 1, 3, 0, 2]);
  });

  it("should close on an item's press, and return focus to the FAB on Escape", async () => {
    const { menu, items, fab, fabButton, inner } = create({
      layout: 'menu',
      corner: 'top',
    });
    await nextFrame();
    await press(fabButton);
    await settle();
    let clicks = 0;
    items[1]!.addEventListener('click', () => {
      clicks += 1;
    });
    await press(boxOf(items[1]!));
    await frameAndTask();
    const closedByItem = !isOpen(inner);

    fab.focus();
    await userEvent.keyboard('{Enter}');
    await settle();
    await userEvent.keyboard('{Escape}');
    await frameAndTask();

    expect(closedByItem).toBe(true);
    expect(clicks).toBe(1);
    expect(isOpen(inner)).toBe(false);
    expect(focusedIn(menu)).toBe(fab);
  });

  it('should fire one click on Enter and on Space on an item', async () => {
    const { items, fab, inner } = create({ layout: 'menu', corner: 'top' });
    await nextFrame();
    const clicks: number[] = [];
    for (const key of ['{Enter}', ' ']) {
      fab.focus();
      // oxlint-disable-next-line no-await-in-loop -- each key follows the last
      await userEvent.keyboard('{Enter}');
      // oxlint-disable-next-line no-await-in-loop
      await settle();
      let count = 0;
      const count1 = () => {
        count += 1;
      };
      items[0]!.addEventListener('click', count1);
      // oxlint-disable-next-line no-await-in-loop
      await userEvent.keyboard(key);
      // oxlint-disable-next-line no-await-in-loop
      await frameAndTask();
      items[0]!.removeEventListener('click', count1);
      clicks.push(count);
    }

    expect(clicks).toEqual([1, 1]);
    expect(isOpen(inner)).toBe(false);
  });

  it('should close on a second press of the FAB and open nothing', async () => {
    const { fabButton, inner } = create({ layout: 'menu', corner: 'top' });
    await nextFrame();
    await press(fabButton);
    await settle();
    await press(fabButton);
    await settle();

    expect(isOpen(inner)).toBe(false);
  });

  it('should keep the FAB drawn and draw each item as a menu item', async () => {
    // The reference menu is an auto popover too, so it is read and closed
    // before the FAB menu opens.
    const reference = document.createElement('mx-menu-item');
    reference.textContent = 'First';
    const host = document.createElement('mx-menu');
    host.append(reference);
    host.style.cssText = 'position: fixed; top: 300px; left: 300px';
    document.body.append(host);
    onTestFinished(() => {
      host.remove();
    });
    host.showPopover();
    await settle();
    const referenceHeight = Math.round(
      reference.getBoundingClientRect().height,
    );
    const referencePadding = getComputedStyle(reference).paddingInlineStart;
    host.hidePopover();

    const { items, fabButton, inner } = create({
      layout: 'menu',
      corner: 'top',
    });
    await nextFrame();
    await press(fabButton);
    await settle();

    const button = items[0]!.shadowRoot!.querySelector('button')!;
    const icon = items[0]!.querySelector('mx-icon')!.getBoundingClientRect();
    const label = button.getBoundingClientRect();

    expect(getComputedStyle(fabButton).visibility).toBe('visible');
    expect(Math.round(label.height)).toBe(referenceHeight);
    expect(getComputedStyle(button).paddingInlineStart).toBe(referencePadding);
    expect(icon.left - label.left).toBeLessThan(label.width / 2);
    expect(isOpen(inner)).toBe(true);
  });

  it.runIf(isChromium)(
    "should read as a menu button and menu items in Chromium's tree",
    async () => {
      const { fabButton } = create({ layout: 'menu', corner: 'top' });
      await nextFrame();
      const closed = find(await readTree(), 'button').map((node) => ({
        name: node.name,
        expanded: node.properties['expanded'] ?? null,
        haspopup: node.properties['hasPopup'] ?? null,
      }));
      await press(fabButton);
      await settle();
      const tree = await readTree();
      const open = find(tree, 'button').map((node) => ({
        name: node.name,
        expanded: node.properties['expanded'] ?? null,
        haspopup: node.properties['hasPopup'] ?? null,
      }));

      expect({ closed, open }).toEqual({
        closed: [{ name: 'Actions', expanded: false, haspopup: 'menu' }],
        open: [{ name: 'Actions', expanded: true, haspopup: 'menu' }],
      });
      expect(find(tree, 'menu')).toHaveLength(1);
      expect(find(tree, 'menuitem').map((node) => node.name)).toEqual([
        'First',
        'Second',
        'Third',
      ]);
    },
  );
});

describe('A9, the change of layout', () => {
  it('should close on a change while open, with focus on the FAB', async () => {
    const { menu, fab, surface } = create();
    await nextFrame();
    fab.focus();
    await userEvent.keyboard('{Enter}');
    await settle();
    menu.layout = 'menu';
    await frameAndTask();

    expect(isOpen(surface)).toBe(false);
    expect(focusedIn(menu)).toBe(fab);
  });

  it('should open the new layout and give the items its tab stop', async () => {
    const { menu, items, fabButton, surface, inner } = create();
    await nextFrame();
    const stop = () =>
      items.map((item) => item.shadowRoot!.querySelector('button')!.tabIndex);
    const floatingStops = stop();
    menu.layout = 'menu';
    await nextFrame();
    const menuStops = stop();
    await press(fabButton);
    await settle();
    const openedMenu = isOpen(inner) && !isOpen(surface);
    await userEvent.keyboard('{Escape}');
    await frameAndTask();
    menu.removeAttribute('layout');
    await nextFrame();
    await press(fabButton);
    await settle();

    expect(floatingStops).toEqual([0, 0, 0]);
    expect(menuStops).toEqual([-1, -1, -1]);
    expect(openedMenu).toBe(true);
    expect(isOpen(surface) && !isOpen(inner)).toBe(true);
  });

  it.runIf(isChromium)(
    "should change each item's role in Chromium's tree",
    async () => {
      const { menu, fabButton } = create();
      await nextFrame();
      await press(fabButton);
      await settle();
      const floating = find(await readTree(), 'button').length;
      await userEvent.keyboard('{Escape}');
      menu.layout = 'menu';
      await press(fabButton);
      await settle();
      const tree = await readTree();

      expect(floating).toBe(4);
      expect(find(tree, 'menuitem')).toHaveLength(3);
    },
  );
});
