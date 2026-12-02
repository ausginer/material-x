import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { wavePath } from '../../src/progress-indicator/styles/linear/wave.ts';

const TEMPLATE = resolve(
  import.meta.dirname,
  '../../src/progress-indicator/linear-progress-indicator.tpl.html',
);

describe('linear-progress-indicator.tpl.html', () => {
  it("should carry the generator's wave in each line", async () => {
    const paths = Array.from(
      (await readFile(TEMPLATE, 'utf8')).matchAll(/\sd="([^"]*)"/gu),
      ([, d]) => d,
    );

    expect(paths).toStrictEqual([wavePath(), wavePath()]);
  });
});
