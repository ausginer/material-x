import {
  SHAPE_NAMES,
  shapeRadii,
  scaleFactor,
} from '/workspaces/material-x/packages/material-x/src/loading-indicator-proto/geometry.ts';
for (const n of SHAPE_NAMES) {
  const r = shapeRadii(n);
  console.log(
    n.padEnd(13),
    'min',
    Math.min(...r).toFixed(3),
    'max',
    Math.max(...r).toFixed(3),
    'zeros',
    r.filter((x) => x === 0).length,
  );
}
console.log(
  'indeterminate k',
  scaleFactor(SHAPE_NAMES.slice(0, 7)).toFixed(3),
  'determinate k',
  scaleFactor(['Circle', 'SoftBurst']).toFixed(3),
);
