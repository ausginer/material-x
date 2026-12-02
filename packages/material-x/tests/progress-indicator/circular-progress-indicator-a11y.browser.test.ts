import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type CircularProgressIndicator from '../../src/progress-indicator/circular-progress-indicator.ts';
import '../../src/progress-indicator/circular-progress-indicator.ts';
import { nextFrame } from '../browser.ts';

function createIndicator(
  attributes: Readonly<Record<string, string>> = {},
): CircularProgressIndicator {
  const indicator = document.createElement('mx-circular-progress-indicator');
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

function values(indicator: CircularProgressIndicator): unknown {
  const innards = internals(indicator);

  return {
    now: innards.ariaValueNow,
    min: innards.ariaValueMin,
    max: innards.ariaValueMax,
  };
}

describe('mx-circular-progress-indicator accessibility', () => {
  describe('internals', () => {
    it('should be a progressbar', () => {
      expect(internals(createIndicator()).role).toBe('progressbar');
    });

    it('should have no value while indeterminate', () => {
      expect(values(createIndicator())).toStrictEqual({
        now: null,
        min: null,
        max: null,
      });
    });

    it('should have the value, 0 and 1 while determinate', () => {
      expect(values(createIndicator({ value: '0.4' }))).toStrictEqual({
        now: '0.4',
        min: '0',
        max: '1',
      });
    });

    it('should have the max as its maximum', () => {
      expect(
        values(createIndicator({ value: '30', max: '120' })),
      ).toStrictEqual({ now: '30', min: '0', max: '120' });
    });

    it('should have no value once the value is removed', () => {
      const indicator = createIndicator({ value: '0.4' });
      indicator.removeAttribute('value');

      expect(values(indicator)).toStrictEqual({
        now: null,
        min: null,
        max: null,
      });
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
      return children.map(({ role, name }) => ({ role, name }));
    }

    it('should be one progressbar node named by aria-label', async () => {
      createIndicator({ 'aria-label': 'Uploading photos', value: '0.5' });

      expect(summary(await readContainer())).toStrictEqual([
        { role: 'progressbar', name: 'Uploading photos' },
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
        { role: 'progressbar', name: 'Loading messages' },
      ]);
    });
  });
});
