/*
 * Are the line and the gap even enough when the line, the gap and the middle
 * are three copies of the shape, scaled from one box? Reads the drawn pixels on
 * a page of each project, in a build that has the pages of
 * `tests/fixture/project-page.astro`, with the copies' style added to it.
 *
 * node .plan/swatch-line-1/probes/copies.ts [chromium|firefox|webkit]
 */
import { resolve } from 'node:path';
import * as playwright from 'playwright';
import { PNG } from 'pngjs';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const engine = process.argv[2] ?? 'chromium';
const SCALE = 8;
const DIST = resolve(
  import.meta.dirname,
  '../../../packages/site/tests/fixture/dist/projects',
);
/** Its id outranks the picker's own sheet, which the page adopts. */
const STYLE = `
#picker .swatch { isolation: isolate; }
#picker .swatch::before, #picker .swatch::after {
  content: ''; grid-area: 1 / 1; z-index: -1;
  inline-size: calc(var(--swatch-size) * 1px); block-size: calc(var(--swatch-size) * 1px);
  clip-path: var(--swatch-shape); rotate: var(--swatch-turn);
}
#picker .swatch::before { scale: 1; background-color: color-mix(in oklab, var(--seed) 90%, light-dark(black, white)); }
#picker .swatch::after { scale: calc((var(--swatch-size) - 3) / var(--swatch-size)); background-color: var(--md-sys-color-surface-container-high); }
#picker .swatch .shape { scale: calc((var(--swatch-size) - 7) / var(--swatch-size)); }
#picker .swatch:has(:checked)::after { rotate: calc(var(--swatch-turn) * 2); }
* { transition: none !important; }`;

const server = await serveSite(DIST);
const browser = await (playwright as any)[engine].launch(
  engine === 'chromium' ? { channel: 'chromium' } : {},
);
const rows: string[] = [];

for (const colorScheme of ['light', 'dark']) {
  for (const id of ['material-x', 'box-quad', 'drag', 'core']) {
    const context = await browser.newContext({
      deviceScaleFactor: SCALE,
      colorScheme,
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(`${server.url}projects/${id}/`);
    await page.locator('mx-icon-button.palette').click();
    await page.waitForFunction(() =>
      document.querySelector('#picker')!.matches(':popover-open'),
    );
    await page.addStyleTag({ content: STYLE });
    await page.waitForTimeout(800);
    await page.mouse.move(2, 2);

    for (const index of [0, 1, 2, 3]) {
      const swatch = page.locator('#picker .swatch').nth(index);
      const { x, y } = await swatch.boundingBox();
      const clip = {
        x: Math.floor(x) - 4,
        y: Math.floor(y) - 4,
        width: 57,
        height: 57,
      };
      const { data, width } = PNG.sync.read(await page.screenshot({ clip }));
      const colorAt = (index: number): number[] => [
        ...data.subarray(index * 4, index * 4 + 3),
      ];
      const distance = (a: readonly number[], b: readonly number[]) =>
        Math.hypot(...a.map((value, channel) => value - b[channel]!));
      const at = (left: number, top: number) =>
        Math.floor(top * SCALE) * width + Math.floor(left * SCALE);
      const [cx, cy] = [x - clip.x + 24, y - clip.y + 24];
      const panel = colorAt(0);
      const fill = colorAt(at(cx - 10, cy - 10));
      // The check's box counts as the middle.
      const isPanel = Array.from({ length: width * width }, (_, index) => {
        const [left, top] = [
          (index % width) / SCALE - cx,
          Math.floor(index / width) / SCALE - cy,
        ];
        const color = colorAt(index);
        return (
          Math.max(Math.abs(left), Math.abs(top)) > 10 &&
          distance(color, panel) < distance(color, fill)
        );
      });
      // The connected regions, from the corner inwards: the panel outside, the line, the gap, the middle.
      const region = new Int8Array(width * width).fill(-1);
      const sizes: number[] = [];
      for (let start = 0; start < region.length; start++) {
        if (region[start] !== -1) continue;
        const stack = [start];
        region[start] = sizes.length;
        let size = 0;
        while (stack.length) {
          const index = stack.pop()!;
          size++;
          for (const next of [
            index - 1,
            index + 1,
            index - width,
            index + width,
          ]) {
            if (
              next >= 0 &&
              next < region.length &&
              Math.abs((next % width) - (index % width)) <= 1 &&
              region[next] === -1 &&
              isPanel[next] === isPanel[start]
            ) {
              region[next] = sizes.length;
              stack.push(next);
            }
          }
        }
        sizes.push(size);
      }
      // The widths of region `from`: from each of its outermost pixels to the nearest pixel of the region inside it.
      const colors: Array<Set<string>> = [new Set(), new Set(), new Set()];
      const widths = (from: number): string => {
        const all: number[] = [];
        for (let index = 0; index < region.length; index++) {
          if (
            region[index] !== from ||
            ![index - 1, index + 1, index - width, index + width].some(
              (next) => region[next] === from - 1,
            )
          )
            continue;
          let nearest = Infinity;
          let middle = 0;
          for (let down = -4 * SCALE; down <= 4 * SCALE; down++)
            for (let right = -4 * SCALE; right <= 4 * SCALE; right++) {
              const length = Math.hypot(down, right);
              if (
                length < nearest &&
                region[index + down * width + right] === from + 1
              ) {
                nearest = length;
                middle =
                  index + Math.round(down / 2) * width + Math.round(right / 2);
              }
            }
          all.push(nearest / SCALE);
          colors[from]!.add(colorAt(middle).join());
        }
        return `${Math.min(...all).toFixed(2)}-${Math.max(...all).toFixed(2)}`;
      };
      let reach = 0;
      region.forEach((name, index) => {
        if (name === 1)
          reach = Math.max(
            reach,
            Math.hypot(
              (index % width) / SCALE - cx,
              Math.floor(index / width) / SCALE - cy,
            ),
          );
      });
      rows.push(
        `${colorScheme} ${id} ${index}${index === 0 ? ' chosen' : ''}: regions ${sizes.length}, line ${widths(1)} ${[...colors[1]!].join(' | ')}, gap ${widths(2)} ${[...colors[2]!].join(' | ')}, panel ${panel}, fill ${fill}, reach ${reach.toFixed(2)}`,
      );
    }
    await context.close();
  }
}
await browser.close();
await server.close();
console.log(`${engine}\n${rows.join('\n')}`);
