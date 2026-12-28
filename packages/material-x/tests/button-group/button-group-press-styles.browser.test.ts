import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import { nextFrame, settleAnimations } from '../browser.ts';
import { countStyleUpdates } from '../support/style-trace.ts';

/*
 * How often the style is computed while the middle of three buttons starts or
 * ends its press, which moves its own spring and one in each neighbour
 * (`repo:RD-233` property 2).
 */

describe.runIf(server.browser === 'chromium')(
  '#1030: the middle button of three in mx-button-group',
  () => {
    async function createMiddle(): Promise<HTMLElement> {
      document.body.innerHTML = `
        <mx-button-group>
          <mx-button>One</mx-button>
          <mx-button>Two</mx-button>
          <mx-button>Three</mx-button>
        </mx-button-group>
      `;
      await nextFrame();

      return document.querySelectorAll('mx-button')[1]!;
    }

    /** The middle button, held by the pointer, with its springs settled. */
    async function createPressed(): Promise<HTMLElement> {
      const middle = await createMiddle();
      const { left, top, width, height } = middle
        .shadowRoot!.querySelector('.host')!
        .getBoundingClientRect();

      await commands.pointerPress(left + width / 2, top + height / 2);
      onTestFinished(async () => {
        await commands.pointerRelease();
      });
      await settleAnimations(document.body);
      await nextFrame();

      return middle;
    }

    it('should update the style once in the pointerup that releases it', async () => {
      await createPressed();

      expect(
        await countStyleUpdates('pointerup', async () => {
          await commands.pointerRelease();
        }),
      ).toEqual([1]);
    });

    // A press by a key has no ripple, whose style updates aren't the springs'.
    it('should update the style once in the keydown of Space that presses it', async () => {
      const middle = await createMiddle();

      middle.focus();
      await settleAnimations(document.body);
      await nextFrame();
      onTestFinished(async () => {
        await userEvent.keyboard('{/ }');
      });

      expect(
        await countStyleUpdates('keydown', async () => {
          await userEvent.keyboard('{ >}');
        }),
      ).toEqual([1]);
    });

    it('should update the style once when it leaves the document pressed', async () => {
      const middle = await createPressed();

      // The removal of a focused element updates the style once more.
      middle.blur();
      await nextFrame();
      // The listener's removal is then an event of the trace.
      middle.addEventListener('test-remove', () => {
        middle.remove();
      });

      expect(
        await countStyleUpdates('test-remove', () => {
          middle.dispatchEvent(new Event('test-remove'));
        }),
      ).toEqual([1]);
    });
  },
);
