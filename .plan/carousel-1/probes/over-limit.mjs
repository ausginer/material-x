/**
 * Where a large item is wider than `largemaxwidth`, and why, by the
 * `measure()` of the carousel's `Arrangement.ts` at `f7e7c6bc5`. It takes the
 * source from git and runs it. No browser is opened.
 *
 * "Bound" is the greatest number of large items that any rule could show which
 * keeps the order of the widths at each width and never lets the number fall.
 *
 * node .plan/carousel-1/probes/over-limit.mjs
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SOURCE = 'packages/material-x/src/carousel/Arrangement.ts';
const LAYOUTS = ['multi-browse', 'hero', 'center-aligned-hero'];
const PADDING = 32;
const STEP = 0.25;
const directory = mkdtempSync(join(tmpdir(), 'carousel-over-limit-'));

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

// The limit alone, and the rule with the order of the widths.
const byLimit = await load('5848d465d');
const measure = await load('f7e7c6bc5');

/** Whether `count` large items are wider than the next item, after rounding. */
function isInOrder(layout, room, count) {
  const small = Math.min(56, Math.max(40, room * 0.15));
  const isMultiBrowse = layout === 'multi-browse';
  const rest = layout === 'hero' ? 1 : 2;
  const share = isMultiBrowse ? 0.5 : 0;
  const free = room - (rest - share) * small - (rest - 1) * 8;
  const large = Math.floor((free - count * 8) / (count + share));
  const left = room - count * large - (count + rest - 1) * 8;
  return large > (isMultiBrowse ? left - small : left / rest);
}

console.log(
  'From 320 to 1300 by 0.25, with 1000 items. "Over": a large item is wider than the limit. "At that width": the fewest that keep to the limit would not be wider than the next item. "At a wider one": they would be, but the bound is lower than their number. "Neither": the bound allows them, or more than are shown.',
);

for (const layout of LAYOUTS) {
  for (const limit of [64, 70, 75, 80, 84, 90, 91, 92, 93, 94, 95, 96, 100]) {
    let bound = Infinity;
    let over = 0;
    let there = 0;
    let wider = 0;
    let neither = 0;
    let least = '';

    for (let width = 4000; width >= 320; width -= STEP) {
      const room = width - PADDING;
      const fewest = byLimit(layout, room, limit, 1000).largeCount;
      let count = fewest;

      while (count > 1 && !isInOrder(layout, room, count)) {
        count -= 1;
      }

      bound = Math.min(bound, count);
      const shown = measure(layout, room, limit, 1000);

      if (width <= 1300 && shown.largeWidth > limit) {
        over += 1;

        if (count < fewest) {
          there += 1;
        } else if (bound < fewest) {
          wider += 1;
        } else {
          neither += 1;
          least = `; such as ${width}px: ${shown.largeCount} x ${shown.largeWidth}, the bound ${bound}`;
        }
      }
    }

    console.log(
      `  ${layout} ${limit}: over ${over}, at that width ${there}, at a wider one ${wider}, neither ${neither}${least}`,
    );
  }
}

console.log(
  '\nWith few items, at the default limits: the widths of the items at the first stop, large / others.',
);

for (const layout of LAYOUTS) {
  const limit = layout === 'multi-browse' ? 200 : 560;

  for (const count of [1, 2, 3, 4, 5, 6]) {
    const shown = [412, 840, 1300].map((width) => {
      const { largeCount, largeWidth, restWidths } = measure(
        layout,
        width - PADDING,
        limit,
        count,
      );
      const rest = restWidths.map((x) => x.toFixed(0)).join(', ') || 'none';
      const mark = largeWidth > limit ? ' (over)' : '';
      return `${width}px: ${largeCount} x ${largeWidth.toFixed(0)} / ${rest}${mark}`;
    });
    console.log(`  ${layout} ${limit}, ${count} items: ${shown.join('; ')}`);
  }
}

console.log(
  '\nWith few items and other widths beside the large one: from 173 to 1300, the limits from 96 on at which a large item is over the limit.',
);

for (const layout of LAYOUTS) {
  const found = [];

  for (const limit of [96, 100, 120, 200, 560]) {
    for (let count = 1; count <= 20; count += 1) {
      for (let width = 173; width <= 1300; width += STEP) {
        const { largeWidth, restWidths } = measure(
          layout,
          width - PADDING,
          limit,
          count,
        );

        if (restWidths.length > 0 && largeWidth > limit) {
          found.push(`${limit}, ${count} items, ${width}px: ${largeWidth}`);
        }
      }
    }
  }

  console.log(
    `  ${layout}: ${found.length}${found.length ? ', such as ' + found[0] : ''}`,
  );
}

rmSync(directory, { recursive: true });
