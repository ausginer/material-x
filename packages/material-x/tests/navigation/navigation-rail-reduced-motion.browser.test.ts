/**
 * The rail's reduced motion: with `prefers-reduced-motion: reduce`, the rail
 * changes its width at once.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { createRail, widthTransition } from './navigation.fixtures.ts';

describe.skipIf(server.provider !== 'playwright')(
  'mx-navigation-rail reduced motion',
  () => {
    afterEach(async () => {
      await commands.emulateReducedMotion(false);
    });

    it('should change its width at once with reduced motion', async () => {
      await commands.emulateReducedMotion(true);
      const { values } = await commands.resolveMaterialTokens({
        tokens: ['md.comp.nav-rail.expanded.container.width.minimum'],
      });
      const { rail } = await createRail();

      rail.toggleAttribute('expanded', true);

      expect([
        widthTransition(rail),
        rail.getBoundingClientRect().width,
      ]).toEqual([
        undefined,
        Number.parseFloat(
          String(values['md.comp.nav-rail.expanded.container.width.minimum']),
        ),
      ]);
    });
  },
);
