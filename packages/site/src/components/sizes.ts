/**
 * Each material-x entry's size, as material-x's size check measures it
 * (`repo:RD-172` property 9): `size-limit --json` run in material-x with
 * its own configuration, `.size-limit.ts`, on its build, in Brotli bytes.
 * The build reads nothing from the network (`repo:RD-139` property 8).
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

/** material-x's directory. */
const MATERIAL_X: string = resolve(process.cwd(), '../material-x');

type Row = Readonly<{ name: string; size: number }>;

/** Each row's size in bytes, by the row's name, such as `button/button`. */
export function measureSizes(
  dir: string = MATERIAL_X,
): ReadonlyMap<string, number> {
  const stdout = execFileSync(
    resolve(dir, 'node_modules/.bin/size-limit'),
    ['--json'],
    { cwd: dir, encoding: 'utf8' },
  );

  return new Map(
    (JSON.parse(stdout) as readonly Row[]).map(({ name, size }) => [
      name,
      size,
    ]),
  );
}

/** A size in kB of 1,000 bytes, to one decimal, such as `7.5 kB`. */
export function formatSize(bytes: number): string {
  return `${(bytes / 1000).toFixed(1)} kB`;
}

let sizes: ReadonlyMap<string, number> | undefined;

/** The sizes, measured once per build. */
export function readSizes(): ReadonlyMap<string, number> {
  sizes ??= measureSizes();

  return sizes;
}
