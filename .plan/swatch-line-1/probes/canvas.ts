/*
 * Does a canvas give the line's color as the engine draws it? Compares the
 * canvas with the drawn colors of `../checks/copies.txt`, from which the rows
 * take their expected color.
 *
 * node .plan/swatch-line-1/probes/canvas.ts
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import * as playwright from 'playwright';

const text = await readFile(
  resolve(import.meta.dirname, '../checks/copies.txt'),
  'utf8',
);

for (const engine of ['chromium', 'firefox', 'webkit'] as const) {
  const section = text
    .split(new RegExp(`^${engine}$`, 'mu'))[1]!
    .split(/^(?:firefox|webkit)$/mu)[0]!;
  const browser = await playwright[engine].launch(
    engine === 'chromium' ? { channel: 'chromium' } : {},
  );
  const page = await browser.newPage();
  let same = 0;
  const other: string[] = [];

  for (const [, mode, drawn, fill] of section.matchAll(
    /^(light|dark) .*?line [\d.-]+ ([\d,]+), gap .*?fill ([\d,]+),/gmu,
  )) {
    const canvas = await page.evaluate(
      (color) => {
        const context = document.createElement('canvas').getContext('2d')!;
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data.subarray(0, 3)].join();
      },
      `color-mix(in oklab, rgb(${fill}) 90%, ${mode === 'light' ? 'black' : 'white'})`,
    );
    if (canvas === drawn) same += 1;
    else other.push(`${mode} ${fill}: drawn ${drawn}, canvas ${canvas}`);
  }

  console.log(`${engine}: ${same} the same, ${other.length} not`, ...other);
  await browser.close();
}
