// Probe for #472: core's TypeDoc options with one entry point for each
// `files.json` `runtime` entry, and `check.ts` as a plugin. `PROBE_DROP` names
// a runtime entry to leave out, for the mutation run.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const core = new URL('../../../packages/core/', import.meta.url);
const read = (name: string): any =>
  JSON.parse(readFileSync(new URL(name, core), 'utf8'));

const { $schema: _, ...options } = read('typedoc.json');
const { runtime } = read('files.json') as { runtime: string[] };

export default {
  ...options,
  tsconfig: fileURLToPath(new URL('tsconfig.json', core)),
  entryPoints: runtime
    .filter((entry) => entry !== process.env['PROBE_DROP'])
    .map((entry) => fileURLToPath(new URL(`src/${entry}.ts`, core))),
  plugin: [fileURLToPath(new URL('check.ts', import.meta.url))],
};
