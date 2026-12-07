// #618's feature proof: each extended FAB's label line height and type, for
// mx-fab and mx-link-fab, each size and each colour. Copied into
// packages/material-x/tests/fab/ only while it runs. Prints a PROBE line.
import { describe, expect, it } from 'vitest';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import { nextFrame } from '../browser.ts';

const TAGS = ['mx-fab', 'mx-link-fab'] as const;
const SIZES = [null, 'medium', 'large'] as const;
const COLORS = [
  [null, false],
  ['primary', false],
  ['secondary', false],
  [null, true],
  ['primary', true],
  ['secondary', true],
] as const;

describe('reviewer probe: extended FAB label type', () => {
  it('reads every form', async () => {
    const rows: string[] = [];
    for (const tag of TAGS) {
      for (const size of SIZES) {
        const seen = new Map<string, string[]>();
        for (const [color, tonal] of COLORS) {
          const fab = document.createElement(tag);
          fab.setAttribute('extended', 'open');
          if (tag === 'mx-link-fab') fab.setAttribute('href', '#compose');
          if (size) fab.setAttribute('size', size);
          if (color) fab.setAttribute('color', color);
          fab.toggleAttribute('tonal', tonal);
          fab.textContent = 'Compose';
          document.body.append(fab);
          await nextFrame();
          const style = getComputedStyle(
            fab.shadowRoot!.querySelector('.label')!,
          );
          const value = `${style.fontSize}/${style.lineHeight} ${style.fontWeight} ${style.letterSpacing} ${style.fontFamily.split(',')[0]}`;
          const name = `${tonal ? 'tonal ' : ''}${color ?? 'default'}`;
          seen.set(value, [...(seen.get(value) ?? []), name]);
          fab.remove();
        }
        rows.push(
          `${tag} ${size ?? 'small'}: ${[...seen].map(([v, n]) => `${v} [${n.join(', ')}]`).join('; ')}`,
        );
      }
    }
    console.log(`PROBE\n${rows.join('\n')}`);
    expect(true).toBe(true);
  });
});
