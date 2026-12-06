import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import type Badge from '../../src/badge/badge.ts';
import '../../src/badge/badge.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';

/** Lets the badge's mutation observer run. */
async function settled(): Promise<void> {
  await Promise.resolve();
}

function createBadge(text = ''): Badge {
  const badge = document.createElement('mx-badge');
  badge.textContent = text;
  document.body.append(badge);
  return badge;
}

function isLarge(badge: Badge): boolean {
  return badge.matches(':state(large)');
}

describe('mx-badge', () => {
  describe('variant', () => {
    it.each([
      ['no text', ''],
      ['only white space', ' \n\t '],
    ])('should be small with %s', async (_, text) => {
      const badge = createBadge(text);
      await settled();

      expect(isLarge(badge)).toBe(false);
    });

    it('should be large with text', async () => {
      const badge = createBadge('3');
      await settled();

      expect(isLarge(badge)).toBe(true);
    });

    it('should be large with text in its markup when it upgrades', () => {
      const container = document.createElement('div');
      document.body.append(container);
      container.innerHTML = '<mx-badge>3</mx-badge>';

      expect(isLarge(container.querySelector('mx-badge')!)).toBe(true);
    });

    it('should be large with text written while it was disconnected', () => {
      const badge = createBadge();
      badge.remove();
      badge.textContent = '3';
      document.body.append(badge);

      expect(isLarge(badge)).toBe(true);
    });

    it('should turn large when its text is set', async () => {
      const badge = createBadge();
      await settled();
      badge.textContent = '3';
      await settled();

      expect(isLarge(badge)).toBe(true);
    });

    it('should turn small when its text is removed', async () => {
      const badge = createBadge('3');
      await settled();
      badge.textContent = '';
      await settled();

      expect(isLarge(badge)).toBe(false);
    });

    it('should turn large when a text node is added', async () => {
      const badge = createBadge();
      await settled();
      badge.append(document.createTextNode('3'));
      await settled();

      expect(isLarge(badge)).toBe(true);
    });

    it("should turn small when its text node's data becomes white space", async () => {
      const badge = createBadge('3');
      await settled();
      (badge.firstChild as Text).data = ' ';
      await settled();

      expect(isLarge(badge)).toBe(false);
    });

    it("should turn large when its text node's data becomes text", async () => {
      const badge = createBadge(' ');
      await settled();
      (badge.firstChild as Text).data = '12';
      await settled();

      expect(isLarge(badge)).toBe(true);
    });

    it('should be large with text in a slotted element', async () => {
      const badge = createBadge();
      const span = document.createElement('span');
      span.textContent = '3';
      badge.append(span);
      await settled();

      expect(isLarge(badge)).toBe(true);
    });

    it('should switch its rendered size with its variant', async () => {
      const badge = createBadge();
      await nextFrame();
      const small = badge.getBoundingClientRect().height;
      badge.textContent = '3';
      await nextFrame();

      expect(badge.getBoundingClientRect().height).toBeGreaterThan(small);
    });
  });

  describe('position', () => {
    it.each([
      ['small', ''],
      ['large', '3'],
    ])('should lay out a %s badge in flow', async (_, text) => {
      const badge = createBadge(text);
      await nextFrame();
      const style = getComputedStyle(badge);

      expect({
        position: style.position,
        inset: [style.top, style.right, style.bottom, style.left],
        transform: style.transform,
        translate: style.translate,
      }).toStrictEqual({
        position: 'static',
        inset: ['auto', 'auto', 'auto', 'auto'],
        transform: 'none',
        translate: 'none',
      });
    });
  });

  describe('text', () => {
    // A box from the cap height to the alphabetic baseline is shorter than
    // 1em in any font. Untrimmed, the slot is the whole line, which the line
    // height sets taller than the font size.
    it("should trim its text's line to the cap height and centre it", async () => {
      const badges = ['3', '999+'].map(createBadge);
      await whenFontsReady();
      await nextFrame();

      expect(
        badges.map((badge) => {
          const slot = badge.shadowRoot!.querySelector('slot')!;
          const box = badge.getBoundingClientRect();
          const line = slot.getBoundingClientRect();

          return {
            text: badge.textContent,
            shorterThanFontSize:
              line.height < parseFloat(getComputedStyle(slot).fontSize),
            gapsDifferBy1pxAtMost:
              Math.abs(line.top - box.top - (box.bottom - line.bottom)) <= 1,
          };
        }),
      ).toStrictEqual([
        { text: '3', shorterThanFontSize: true, gapsDifferBy1pxAtMost: true },
        {
          text: '999+',
          shorterThanFontSize: true,
          gapsDifferBy1pxAtMost: true,
        },
      ]);
    });
  });

  describe('accessibility', () => {
    async function renderInLink(html: string): Promise<HTMLAnchorElement> {
      const link = document.createElement('a');
      link.href = '#inbox';
      link.dataset['testid'] = 'link';
      link.innerHTML = `Inbox ${html}`;
      document.body.append(link);
      await nextFrame();
      return link;
    }

    // WebKit ignores `aria-hidden` on an element of `display: contents`, and
    // reads the hidden text beside the label. The name rows compute the name
    // in page script, which doesn't see that, so this row holds the slot's box.
    // The slot is a flex item of the host, so its `inline` computes to `block`.
    it('should give its slot a box', () => {
      const badge = createBadge('3');
      badge.setAttribute('label', '3 unread');

      expect(
        getComputedStyle(badge.shadowRoot!.querySelector('slot')!).display,
      ).not.toBe('contents');
    });

    it('should read its text after the destination', async () => {
      await renderInLink('<mx-badge>3</mx-badge>');

      await expect
        .element(page.getByTestId('link'))
        .toHaveAccessibleName('Inbox 3');
    });

    it('should read its label in place of its text', async () => {
      await renderInLink('<mx-badge label="3 unread">3</mx-badge>');

      await expect
        .element(page.getByTestId('link'))
        .toHaveAccessibleName('Inbox 3 unread');
    });

    it('should read the label of a small badge', async () => {
      await renderInLink('<mx-badge label="New notification"></mx-badge>');

      await expect
        .element(page.getByTestId('link'))
        .toHaveAccessibleName('Inbox New notification');
    });

    it('should read nothing for a small badge without a label', async () => {
      await renderInLink('<mx-badge></mx-badge>');

      await expect
        .element(page.getByTestId('link'))
        .toHaveAccessibleName('Inbox');
    });

    it('should read its text again once the label is removed', async () => {
      const link = await renderInLink(
        '<mx-badge label="3 unread">3</mx-badge>',
      );
      link.querySelector('mx-badge')!.removeAttribute('label');

      await expect
        .element(page.getByTestId('link'))
        .toHaveAccessibleName('Inbox 3');
    });

    it('should reflect the label property to the attribute', () => {
      const badge = createBadge();
      badge.label = 'New notification';

      expect(badge.getAttribute('label')).toBe('New notification');
    });

    it('should have no role', () => {
      const badge = createBadge('3');

      expect([badge.getAttribute('role'), internals(badge).role]).toStrictEqual(
        [null, null],
      );
    });
  });
});
