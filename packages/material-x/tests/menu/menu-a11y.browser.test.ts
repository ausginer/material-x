/**
 * The menu's accessibility. The tree rows read Chromium's own tree by CDP,
 * and run in Chromium only. The rows of the platform's APIs run in every
 * engine.
 */
import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/divider/divider.ts';
import '../../src/menu/menu.ts';
import type MenuItem from '../../src/menu/menu-item.ts';
import type Menu from '../../src/menu/menu.ts';
import { nextFrame } from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

const isChromium = server.browser === 'chromium';

type Fixture = Readonly<{
  menu: Menu;
  items: readonly MenuItem[];
}>;

/**
 * An open menu of three items, the third disabled, with a separator between
 * the second and the third, in a named group, which the tree reads from.
 */
async function createFixture(): Promise<Fixture> {
  const wrap = document.createElement('div');
  wrap.id = 'wrap';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Wrap');
  wrap.innerHTML = `<mx-menu aria-label="Edit">
      <mx-menu-item>Cut</mx-menu-item>
      <mx-menu-item>Copy</mx-menu-item>
      <mx-divider role="separator"></mx-divider>
      <mx-menu-item disabled>Paste</mx-menu-item>
    </mx-menu>`;
  document.body.append(wrap);

  const menu = wrap.querySelector('mx-menu')!;
  menu.showPopover();
  await nextFrame();

  return { menu, items: [...menu.querySelectorAll('mx-menu-item')] };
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

describe.runIf(isChromium)('mx-menu accessibility tree', () => {
  it('should be one menu named by its aria-label', async () => {
    await createFixture();

    const menus = find(await readTree(), 'menu');

    expect(menus.map((node) => node.name)).toEqual(['Edit']);
  });

  it('should hold its items as menuitems named by their labels', async () => {
    await createFixture();

    const [menu] = find(await readTree(), 'menu');

    expect(find(menu!, 'menuitem').map((node) => node.name)).toEqual([
      'Cut',
      'Copy',
      'Paste',
    ]);
  });

  it('should mark a disabled item disabled', async () => {
    await createFixture();

    const items = find(await readTree(), 'menuitem');

    expect(items.map((node) => node.properties['disabled'] ?? false)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('should hold a separator between items', async () => {
    await createFixture();

    const [menu] = find(await readTree(), 'menu');

    expect(menu!.children.map((node) => node.role)).toEqual([
      'menuitem',
      'menuitem',
      'separator',
      'menuitem',
    ]);
  });
});

describe('mx-menu accessibility through the internals', () => {
  it('should have the menu role', async () => {
    const { menu } = await createFixture();

    expect(internals(menu).role).toBe('menu');
  });

  it('should give each item the menuitem role', async () => {
    const { items } = await createFixture();

    expect(items.map((item) => internals(item).role)).toEqual([
      'menuitem',
      'menuitem',
      'menuitem',
    ]);
  });

  it('should mark only a disabled item aria-disabled', async () => {
    const { items } = await createFixture();

    expect(items.map((item) => internals(item).ariaDisabled)).toEqual([
      null,
      null,
      'true',
    ]);
  });

  it('should write no ARIA attribute on its host', async () => {
    const { menu } = await createFixture();

    expect(
      menu
        .getAttributeNames()
        .filter((name) => name === 'role' || name.startsWith('aria-')),
    ).toEqual(['aria-label']);
  });
});
