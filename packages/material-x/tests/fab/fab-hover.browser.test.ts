/**
 * #728: a FAB's elevation on hover is drawn at each frame (`repo:RD-168`
 * properties 1 and 4). The level and its transition are on the native
 * element, which has a box, so Firefox draws the level at each frame, as the
 * other engines do. Nothing reads style between the frames.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { nextFrame, settleAnimations } from '../browser.ts';
import { countDrawnSizes } from '../support/drawn-sizes.ts';

afterEach(async () => {
  await commands.pointerMove(0, 0, 1);
  document.body.replaceChildren();
});

describe.each([
  ['mx-fab', '<mx-fab aria-label="Add"></mx-fab>'],
  ['mx-link-fab', '<mx-link-fab href="#" aria-label="Add"></mx-link-fab>'],
])('#728: %s’s elevation drawn at each frame', (_, html) => {
  it('should draw the elevation level in at least 20 of 40 frames of a hover', async () => {
    await commands.pointerMove(0, 0, 1);
    const template = document.createElement('template');
    template.innerHTML = html;
    const host = template.content.firstElementChild as HTMLElement;
    // A slowed transition.
    host.style.setProperty('--md-fab-unfold-duration', '4000ms');
    // The level is 0 to 5: 40px per level.
    const meter = document.createElement('span');
    meter.style.cssText =
      'display: inline-block; block-size: 1px; inline-size: calc(var(--_level) * 40px)';
    host.append(meter);
    document.body.append(host);
    await nextFrame();
    await settleAnimations(host);
    const rect = host
      .shadowRoot!.querySelector('.host')!
      .getBoundingClientRect();

    const [count] = await countDrawnSizes(
      [meter],
      async () => {
        await commands.pointerMove(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          1,
        );
      },
      40,
    );

    expect(count).toBeGreaterThanOrEqual(20);
  });
});
