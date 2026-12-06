import { describe, expect, it } from 'vitest';
import '../../src/button/icon-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/icon/icon.ts';
import { readBothForms, type ParityState } from '../link-form-parity.ts';

const TAGS = ['mx-icon-button', 'mx-link-icon-button'] as const;
const ICON = '<mx-icon aria-hidden="true">download</mx-icon>';

type Attributes = Readonly<Record<string, string>>;

const COLORS: readonly Attributes[] = [
  {},
  { color: 'outlined' },
  { color: 'elevated' },
  { color: 'tonal' },
  { color: 'standard' },
];
const WIDTHS: readonly Attributes[] = [
  {},
  { width: 'wide' },
  { width: 'narrow' },
];
const SIZES: readonly Attributes[] = [
  { size: 'xsmall' },
  {},
  { size: 'medium' },
  { size: 'large' },
  { size: 'xlarge' },
];
const SHAPES: readonly Attributes[] = [{}, { shape: 'square' }];
const STATES: readonly ParityState[] = ['hovered', 'focused', 'pressed'];

type Case = readonly [Attributes, ParityState];

const CASES: readonly Case[] = [
  ...COLORS.flatMap((color) =>
    WIDTHS.map((width): Case => [{ ...color, ...width }, 'rest']),
  ),
  ...SIZES.flatMap((size) =>
    SHAPES.flatMap((shape) =>
      (['rest', 'pressed'] as const).map((state): Case => [
        { ...size, ...shape },
        state,
      ]),
    ),
  ),
  ...COLORS.flatMap((color) => STATES.map((state): Case => [color, state])),
  // The outline's width changes with the size.
  ...SIZES.map((size): Case => [{ ...size, color: 'outlined' }, 'rest']),
  ...COLORS.map((color): Case => [{ ...color, disabled: '' }, 'rest']),
];

describe('mx-link-icon-button drawing', () => {
  it.each(CASES)(
    "should draw mx-icon-button's values with %o, %s",
    async (attributes, state) => {
      const [button, link] = await readBothForms(TAGS, attributes, ICON, state);

      expect(link).toEqual(button);
    },
  );
});
