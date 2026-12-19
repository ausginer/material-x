/**
 * Each material-x entry's size, as material-x's size check measures it
 * (`repo:RD-172` property 9, `repo:RD-173` property 2): `size-limit --json`
 * run in material-x with its own configuration, `.size-limit.ts`, on its
 * build, in Brotli bytes. The component pages and Home read the one run. The
 * build reads nothing from the network (`repo:RD-139` property 8).
 */
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

/** material-x's directory. */
const MATERIAL_X: string = resolve(process.cwd(), '../material-x');

type Row = Readonly<{ name: string; size: number }>;

async function measureSizes(): Promise<ReadonlyMap<string, number>> {
  // eslint-disable-next-line @typescript-eslint/strict-void-return -- `promisify` takes the callback form as it is
  const { stdout } = await promisify(execFile)(
    resolve(MATERIAL_X, 'node_modules/.bin/size-limit'),
    ['--json'],
    { cwd: MATERIAL_X },
  );

  return new Map(
    (JSON.parse(stdout) as readonly Row[]).map(({ name, size }) => [
      name,
      size,
    ]),
  );
}

/** A size in kB of 1,000 bytes, to one decimal and without its unit. */
export function formatSize(bytes: number): string {
  return (bytes / 1000).toFixed(1);
}

let sizes: Promise<ReadonlyMap<string, number>> | undefined;

/**
 * Each row's size in bytes, by the row's name, such as `button/button`,
 * measured once per build.
 */
export function readSizes(): Promise<ReadonlyMap<string, number>> {
  sizes ??= measureSizes();

  return sizes;
}
