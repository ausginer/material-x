// Feature-proof probe for #515, P12. Run as tests/navigation/zz-probe.browser.test.ts in packages/material-x with
// MX_TEST_ENGINES=<engine> aube exec just test --silent=false <file>; removed after the runs. Readings:
// checks/p12-readings.txt. Asks whether toggling `selected` right after `createBar` starts the fill's transition,
// with and without the fill's style computed before, and when reduced motion's rule applies.
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { createBar, indicatorOf } from './navigation.fixtures.ts';

function found(item: HTMLElement): boolean {
  return item
    .shadowRoot!.getAnimations()
    .some(
      (a) =>
        a instanceof CSSTransition &&
        a.transitionProperty === 'scale' &&
        (a.effect as KeyframeEffect).pseudoElement === '::before',
    );
}

describe(`probe ${server.browser}`, () => {
  afterEach(async () => {
    await commands.emulateReducedMotion(false);
  });

  it('P12 as the row does it: toggle, then getAnimations', async () => {
    const { items } = await createBar();
    const item = items[1]!;
    item.toggleAttribute('selected', true);
    const a = found(item);
    const scale = getComputedStyle(indicatorOf(item), '::before').scale;
    console.log(
      `PROBE-ROW ${server.browser}`,
      JSON.stringify({ found: a, scaleAfter: scale }),
    );
    expect(true).toBe(true);
  });

  it('P12 with the fill style read before the toggle', async () => {
    const { items } = await createBar();
    const item = items[1]!;
    const before = getComputedStyle(indicatorOf(item), '::before').scale;
    item.toggleAttribute('selected', true);
    console.log(
      `PROBE-PREREAD ${server.browser}`,
      JSON.stringify({ before, found: found(item) }),
    );
    expect(true).toBe(true);
  });

  it('P12 with an extra frame before the toggle', async () => {
    const { items } = await createBar();
    const item = items[1]!;
    await nextFrame();
    item.toggleAttribute('selected', true);
    console.log(
      `PROBE-FRAME ${server.browser}`,
      JSON.stringify({ found: found(item) }),
    );
    expect(true).toBe(true);
  });

  it('reduced motion with two frames after the emulation', async () => {
    await commands.emulateReducedMotion(true);
    await nextFrame();
    await nextFrame();
    const { items } = await createBar();
    const item = items[1]!;
    item.toggleAttribute('selected', true);
    const style = getComputedStyle(indicatorOf(item), '::before');
    console.log(
      `PROBE-RM2 ${server.browser}`,
      JSON.stringify({
        found: found(item),
        scale: style.scale,
        tp: style.transitionProperty,
      }),
    );
    expect(true).toBe(true);
  });

  it('reduced motion with two frames after the bar', async () => {
    await commands.emulateReducedMotion(true);
    const { items } = await createBar();
    await nextFrame();
    await nextFrame();
    const item = items[1]!;
    item.toggleAttribute('selected', true);
    const style = getComputedStyle(indicatorOf(item), '::before');
    console.log(
      `PROBE-RMB ${server.browser}`,
      JSON.stringify({
        found: found(item),
        scale: style.scale,
        tp: style.transitionProperty,
      }),
    );
    expect(true).toBe(true);
  });
});
