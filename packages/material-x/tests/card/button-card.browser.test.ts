import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
  countClicks,
  createInteractiveCard,
  describeInteractiveCard,
  getNative,
  type InteractiveCardCase,
} from './interactive-card.behavior.ts';

const BUTTON: InteractiveCardCase = {
  tag: 'mx-button-card',
  native: 'button',
  role: 'button',
};

describeInteractiveCard(BUTTON);

describe('mx-button-card', () => {
  it('should be a button of type button', () => {
    const button = getNative(
      createInteractiveCard(BUTTON),
    ) as HTMLButtonElement;

    expect(button.type).toBe('button');
  });

  it.each(['{Enter}', ' '])(
    'should fire one click that reaches the host for %s',
    async (key) => {
      const card = createInteractiveCard(BUTTON);
      const clicks = countClicks(card);
      card.focus();

      await userEvent.keyboard(key);

      expect(clicks()).toBe(1);
    },
  );
});
