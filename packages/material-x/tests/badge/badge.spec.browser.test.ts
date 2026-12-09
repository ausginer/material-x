import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type Badge from '../../src/badge/badge.ts';
import '../../src/badge/badge.ts';
import {
  nextFrame,
  pixels,
  resolveComputed,
  whenFontsReady,
} from '../browser.ts';

const CONTRACT = 'badge';

/**
 * The large badge's inline padding on each side of its text.
 *
 * Source: m3.material.io, components/badges/specs, _Measurements_: "Large
 * badge padding between badge and text container 4dp". Reviewed: 2026-12-04.
 * `md.comp.badge` has no padding token, so it can't come from tproc.
 */
const LARGE_PADDING = 4;

/** The longest text Material allows, from components/badges, _Overview_. */
const MAX_TEXT = '999+';

/**
 * Firefox's layout unit, 1/60px, the coarsest of the three engines. An engine
 * rounds the badge's width to its layout unit and gives the text range's width
 * unrounded, so WebKit reads `34.875` for `34.86279296875`. One unit holds that
 * rounding, and a missing padding of 4px still fails.
 */
const LAYOUT_UNIT = 1 / 60;

const LABEL_TEXT_TOKENS = [
  ['fontFamily', 'font-family', 'large.label-text.font'],
  ['fontWeight', 'font-weight', 'large.label-text.weight'],
  ['fontSize', 'font-size', 'large.label-text.size'],
  ['lineHeight', 'line-height', 'large.label-text.line-height'],
  ['letterSpacing', 'letter-spacing', 'large.label-text.tracking'],
] as const;

afterEach(async () => {
  if (server.provider === 'playwright') {
    await commands.emulateForcedColors(false);
  }
});

async function createBadge(
  text = '',
  style: Readonly<Record<string, string>> = {},
  parent: ParentNode = document.body,
): Promise<Badge> {
  const badge = document.createElement('mx-badge');
  badge.textContent = text;
  for (const [property, value] of Object.entries(style)) {
    badge.style.setProperty(property, value);
  }
  parent.append(badge);
  await whenFontsReady();
  await nextFrame();
  return badge;
}

async function resolveTokens(
  ...tokens: readonly string[]
): Promise<Readonly<Record<string, string>>> {
  const { values } = await commands.resolveTokenContract({
    contract: CONTRACT,
    state: 'default',
    tokens,
  });

  return Object.fromEntries(
    Object.entries(values).map(([name, value]) => [name, String(value)]),
  );
}

/** `corner.full`: half of the badge's height, on each corner. */
function fullRadius(height: number): readonly string[] {
  return Array.from({ length: 4 }, () => `${height / 2}px`);
}

function radii(badge: Badge): readonly string[] {
  const style = getComputedStyle(badge);
  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ];
}

function size(badge: Badge): Readonly<{ width: number; height: number }> {
  const { width, height } = badge.getBoundingClientRect();
  return { width, height };
}

/** The number of line boxes that the badge's text takes. */
function lineCount(badge: Badge): number {
  const range = document.createRange();
  range.selectNodeContents(badge);
  return new Set(Array.from(range.getClientRects(), ({ top }) => top)).size;
}

