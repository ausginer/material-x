/**
 * The widths that `measure()` of the carousel's `Arrangement.ts` gives at
 * `f7e7c6bc5`, against those of `5848d465d`. It takes both from git and runs
 * the source itself. No browser is opened.
 *
 * node .plan/reviews/carousel-1/probes/recheck-4-rule.mjs
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SOURCE = 'packages/material-x/src/carousel/Arrangement.ts';
const LAYOUTS = ['multi-browse', 'hero', 'center-aligned-hero'];
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30, 100];
const LIMITS = [1, 40, 64, 70, 75, 80, 84, 90, 96, 100, 120, 200, 560];
const PADDING = 32;
const directory = mkdtempSync(join(tmpdir(), 'carousel-rule-'));

async function load(revision) {
  const text = execFileSync('git', ['show', revision + ':' + SOURCE], {
    encoding: 'utf8',
  })
    .replace("import { GAP } from './utils.ts';", 'const GAP = 8;')
    .replace(/^import type .*$/mu, 'type ControlledElement = unknown;')
    .replace('function measure(', 'export function measure(');
  const path = join(directory, revision + '.ts');
  writeFileSync(path, text);
  return (await import(path)).measure;
}

const before = await load('5848d465d');
const after = await load('f7e7c6bc5');
const nextOf = ({ restWidths }) => Math.max(...restWidths);

let compared = 0;
let changed = 0;
let greatest = 0;

for (const layout of LAYOUTS) {
  const limit = layout === 'multi-browse' ? 200 : 560;

  for (const count of COUNTS) {
    for (let width = 60; width <= 4000; width += 0.25) {
      const a = before(layout, width - PADDING, limit, count);
      const b = after(layout, width - PADDING, limit, count);
      compared += 1;

      if (
        a.largeCount !== b.largeCount ||
        a.leadingCount !== b.leadingCount ||
        a.restWidths.length !== b.restWidths.length
      ) {
        changed += 1;
      } else {
        greatest = Math.max(
          greatest,
          Math.abs(a.largeWidth - b.largeWidth),
          ...a.restWidths.map((x, i) => Math.abs(x - b.restWidths[i])),
        );
      }
    }
  }
}

console.log(
  'At the default limits, from 60 to 4000 by 0.25, with ' +
    COUNTS.join(', ') +
    ' items: ' +
    compared +
    ' compared, ' +
    changed +
    ' with other numbers of items, greatest difference of a width ' +
    greatest.toExponential(1),
);
console.log(
  '\nFrom 173 to 4000 by 0.25, with the same numbers of items. "Not wider": a large item is no wider than the next one. "Falls": the carousel gets wider and shows fewer large items. "Room": the items do not fill it.',
);

for (const layout of LAYOUTS) {
  for (const limit of LIMITS) {
    let notWider = 0;
    let falls = 0;
    let room = 0;
    let over = 0;

    for (const count of COUNTS) {
      let last = 0;

      for (let width = 173; width <= 4000; width += 0.25) {
        const widths = after(layout, width - PADDING, limit, count);
        const { largeCount, largeWidth, restWidths } = widths;
        const total =
          largeCount * largeWidth +
          restWidths.reduce((sum, x) => sum + x, 0) +
          (largeCount + restWidths.length - 1) * 8;
        room += Math.abs(total - width + PADDING) > 1e-6 ? 1 : 0;
        falls += largeCount < last ? 1 : 0;
        last = largeCount;

        if (restWidths.length > 0) {
          notWider += largeWidth <= nextOf(widths) ? 1 : 0;
          over =
            width <= 1300 && largeWidth > limit
              ? Math.max(over, largeWidth)
              : over;
        }
      }
    }

    console.log(
      `  ${layout} ${limit}: not wider ${notWider}, falls ${falls}, room ${room}, widest over the limit up to 1300: ${over || 'none'}`,
    );
  }
}

console.log(
  '\nWhole widths from 320 to 1300 with 100 items, at which a large item is wider than the limit. "Needed": the fewest that keep to the limit would not be wider than the next item. "Not needed": they would be.',
);

for (const layout of LAYOUTS) {
  for (const limit of [64, 70, 75, 80, 84, 90]) {
    let needed = 0;
    let unneeded = 0;
    let gap = 0;
    let example = '';

    for (let width = 320; width <= 1300; width += 1) {
      const a = before(layout, width - PADDING, limit, 100);
      const b = after(layout, width - PADDING, limit, 100);

      if (b.largeWidth > limit) {
        const difference = a.largeWidth - nextOf(a);
        needed += difference > 0 ? 0 : 1;
        unneeded += difference > 0 ? 1 : 0;

        if (difference > gap) {
          gap = difference;
          example = `; ${width}px: ${a.largeCount} x ${a.largeWidth}, next ${nextOf(a).toFixed(1)}, becomes ${b.largeCount} x ${b.largeWidth}, next ${nextOf(b).toFixed(1)}`;
        }
      }
    }

    console.log(
      `  ${layout} ${limit}: of 981, needed ${needed}, not needed ${unneeded}${example}`,
    );
  }
}

rmSync(directory, { recursive: true });
