// #409's second witness: #405's review probe (`visual-ring-diff.mjs.txt` on
// `material-x/checked-outline-1`), re-run with `repo:RD-89` property 4's
// options and with antialiased pixels excluded. It reads
// `button-switch-variants-chromium-linux.png` at `456dd60a0`, recolours the
// checked outlined switch's ring, `#c2cab2`, to its container, `#2e3227`, right
// of x = 640 as the review's probe does, and counts the mismatched pixels with
// the visual project's comparator, `@blazediff/core` through `@vitest/browser`.
//
//     node .plan/screenshot-aa-1/probes/switch-ring.ts
//
// Run from the repository root.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const COMMIT = '456dd60a0';
const BASELINE =
  'packages/material-x/tests/button/__screenshots__/button.visual.browser.test.ts/button-switch-variants-chromium-linux.png';

const require = createRequire(
  new URL(
    '../../../node_modules/@vitest/browser/package.json',
    import.meta.url,
  ),
);
const { PNG } = require('pngjs') as typeof import('pngjs');
const { diff } = (await import(require.resolve('@blazediff/core'))) as {
  diff: (
    a: Uint8Array,
    b: Uint8Array,
    output: undefined,
    width: number,
    height: number,
    options: Readonly<Record<string, unknown>>,
  ) => number;
};

const image = execFileSync('git', ['show', `${COMMIT}:${BASELINE}`]);
const before = PNG.sync.read(image);
const after = PNG.sync.read(image);
let recoloured = 0;

for (let y = 0; y < after.height; y++) {
  for (let x = 640; x < after.width; x++) {
    const i = (y * after.width + x) * 4;
    const data = after.data;

    if (data[i] === 0xc2 && data[i + 1] === 0xca && data[i + 2] === 0xb2) {
      data[i] = 0x2e;
      data[i + 1] = 0x32;
      data[i + 2] = 0x27;
      recoloured++;
    }
  }
}

const options = {
  threshold: 0.01,
  alpha: 0.1,
  aaColor: [255, 255, 0],
  diffColor: [255, 0, 0],
  diffMask: false,
};
const count = (includeAA: boolean): number =>
  diff(before.data, after.data, undefined, before.width, before.height, {
    ...options,
    includeAA,
  });

console.log(
  `baseline: ${BASELINE} at ${COMMIT}, ${before.width}x${before.height}`,
);
console.log(`ring pixels recoloured: ${recoloured}`);
console.log(
  `mismatched, threshold 0.01, includeAA true (RD-89 property 4): ${count(true)}`,
);
console.log(`mismatched, threshold 0.01, includeAA false: ${count(false)}`);
