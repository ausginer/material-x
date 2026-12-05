import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type LinkCard from '../../src/card/link-card.ts';
import {
  createInteractiveCard,
  describeInteractiveCard,
  findRole,
  focusBefore,
  getNative,
  TAB,
  type InteractiveCardCase,
} from './interactive-card.behavior.ts';

const LINK: InteractiveCardCase = {
  tag: 'mx-link-card',
  native: 'a',
  role: 'link',
};

describeInteractiveCard(LINK);

function createLinkCard(): LinkCard {
  return createInteractiveCard(LINK) as LinkCard;
}

afterEach(() => {
  if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
});

describe('mx-link-card', () => {
  describe('href and target', () => {
    it("should set the anchor's href and target from the host's", () => {
      const card = createLinkCard();
      card.href = '/destination';
      card.target = '_blank';
      const anchor = getNative(card) as HTMLAnchorElement;

      expect([anchor.getAttribute('href'), anchor.target]).toEqual([
        '/destination',
        '_blank',
      ]);
    });

    it("should remove the anchor's href and target with the host's", () => {
      const card = createLinkCard();
      card.target = '_blank';
      const anchor = getNative(card) as HTMLAnchorElement;

      card.href = null;
      card.target = null;

      expect([anchor.hasAttribute('href'), anchor.target]).toEqual([false, '']);
    });

    it('should be no tab stop without href', async () => {
      const card = createLinkCard();
      card.removeAttribute('href');
      focusBefore(card);
      const after = document.createElement('button');
      card.parentElement!.after(after);

      await userEvent.keyboard(TAB);

      expect(document.activeElement).toBe(after);
    });
  });

  describe('activation', () => {
    it('should navigate on Enter', async () => {
      const card = createLinkCard();
      card.href = '#link-card-target';
      card.focus();

      await userEvent.keyboard('{Enter}');

      expect(location.hash).toBe('#link-card-target');
    });
  });

  // Only Chromium exposes its accessibility tree to the test.
  describe.runIf(server.browser === 'chromium')('accessibility tree', () => {
    it('should have no link role without href', async () => {
      const card = createLinkCard();
      card.removeAttribute('href');

      expect(
        findRole(await commands.readAccessibilityTree('#fixture'), 'link'),
      ).toBeUndefined();
    });
  });
});
