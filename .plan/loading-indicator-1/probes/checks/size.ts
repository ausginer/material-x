import { gzipSync, brotliCompressSync } from 'node:zlib';
import {
  SHAPE_NAMES,
  shapeRadii,
  scaleFactor,
  ACTIVE_INDICATOR_SCALE,
} from '/workspaces/material-x/packages/material-x/src/loading-indicator-proto/geometry.ts';
const seq = SHAPE_NAMES.slice(0, 7);
const k = scaleFactor(seq);
for (const n of [240, 120, 90, 72])
  for (const dec of [2, 1]) {
    const frames = [...seq, seq[0]]
      .map((name, i) => {
        const r = shapeRadii(name);
        const pts = Array.from({ length: n }, (_, j) => {
          const idx = Math.round((j * r.length) / n) % r.length;
          const a = (2 * Math.PI * idx) / r.length;
          const u = 100 * k * ACTIVE_INDICATOR_SCALE * r[idx];
          return `${(50 + Math.cos(a) * u).toFixed(dec)}% ${(50 + Math.sin(a) * u).toFixed(dec)}%`;
        });
        return `${((100 * i) / 7).toFixed(3)}%{clip-path:polygon(${pts.join(',')})}`;
      })
      .join('');
    const css = `@keyframes m{${frames}}`;
    console.log(
      `points ${String(n).padStart(3)} decimals ${dec}: raw ${(css.length / 1024).toFixed(1)} KB, gzip ${(gzipSync(css).length / 1024).toFixed(1)} KB, brotli ${(brotliCompressSync(css).length / 1024).toFixed(1)} KB`,
    );
  }