describe('mx-badge visual contract', () => {
  describe('small', () => {
    it('should be a square of the tokenized size', async () => {
      const badge = await createBadge();
      const side = pixels((await resolveTokens('size'))['size']!);

      expect(size(badge)).toStrictEqual({ width: side, height: side });
    });

    it('should have a full radius', async () => {
      const badge = await createBadge();
      const side = pixels((await resolveTokens('size'))['size']!);

      expect(radii(badge)).toStrictEqual(fullRadius(side));
    });

    it('should fill with the tokenized color', async () => {
      const badge = await createBadge();
      const { color } = await resolveTokens('color');

      expect(getComputedStyle(badge).backgroundColor).toBe(
        resolveComputed('background-color', color!),
      );
    });
  });

  describe('large', () => {
    it('should be a square of the tokenized size with one digit', async () => {
      const badge = await createBadge('3');
      const side = pixels((await resolveTokens('large.size'))['large.size']!);

      expect(size(badge)).toStrictEqual({ width: side, height: side });
    });

    it(`should keep the tokenized height with ${MAX_TEXT}`, async () => {
      const badge = await createBadge(MAX_TEXT);
      const side = pixels((await resolveTokens('large.size'))['large.size']!);

      expect(size(badge).height).toBe(side);
    });

    it(`should pad ${MAX_TEXT} by ${LARGE_PADDING}px on each side`, async () => {
      const badge = await createBadge(MAX_TEXT);
      const style = getComputedStyle(badge);

      expect([style.paddingLeft, style.paddingRight]).toStrictEqual([
        `${LARGE_PADDING}px`,
        `${LARGE_PADDING}px`,
      ]);
    });

    it(`should be as wide as ${MAX_TEXT} and its padding`, async () => {
      const badge = await createBadge(MAX_TEXT);
      const range = document.createRange();
      range.selectNodeContents(badge);
      const { width } = size(badge);
      const expected = Math.max(
        pixels((await resolveTokens('large.size'))['large.size']!),
        range.getBoundingClientRect().width + 2 * LARGE_PADDING,
      );

      expect(
        Math.abs(width - expected),
        `width: ${width} against ${expected}`,
      ).toBeLessThanOrEqual(LAYOUT_UNIT);
    });

    it(`should keep ${MAX_TEXT} on one line`, async () => {
      const badge = await createBadge(MAX_TEXT);

      expect(lineCount(badge)).toBe(1);
    });

    it(`should keep ${MAX_TEXT} on one line in a narrow container that breaks words anywhere`, async () => {
      const container = document.createElement('div');
      container.style.inlineSize = '8px';
      container.style.overflowWrap = 'anywhere';
      document.body.append(container);
      const badge = await createBadge(MAX_TEXT);
      container.append(badge);
      await nextFrame();

      expect(lineCount(badge)).toBe(1);
    });

    it(`should not clip ${MAX_TEXT}`, async () => {
      const badge = await createBadge(MAX_TEXT);

      expect(badge.scrollWidth).toBeLessThanOrEqual(badge.clientWidth);
    });

    it('should have a full radius', async () => {
      const badge = await createBadge(MAX_TEXT);
      const side = pixels((await resolveTokens('large.size'))['large.size']!);

      expect(radii(badge)).toStrictEqual(fullRadius(side));
    });

    it('should fill with the tokenized color', async () => {
      const badge = await createBadge('3');
      const values = await resolveTokens('large.color');

      expect(getComputedStyle(badge).backgroundColor).toBe(
        resolveComputed('background-color', values['large.color']!),
      );
    });

    it('should draw its text in the tokenized color', async () => {
      const badge = await createBadge('3');
      const values = await resolveTokens('large.label-text.color');

      expect(getComputedStyle(badge).color).toBe(
        resolveComputed('color', values['large.label-text.color']!),
      );
    });

    it.each(LABEL_TEXT_TOKENS)(
      'should set its text in the tokenized %s',
      async (key, property, token) => {
        // The test page's body font is Roboto, which `large.label-text.font`
        // also names. The container's font differs from each token, so a
        // property that the badge inherits instead of setting fails its row.
        const container = document.createElement('div');
        container.style.font = '400 20px / 30px serif';
        container.style.letterSpacing = '2px';
        document.body.append(container);
        const badge = await createBadge('3', {}, container);
        const values = await resolveTokens(token);

        expect(getComputedStyle(badge)[key]).toBe(
          resolveComputed(property, values[token]!),
        );
      },
    );
  });

  describe('CSS properties', () => {
    it.each([
      ['small', ''],
      ['large', '3'],
    ])('should fill a %s badge with --md-badge-color', async (_, text) => {
      const badge = await createBadge(text, {
        '--md-badge-color': 'rgb(0, 128, 0)',
      });

      expect(getComputedStyle(badge).backgroundColor).toBe('rgb(0, 128, 0)');
    });

    it('should draw the text in --md-badge-label-text-color', async () => {
      const badge = await createBadge('3', {
        '--md-badge-label-text-color': 'rgb(0, 0, 255)',
      });

      expect(getComputedStyle(badge).color).toBe('rgb(0, 0, 255)');
    });
  });

  // Playwright emulates forced colors in Chromium and Firefox, not WebKit.
  describe.skipIf(
    server.browser === 'webkit' || server.provider !== 'playwright',
  )('forced colors', () => {
    it.each([
      ['small', ''],
      ['large', '3'],
    ])('should keep an edge on a %s badge', async (_, text) => {
      await commands.emulateForcedColors(true);
      const badge = await createBadge(text);
      const style = getComputedStyle(badge);

      expect({
        width: pixels(style.outlineWidth) > 0,
        style: style.outlineStyle,
        transparent: style.outlineColor === 'rgba(0, 0, 0, 0)',
      }).toStrictEqual({ width: true, style: 'solid', transparent: false });
    });
  });
});
