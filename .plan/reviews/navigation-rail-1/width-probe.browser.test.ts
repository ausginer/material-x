// Feature-proof probe for #525, copied into tests/navigation as
// zz-width-probe.browser.test.ts for its runs and removed after. It prints, per
// engine:
// - start: whether setting or removing `expanded` starts the width's
//   transition right after createRail(), after one more frame, and after a
//   read of the rail's computed style (reviewer-1);
// - over-max: the rail's width on each of eight frames after `expanded` is
//   removed, where the page's inline size on mx-navigation-rail[expanded] is
//   480px, past expanded.container.width.maximum (reviewer-3).
import { describe, expect, it } from 'vitest';
import { server } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { createRail, widthTransition } from './navigation.fixtures.ts';

describe('width probe', () => {
  for (const variant of [
    'as the rows',
    'one more frame',
    'style read',
  ] as const) {
    for (const from of [false, true]) {
      it(`start, ${variant}, from expanded ${from}`, async () => {
        const { rail } = await createRail({ expanded: from });
        if (variant === 'one more frame') await nextFrame();
        if (variant === 'style read') void getComputedStyle(rail).inlineSize;
        rail.toggleAttribute('expanded', !from);
        console.log(
          `PROBE ${server.browser} start, ${variant}, from expanded ${from}: transition ${widthTransition(rail) != null}`,
        );
        expect(true).toBe(true);
      });
    }
  }

  it('over-max', async () => {
    const { rail } = await createRail({ expanded: true });
    const style = document.createElement('style');
    style.textContent = 'mx-navigation-rail[expanded] { inline-size: 480px; }';
    document.head.append(style);
    await new Promise((resolve) => setTimeout(resolve, 700));
    const expanded = rail.getBoundingClientRect().width;
    rail.toggleAttribute('expanded', false);
    const frames: number[] = [];
    for (let i = 0; i < 8; i += 1) {
      // oxlint-disable-next-line no-await-in-loop
      await nextFrame();
      frames.push(Math.round(rail.getBoundingClientRect().width));
    }
    style.remove();
    console.log(
      `PROBE ${server.browser} over-max: expanded ${expanded}, then ${frames.join(' ')}`,
    );
    expect(true).toBe(true);
  });
});
