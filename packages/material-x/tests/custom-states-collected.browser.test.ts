import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../src/button-group/button-group.ts';
import type Button from '../src/button/button.ts';
import '../src/button/button.ts';
import '../src/text-field/text-field.ts';
import { nextFrame, slotChanged } from './browser.ts';

// #627: WebKit collects an `ElementInternals.states` set that nothing holds,
// and its next `states` is a new set that reads as empty, while the element
// still has its states. Each row keeps only a `WeakRef` to the set, requests
// full collections until the engine could collect it, and reads a state
// through material-x's code. Safari runs through WebDriver, which can't request
// a collection.

/**
 * Requests a full collection a task apart, until `set` is empty or for `bound`
 * rounds in an engine that keeps it. A target stays alive until the job that
 * read it ends, hence the task. `control`, an object that nothing held from
 * before the set was read, is empty after the first collection that could take
 * the set: a row whose control is still there has observed no such collection,
 * and fails rather than reading a set that was never at stake.
 */
async function collect(
  set: WeakRef<object>,
  control: WeakRef<object>,
  bound = 3,
): Promise<void> {
  for (let round = 0; round < bound && set.deref(); round += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one task a round
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    // oxlint-disable-next-line no-await-in-loop -- one collection a round
    await commands.requestGC();
  }

  expect(control.deref()).toBeUndefined();
}

describe.skipIf(server.browser === 'safari')(
  'custom states after the engine collects their set (#627)',
  () => {
    it('should read a text field with a value as populated', async () => {
      const control = new WeakRef({});
      const field = document.createElement('mx-text-field');
      field.value = 'text';
      document.body.append(field);
      await nextFrame();

      await collect(new WeakRef(internals(field).states), control);

      expect(field.isPopulated).toBe(true);
    });

    it('should start no ripple when a button disabled by its group is pressed', async () => {
      const control = new WeakRef({});
      const wrapper = document.createElement('div');
      wrapper.innerHTML =
        '<mx-button-group disabled><mx-button>Label</mx-button></mx-button-group>';
      document.body.append(wrapper);
      const button = wrapper.querySelector<Button>('mx-button')!;
      await slotChanged();
      await nextFrame();

      await collect(new WeakRef(internals(button).states), control);

      const { left, top, width, height } = button
        .shadowRoot!.querySelector('.host')!
        .getBoundingClientRect();

      try {
        await commands.pointerPress(left + width / 2, top + height / 2);
        await nextFrame();

        expect(
          button
            .shadowRoot!.getAnimations()
            .filter(
              (animation) =>
                (animation.effect as KeyframeEffect | null)?.pseudoElement ===
                '::after',
            ),
        ).toHaveLength(0);
      } finally {
        await commands.pointerRelease();
      }
    });
  },
);
