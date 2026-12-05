import { describe, expect, it } from 'vitest';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { readBothForms, type ParityState } from '../link-form-parity.ts';

const TAGS = ['mx-fab', 'mx-link-fab'] as const;
const CONTENT = '<mx-icon slot="icon" aria-hidden="true">add</mx-icon>Compose';

type Attributes = Readonly<Record<string, string>>;

const COLORS: readonly Attributes[] = [
  {},
  { color: 'primary' },
  { color: 'secondary' },
  { tonal: '' },
  { color: 'primary', tonal: '' },
  { color: 'secondary', tonal: '' },
];
const SIZES: readonly Attributes[] = [
  {},
  { size: 'medium' },
  { size: 'large' },
];
const EXTENDED: readonly Attributes[] = [
  {},
  { extended: 'closed' },
  { extended: 'open' },
];
const STATES: readonly ParityState[] = ['hovered', 'focused'];

type Case = readonly [Attributes, ParityState];

const CASES: readonly Case[] = [
  ...COLORS.flatMap((color) =>
    (['rest', ...STATES] as const).map((state): Case => [color, state]),
  ),
  ...SIZES.flatMap((size) =>
    EXTENDED.map((extended): Case => [{ ...size, ...extended }, 'rest']),
  ),
  ...EXTENDED.flatMap((extended) =>
    STATES.map((state): Case => [extended, state]),
  ),
];

describe('mx-link-fab drawing', () => {
  it.each(CASES)(
    "should draw mx-fab's values with %o, %s",
    async (attributes, state) => {
      const [button, link] = await readBothForms(
        TAGS,
        attributes,
        CONTENT,
        state,
      );

      expect(link).toEqual(button);
    },
  );
});
