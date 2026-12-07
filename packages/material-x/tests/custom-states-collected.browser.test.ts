import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../src/button-group/button-group.ts';
import type Button from '../src/button/button.ts';
import '../src/button/button.ts';
import '../src/text-field/text-field.ts';
import { nextFrame, slotChanged } from './browser.ts';

// #627: WebKit collects an `ElementInternals.states` set that nothing holds,
// and its next `states` is a new set that reads as empty, while the element
// still has its states. Each row keeps only a `WeakRef` to the set, and reads
// a state through material-x's code after the engine could collect it.

/**
 * Allocates and yields until `ref` is empty, or for `bound` rounds in an
 * engine that keeps its target. A target stays alive until the job that
 * read it ends, so each round yields to a new task.
 */
async function collect(ref: WeakRef<object>, bound = 100): Promise<void> {
  for (let round = 0; round < bound && ref.deref(); round += 1) {
    const garbage: object[] = [];

    for (let index = 0; index < 100_000; index += 1) {
      garbage.push({ index });
    }

    // oxlint-disable-next-line no-await-in-loop -- one task a round
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  }
}

describe('custom states after the engine collects their set (#627)', () => {
  it('should read a text field with a value as populated', async () => {
    const field = document.createElement('mx-text-field');
    field.value = 'text';
    document.body.append(field);
    await nextFrame();

    await collect(new WeakRef(internals(field).states));

    expect(field.isPopulated).toBe(true);
  });

  it('should start no ripple when a button disabled by its group is pressed', async () => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<mx-button-group disabled><mx-button>Label</mx-button></mx-button-group>';
    document.body.append(wrapper);
    const button = wrapper.querySelector<Button>('mx-button')!;
    await slotChanged();
    await nextFrame();

    await collect(new WeakRef(internals(button).states));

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
});
