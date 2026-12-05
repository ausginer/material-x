import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from './browser.ts';
import { TAB } from './focus-indicator.ts';
import type { AccessibilityNode } from './support/accessibility-commands.node.ts';

/** The destination that a row follows. */
export const HREF = '#link-form-followed';

/** The link form's native anchor. */
export function getAnchor(element: HTMLElement): HTMLAnchorElement {
  return element.shadowRoot!.querySelector<HTMLAnchorElement>('.host')!;
}

function collectLinks(node: AccessibilityNode): AccessibilityNode[] {
  return [
    ...(node.role === 'link' ? [node] : []),
    ...node.children.flatMap(collectLinks),
  ];
}

/** The `link` nodes below the element whose id is `id`, in Chromium. */
export async function readLinks(
  id: string,
): Promise<ReadonlyArray<Readonly<{ role: string; name: string }>>> {
  await nextFrame();

  return collectLinks(await commands.readAccessibilityTree(`#${id}`)).map(
    ({ name, role }) => ({ role, name }),
  );
}

/**
 * The link behavior that `mx-link-icon-button` and `mx-link-fab` share with
 * every `<a href>`. `content` is the element's slotted markup.
 */
export function describeLinkForm(
  tag: string,
  content: string,
  { isLinkWithoutHref = false }: Readonly<{ isLinkWithoutHref?: boolean }> = {},
): void {
  /** The element between two text fields, which every engine's Tab reaches. */
  async function mount(
    attributes: Readonly<Record<string, string>> = { href: HREF },
  ) {
    const before = document.createElement('input');
    const after = document.createElement('input');
    const element = document.createElement(tag);
    element.id = 'link';
    element.innerHTML = content;

    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }

    document.body.append(before, element, after);
    await nextFrame();

    return { after, before, element, anchor: getAnchor(element) };
  }

  function countClicks(element: HTMLElement): readonly number[] {
    const clicks: number[] = [];
    element.addEventListener('click', () => {
      clicks.push(1);
    });
    return clicks;
  }

  afterEach(() => {
    if (location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });

  describe(`${tag} as a link`, () => {
    it.each(['href', 'target'])(
      'should give the anchor the host %s',
      async (name) => {
        const { anchor, element } = await mount();

        element.setAttribute(name, '_blank');

        expect(anchor.getAttribute(name)).toBe('_blank');
      },
    );

    it('should remove href from the anchor with the host one', async () => {
      const { anchor, element } = await mount();

      element.removeAttribute('href');

      expect(anchor.hasAttribute('href')).toBe(false);
    });

    // `Linkable` writes an empty `target`, which names no browsing context, as
    // no `target` doesn't.
    it('should give the anchor no target with the host one removed', async () => {
      const { anchor, element } = await mount({ href: HREF, target: '_top' });

      element.removeAttribute('target');

      expect(anchor.target).toBe('');
    });

    it('should focus the anchor on focus()', async () => {
      const { anchor, element } = await mount();

      element.focus();

      expect(element.shadowRoot!.activeElement).toBe(anchor);
    });

    it('should be one tab stop', async () => {
      const { after, anchor, before, element } = await mount();

      before.focus();
      await userEvent.keyboard(TAB);
      const first = element.shadowRoot!.activeElement;
      await userEvent.keyboard(TAB);

      expect([first, document.activeElement]).toEqual([anchor, after]);
    });

    it('should fire one click at the host on Enter', async () => {
      const { element } = await mount();
      const clicks = countClicks(element);

      element.focus();
      await userEvent.keyboard('{Enter}');

      expect(clicks).toHaveLength(1);
    });

    it('should follow its href on Enter', async () => {
      const { element } = await mount();

      element.focus();
      await userEvent.keyboard('{Enter}');

      expect(location.hash).toBe(HREF);
    });

    it('should fire no click on Space', async () => {
      const { element } = await mount();
      const clicks = countClicks(element);

      element.focus();
      await userEvent.keyboard(' ');

      expect(clicks).toHaveLength(0);
    });

    it('should fire one click at the host on a click of its container', async () => {
      const { anchor, element } = await mount();
      const clicks = countClicks(element);

      await userEvent.click(anchor);

      expect(clicks).toHaveLength(1);
    });

    it('should fire one click at the host on a click of its icon', async () => {
      const { element } = await mount();
      const clicks = countClicks(element);

      // The press target lies over the icon, so the click skips Playwright's
      // actionability checks and lands at the icon's centre.
      await userEvent.click(element.querySelector('mx-icon')!, { force: true });

      expect(clicks).toHaveLength(1);
    });

    it('should not be a tab stop without href', async () => {
      const { after, before } = await mount({});

      before.focus();
      await userEvent.keyboard(TAB);

      expect(document.activeElement).toBe(after);
    });

    it('should not be form-associated', async () => {
      const { element } = await mount();

      expect(
        (element.constructor as Partial<{ formAssociated: boolean }>)
          .formAssociated,
      ).toBeUndefined();
    });

    it('should not submit its form on Enter', async () => {
      const form = document.createElement('form');
      const submits: number[] = [];
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submits.push(1);
      });
      const { element } = await mount();
      form.append(element);
      document.body.append(form);

      element.focus();
      await userEvent.keyboard('{Enter}');

      expect(submits).toHaveLength(0);
    });
  });

  // Only Chromium exposes its accessibility tree to the test.
  describe.runIf(server.browser === 'chromium')(
    `${tag} accessibility tree`,
    () => {
      it("should be a link named by the host's aria-label", async () => {
        await mount({ href: HREF, 'aria-label': 'Destination' });

        expect(await readLinks('link')).toEqual([
          { role: 'link', name: 'Destination' },
        ]);
      });

      // `useDisableableLinkable`'s `click` listener on the anchor makes
      // Chromium expose an anchor without `href` as a link.
      (isLinkWithoutHref ? it.fails : it)(
        'should not be a link without href',
        async () => {
          await mount({ 'aria-label': 'Destination' });

          expect(await readLinks('link')).toEqual([]);
        },
      );
    },
  );
}
