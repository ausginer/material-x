import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '../../src/button/button.ts';
import type { CardVariant } from '../../src/card/card.ts';
import '../../src/card/link-card.ts';
import type LinkCard from '../../src/card/link-card.ts';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';

const VARIANTS: ReadonlyArray<readonly [string, CardVariant | null]> = [
  ['filled', null],
  ['elevated', 'elevated'],
  ['outlined', 'outlined'],
];

function createFixture(name: string): HTMLDivElement {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  fixture.style.display = 'inline-grid';
  fixture.style.gridTemplateColumns = 'repeat(3, 160px)';
  document.body.append(fixture);
  return fixture;
}

/** A coverage tile: an inert live instance, and the label that names the card. */
function appendTile(
  fixture: HTMLElement,
  variant: CardVariant | null,
): LinkCard {
  const card = document.createElement('mx-link-card');
  card.variant = variant;
  card.href = '#components/buttons';
  card.innerHTML =
    '<div inert style="display: grid; place-items: center; block-size: 56px"><mx-button>Get started</mx-button></div>' +
    '<p style="margin: 8px 0 0; font-size: 14px">Buttons</p>';
  fixture.append(card);
  return card;
}

async function settle(cards: readonly LinkCard[]): Promise<void> {
  await Promise.all(cards.map(settleAnimations));
  await nextFrame();
}

describe('mx-link-card visual regression', () => {
  it('should match the enabled variants', async () => {
    const fixture = createFixture('enabled');
    const cards = VARIANTS.map(([, variant]) => appendTile(fixture, variant));

    await whenFontsReady();
    await settle(cards);

    await expect
      .element(page.getByTestId('enabled'))
      .toMatchScreenshot('link-card-enabled.png');
  });

  it.each(VARIANTS)(
    'should match the hovered %s card',
    async (name, variant) => {
      const fixture = createFixture(`hovered-${name}`);
      const card = appendTile(fixture, variant);

      await whenFontsReady();
      await nextPaint();
      await userEvent.hover(card.shadowRoot!.querySelector('.host')!);
      await settle([card]);

      await expect
        .element(page.getByTestId(`hovered-${name}`))
        .toMatchScreenshot(`link-card-hovered-${name}.png`);
    },
  );

  it.each(VARIANTS)(
    'should match the %s card focused from the keyboard',
    async (name, variant) => {
      const fixture = createFixture(`focused-${name}`);
      const card = appendTile(fixture, variant);

      await whenFontsReady();
      await nextPaint();
      await userEvent.tab();
      await settle([card]);

      await expect
        .element(page.getByTestId(`focused-${name}`))
        .toMatchScreenshot(`link-card-focused-${name}.png`);
    },
  );
});
