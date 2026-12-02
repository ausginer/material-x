import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type LoadingIndicator from '../../src/loading-indicator/loading-indicator.ts';
import '../../src/loading-indicator/loading-indicator.ts';
import { nextFrame } from '../browser.ts';

function createIndicator(
  attributes: Readonly<Record<string, string>> = {},
): LoadingIndicator {
  const indicator = document.createElement('mx-loading-indicator');
  for (const [name, value] of Object.entries(attributes)) {
    indicator.setAttribute(name, value);
  }

  const container = document.createElement('div');
  container.id = 'container';
  container.setAttribute('role', 'group');
  container.append(indicator);
  document.body.append(container);
  return indicator;
}

describe('mx-loading-indicator accessibility', () => {
  describe('internals', () => {
    it('should be a progressbar', () => {
      expect(internals(createIndicator()).role).toBe('progressbar');
    });

    it('should have no value', () => {
      const innards = internals(createIndicator());

      expect({
        now: innards.ariaValueNow,
        min: innards.ariaValueMin,
        max: innards.ariaValueMax,
      }).toStrictEqual({ now: null, min: null, max: null });
    });
  });

  // Only Chromium exposes its accessibility tree to the test.
  describe.runIf(server.browser === 'chromium')('accessibility tree', () => {
    // Chromium updates its tree after layout, so each row reads it two frames
    // later.
    async function readContainer() {
      await nextFrame();
      await nextFrame();
      return await commands.readAccessibilityTree('#container');
    }

    function summary({
      children,
    }: Awaited<ReturnType<typeof readContainer>>): unknown {
      return children.map(({ role, name, value }) => ({ role, name, value }));
    }

    it('should be one progressbar node named by aria-label', async () => {
      createIndicator({ 'aria-label': 'Loading results' });

      expect(summary(await readContainer())).toStrictEqual([
        { role: 'progressbar', name: 'Loading results', value: undefined },
      ]);
    });

    it('should be one progressbar node named by aria-labelledby', async () => {
      const label = document.createElement('span');
      label.id = 'label';
      label.textContent = 'Loading messages';
      label.hidden = true;
      document.body.append(label);
      createIndicator({ 'aria-labelledby': 'label' });

      expect(summary(await readContainer())).toStrictEqual([
        { role: 'progressbar', name: 'Loading messages', value: undefined },
      ]);
    });
  });
});
