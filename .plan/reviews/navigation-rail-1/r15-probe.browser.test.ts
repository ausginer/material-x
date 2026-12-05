// Feature-proof probe for #525 (R15), copied into tests/navigation for its runs
// and removed after: the two R15 rows that seek the width's transition, with
// the rail's style read before `expanded` changes. In Firefox, a rail that has
// had no style computed since it was inserted starts no transition, which the
// rows' fixture leaves it as (reviewer-1).
import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { createRail, widthTransition } from './navigation.fixtures.ts';

async function widths(): Promise<readonly [number, number]> {
  const { values } = await commands.resolveMaterialTokens({
    tokens: [
      'md.comp.nav-rail.collapsed.container.width',
      'md.comp.nav-rail.expanded.container.width.minimum',
    ],
  });
  return [
    Number.parseFloat(
      String(values['md.comp.nav-rail.collapsed.container.width']),
    ),
    Number.parseFloat(
      String(values['md.comp.nav-rail.expanded.container.width.minimum']),
    ),
  ];
}

describe('R15 probe, style read first', () => {
  for (const from of [false, true]) {
    it(`should be between the two widths at a tenth, from expanded ${from}`, async () => {
      const [collapsed, expanded] = await widths();
      const { rail } = await createRail({ expanded: from });
      void getComputedStyle(rail).inlineSize;

      rail.toggleAttribute('expanded', !from);
      const transition = widthTransition(rail);
      transition?.pause();
      if (transition) {
        transition.currentTime =
          Number(transition.effect!.getComputedTiming().duration) / 10;
      }
      const { width } = rail.getBoundingClientRect();

      expect([
        transition != null,
        width > collapsed && width < expanded,
      ]).toEqual([true, true]);
    });
  }
});
