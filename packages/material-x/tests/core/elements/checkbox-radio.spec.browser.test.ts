import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../../src/checkbox/checkbox.ts';
import '../../../src/radio/radio.ts';
import { pixels } from '../../browser.ts';
import {
  CHECKABLE_SPEC_CASES,
  type CheckableSpecCase,
} from './checkbox-radio.spec.fixtures.ts';

/**
 * The drawing that `mx-checkbox` and `mx-radio` share, not the core's: the
 * touch target is the tokenized state-layer box, it is fully rounded, and the
 * glyph is rendered at its icon size: the radio's token, and the checkbox's
 * size given by hand.
 * Component-specific tokens (the checkbox outline and container box, the radio
 * glyph geometry) live in each variant's spec.
 */

/**
 * The checkbox's icon size.
 *
 * source: Figma, the owner's copy of 'Material 3 Design Kit (Community)',
 *   component `check`, 24 × 24, read by the owner, 2026-12-01. The kit's
 *   version is unknown; the file was last edited about 8 months before the
 *   reading. Node not recorded.
 * reviewed: 2026-12-01
 * reason: the store's `md.comp.checkbox.icon.size`, 18dp, is the container's
 *   size, and the `check_small` and `check_indeterminate_small` Material
 *   Symbols are drawn at 24px, overflowing it.
 */
const CHECKBOX_ICON_SIZE = '24px';

function createCheckable(testCase: CheckableSpecCase): HTMLElement {
  const element = document.createElement(testCase.tag);
  document.body.append(element);
  return element;
}

function getIcon(element: HTMLElement, selector: string): HTMLElement {
  const icon = element.shadowRoot!.querySelector<HTMLElement>(selector);

  if (!icon) {
    throw new Error(`Missing icon for selector ${selector}`);
  }

  return icon;
}

async function coreToken(
  testCase: CheckableSpecCase,
  token: string,
): Promise<string> {
  const { values } = await commands.resolveTokenContract({
    contract: testCase.contract,
    state: 'default',
    tokens: [token],
  });

  return String(values[token]!);
}

describe.each(CHECKABLE_SPEC_CASES)(
  '$name core visual contract',
  (testCase) => {
    it('should render the tokenized state-layer size as the touch target', async () => {
      const size = pixels(await coreToken(testCase, 'state-layer.size'));
      const element = createCheckable(testCase);

      const { width, height } = element.getBoundingClientRect();

      expect(width).toBe(size);
      expect(height).toBe(size);
    });

    it('should derive the full state-layer radius from the rendered size', () => {
      const element = createCheckable(testCase);
      const { height } = element.getBoundingClientRect();

      expect(pixels(getComputedStyle(element).borderRadius)).toBe(height / 2);
    });

    it('should render the icon size', async () => {
      const expected =
        testCase.tag === 'mx-checkbox'
          ? CHECKBOX_ICON_SIZE
          : await coreToken(testCase, 'icon.size');
      const element = createCheckable(testCase);

      expect(
        getComputedStyle(getIcon(element, testCase.iconSelector)).fontSize,
      ).toBe(expected);
    });
  },
);
