// The architect's probe for the amendment of `repo:RD-157` property 10: what
// `RolldownMagicString`'s `generateDecodedMap` gives, which the flattener
// already reads for its lowering and which the expansion's `api` gives for
// the expansion.
//
// It replaces a call, as a call macro does, and prints the decoded map's
// class, whether its `mappings` is an array, what `JSON.stringify` writes of
// it, and what `structuredClone` keeps of its `mappings`.
//
// Run from `packages/macros`:
// node ../../.plan/call-macros-1/probes/decoded-map.ts
import { RolldownMagicString } from 'rolldown';

const magic = new RolldownMagicString('const a = f();\nconst b = 2;\n');
magic.overwrite(10, 13, '(1 + 2)');

const decoded = magic.generateDecodedMap({
  source: 'x.ts',
  hires: true,
  includeContent: true,
});

console.log('class:', Object.getPrototypeOf(decoded)?.constructor?.name);
console.log('mappings is an array:', Array.isArray(decoded.mappings));
console.log('mappings:', JSON.stringify(decoded.mappings));
console.log('JSON.stringify:', JSON.stringify(decoded));
console.log(
  'structuredClone keeps mappings:',
  structuredClone(decoded).mappings !== undefined,
);
