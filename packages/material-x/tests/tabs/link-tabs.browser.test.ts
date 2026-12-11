import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { createTabs, findRole, implOf, internalsOf } from './tabs.fixtures.ts';

afterEach(() => {
  history.replaceState(null, '', location.pathname + location.search);
});

describe('mx-link-tabs landmark', () => {
  it('should have the role navigation on its host, through its internals', async () => {
    const { tabs } = await createTabs({ kind: 'link-tabs' });

    expect([internalsOf(tabs).role, tabs.getAttribute('role')]).toEqual([
      'navigation',
      null,
    ]);
  });

  describe.runIf(server.browser === 'chromium')(
    "Chromium's accessibility tree",
    () => {
      // CDP's tree reports no `aria-current`: the anchors' attribute rows
      // read the current tab.
      it('should have the host as navigation, named by its aria-label, holding the links', async () => {
        const { tabs } = await createTabs({ kind: 'link-tabs', selected: 1 });
        tabs.id = 'tabs';

        const tree = await commands.readAccessibilityTree('#tabs');
        const links: string[] = [];
        const collect = (node: typeof tree) => {
          for (const child of node.children) {
            if (child.role === 'link') {
              links.push(child.name);
            } else {
              collect(child);
            }
          }
        };
        collect(tree);

        expect({ role: tree.role, name: tree.name, links }).toEqual({
          role: 'navigation',
          name: 'Sections',
          links: ['Flights', 'Trips', 'Explore', 'More'],
        });
      });

      it('should name a link tab that shows only an icon by its aria-label', async () => {
        const { tabs, items } = await createTabs({
          kind: 'link-tabs',
          labels: ['', 'Trips'],
          icon: 'flight',
        });
        items[0]!.setAttribute('aria-label', 'Flights');
        tabs.id = 'tabs';
        await nextFrame();

        const tree = await commands.readAccessibilityTree('#tabs');

        expect(findRole(tree, 'link')?.name).toBe('Flights');
      });
    },
  );
});

describe('mx-link-tab link', () => {
  it('should give its anchor its href and target', async () => {
    const { items } = await createTabs({ kind: 'link-tabs' });
    items[0]!.setAttribute('target', '_self');

    expect([
      implOf(items[0]!).localName,
      implOf(items[0]!).getAttribute('href'),
      (implOf(items[0]!) as HTMLAnchorElement).target,
    ]).toEqual(['a', '#flights', '_self']);
  });

  it('should give the selected tab’s anchor aria-current="page", and no other', async () => {
    const { items } = await createTabs({ kind: 'link-tabs', selected: 1 });

    expect(
      items.map((item) => implOf(item).getAttribute('aria-current')),
    ).toEqual([null, 'page', null, null]);
  });

  it('should keep a host aria-current="true" while selected', async () => {
    const { items } = await createTabs({ kind: 'link-tabs' });
    items[1]!.setAttribute('aria-current', 'true');
    items[1]!.toggleAttribute('selected', true);
    await nextFrame();

    expect(implOf(items[1]!).getAttribute('aria-current')).toBe('true');
  });

  it("should give an icon-only tab's anchor the host's aria-label", async () => {
    const { items } = await createTabs({
      kind: 'link-tabs',
      labels: ['', 'Trips'],
      icon: 'flight',
    });
    items[0]!.setAttribute('aria-label', 'Flights');
    await nextFrame();

    expect(implOf(items[0]!).getAttribute('aria-label')).toBe('Flights');
  });

  it('should follow its link on Enter, with one click', async () => {
    const { tabs, items } = await createTabs({
      kind: 'link-tabs',
      selected: 0,
    });
    let clicks = 0;
    tabs.addEventListener('click', () => {
      clicks += 1;
    });

    items[2]!.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();

    expect([location.hash, clicks]).toEqual(['#explore', 1]);
  });

  it('should not follow its link on Space', async () => {
    const { items } = await createTabs({ kind: 'link-tabs', selected: 0 });

    items[2]!.focus();
    await userEvent.keyboard(' ');
    await nextFrame();

    expect(location.hash).toBe('');
  });

  it('should change no selection on a click', async () => {
    const { items } = await createTabs({ kind: 'link-tabs', selected: 0 });

    await userEvent.click(implOf(items[2]!));
    await nextFrame();

    expect(items.map((item) => item.hasAttribute('selected'))).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});
