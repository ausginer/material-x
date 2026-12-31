/*
 * Pictures of the built swatches, in Chromium: each project's popover and
 * Home's bar, light and dark. Run after `just test` or `just projects`, which
 * write `tests/fixture/dist/projects`.
 *
 * node .plan/swatch-line-1/probes/pictures.ts <folder>
 */
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const folder = resolve(process.argv[2]!);
const root = resolve(import.meta.dirname, '../../../packages/site');
const server = await serveSite(resolve(root, 'tests/fixture/dist/projects'));
const browser = await chromium.launch({ channel: 'chromium' });

type Options = Readonly<{
  path: string;
  scale?: number;
  width?: number;
  scheme: 'light' | 'dark';
  isForced?: boolean;
  isFocused?: boolean;
  selector: string;
}>;

async function shoot({
  path,
  scale = 3,
  width = 1280,
  scheme,
  isForced = false,
  isFocused = false,
  selector,
}: Options): Promise<PNG> {
  const page = await browser.newPage({
    deviceScaleFactor: scale,
    viewport: { width, height: 900 },
    colorScheme: scheme,
    forcedColors: isForced ? 'active' : 'none',
  });
  await page.goto(`${server.url}${path}`);
  await page.waitForFunction(
    () =>
      customElements.get('mx-icon-button') &&
      !document.documentElement.hasAttribute('data-fonts'),
  );

  if (selector.startsWith('#picker')) {
    await page.locator('mx-icon-button.palette').click();
  }

  await page.waitForTimeout(700);

  if (isFocused) {
    await page
      .locator(`${selector.split(' ')[0]} .seeds input:checked`)
      .focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(500);
  }

  await page.mouse.move(2, 2);
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  const { x, y, width: w, height: h } = (await target.boundingBox())!;
  const image = PNG.sync.read(
    await page.screenshot({
      clip: {
        x: Math.max(0, x - 12),
        y: Math.max(0, y - 12),
        width: w + 24,
        height: h + 24,
      },
    }),
  );
  await page.context().close();
  return image;
}

/** Puts the images of each row side by side, and the rows below one another. */
function join(rows: ReadonlyArray<readonly PNG[]>): PNG {
  const gap = 12;
  const width = Math.max(
    ...rows.map((row) =>
      row.reduce((sum, image) => sum + image.width + gap, 0),
    ),
  );
  const heights = rows.map(
    (row) => Math.max(...row.map((image) => image.height)) + gap,
  );
  const sheet = new PNG({ width, height: heights.reduce((a, b) => a + b) });
  sheet.data.fill(255);
  let top = 0;

  for (const [index, row] of rows.entries()) {
    let left = 0;

    for (const image of row) {
      PNG.bitblt(image, sheet, 0, 0, image.width, image.height, left, top);
      left += image.width + gap;
    }

    top += heights[index]!;
  }

  return sheet;
}

const projects = ['material-x', 'box-quad', 'drag', 'core'].map(
  (id) => `projects/${id}/`,
);
const sheets: Record<string, Array<PNG[]>> = {
  popover: [],
  bar: [],
  'one-pixel': [],
  forced: [],
};

for (const scheme of ['light', 'dark'] as const) {
  for (const isFocused of [false, true]) {
    const row: PNG[] = [];
    for (const path of projects)
      row.push(
        await shoot({ path, scheme, isFocused, selector: '#picker .seeds' }),
      );
    sheets['popover']!.push(row);
  }

  const small: PNG[] = [];
  for (const path of projects)
    small.push(
      await shoot({ path, scheme, scale: 1, selector: '#picker .seeds' }),
    );
  sheets['one-pixel']!.push(small);

  const bars: PNG[] = [];
  for (const width of [360, 700, 1280])
    bars.push(
      await shoot({ path: '', scheme, width, scale: 1, selector: '.recolor' }),
    );
  sheets['bar']!.push(bars);
  sheets['forced']!.push([
    await shoot({
      path: '',
      scheme,
      isForced: true,
      selector: '.recolor .seeds',
    }),
    await shoot({
      path: 'projects/drag/',
      scheme,
      isForced: true,
      selector: '#picker .seeds',
    }),
  ]);
}

for (const [name, rows] of Object.entries(sheets)) {
  await writeFile(
    resolve(folder, `swatches-${name}.png`),
    PNG.sync.write(join(rows)),
  );
}

await browser.close();
await server.close();
