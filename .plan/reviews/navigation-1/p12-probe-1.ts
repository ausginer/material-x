// Feature-proof probe for #515, P12 and P3. Run as tests/navigation/zz-probe.browser.test.ts in packages/material-x
// with MX_TEST_ENGINES=<engine> aube exec just test --silent=false <file>; removed after the runs. Readings:
// checks/p12-readings.txt. Asks where each engine reports the fill's transition, whether the fill moves, what
// reduced motion gives, and how far the horizontal bar's two end spaces differ at 900px.
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { createBar, indicatorOf, anchorOf } from './navigation.fixtures.ts';

function describeAnimations(list: readonly Animation[]): unknown[] {
  return list.map((a) => ({
    type: a.constructor.name,
    property: (a as CSSTransition).transitionProperty,
    target: ((a.effect as KeyframeEffect).target as Element | null)?.className,
    pseudo: (a.effect as KeyframeEffect).pseudoElement,
    playState: a.playState,
    duration: a.effect?.getTiming().duration,
    easing: a.effect?.getTiming().easing,
  }));
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe(`probe ${server.browser}`, () => {
  afterEach(async () => {
    await commands.emulateReducedMotion(false);
  });

  it('P12: where the fill transition is reported, and whether the fill moves', async () => {
    const { items } = await createBar();
    const item = items[1]!;
    const before = getComputedStyle(indicatorOf(item), '::before');
    const scaleBefore = before.scale;
    item.toggleAttribute('selected', true);
    const t0 = {
      scale: getComputedStyle(indicatorOf(item), '::before').scale,
      transition: getComputedStyle(indicatorOf(item), '::before').transition,
      shadowRoot: describeAnimations(item.shadowRoot!.getAnimations()),
      document: describeAnimations(document.getAnimations()),
      indicatorSubtree: describeAnimations(
        indicatorOf(item).getAnimations({ subtree: true }),
      ),
      anchorSubtree: describeAnimations(
        anchorOf(item).getAnimations({ subtree: true }),
      ),
    };
    const samples: string[] = [];
    for (const ms of [30, 60, 120, 400]) {
      // oxlint-disable-next-line no-await-in-loop
      await sleep(
        ms === 30
          ? 30
          : ms - [30, 60, 120, 400][[30, 60, 120, 400].indexOf(ms) - 1]!,
      );
      samples.push(
        `${ms}ms: ${getComputedStyle(indicatorOf(item), '::before').scale}`,
      );
    }
    console.log(
      `PROBE-P12 ${server.browser}`,
      JSON.stringify({ scaleBefore, t0, samples }, null, 1),
    );
    expect(true).toBe(true);
  });

  it('P12 reduced motion: the media query and the fill', async () => {
    await commands.emulateReducedMotion(true);
    const matches = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { items } = await createBar();
    const item = items[1]!;
    item.toggleAttribute('selected', true);
    const style = getComputedStyle(indicatorOf(item), '::before');
    const t0 = {
      matches,
      scale: style.scale,
      transitionProperty: style.transitionProperty,
      transitionDuration: style.transitionDuration,
      shadowRoot: describeAnimations(item.shadowRoot!.getAnimations()),
    };
    await sleep(60);
    const at60 = getComputedStyle(indicatorOf(item), '::before').scale;
    await sleep(400);
    const at460 = getComputedStyle(indicatorOf(item), '::before').scale;
    console.log(
      `PROBE-RM ${server.browser}`,
      JSON.stringify({ t0, at60, at460 }, null, 1),
    );
    expect(true).toBe(true);
  });

  it('P3: the horizontal bar ends at 900px', async () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      // oxlint-disable-next-line no-await-in-loop
      const { bar, items } = await createBar({
        layout: 'horizontal',
        width: 900,
        dir,
      });
      const box = bar.getBoundingClientRect();
      const first = anchorOf(items[0]!).getBoundingClientRect();
      const last = anchorOf(items.at(-1)!).getBoundingClientRect();
      const ends =
        dir === 'ltr'
          ? [first.left - box.left, box.right - last.right]
          : [box.right - first.right, last.left - box.left];
      console.log(
        `PROBE-P3 ${server.browser} ${dir}`,
        JSON.stringify({
          ends,
          diff: ends[0]! - ends[1]!,
          widths: items.map((i) => anchorOf(i).getBoundingClientRect().width),
        }),
      );
      bar.remove();
    }
    expect(true).toBe(true);
  });
});
