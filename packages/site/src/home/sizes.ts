/**
 * The sizes that Home shows (`repo:RD-173` property 2): material-x's own size
 * rows, measured by size-limit on its build as `just size` measures them.
 */
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

type SizeRow = Readonly<{
  name: string;
  /** In Brotli bytes. */
  size: number;
}>;

export type Sizes = Readonly<{
  /** Every element together, in Brotli bytes. */
  complete: number;
  /** The chart's elements, in order. */
  elements: ReadonlyArray<Readonly<{ element: string; size: number }>>;
}>;

/** The chart's rows, in order. */
const CHART_ROWS = [
  'button/button',
  'button/icon-button',
  'switch/switch',
  'checkbox/checkbox',
  'slider/slider',
  'menu/menu',
  'text-field/text-field',
  'card/card',
];

/** A size in kB of 1,000 bytes, with one decimal. */
export function formatSize(size: number): string {
  return (size / 1000).toFixed(1);
}

export async function readSizes(): Promise<Sizes> {
  // eslint-disable-next-line @typescript-eslint/strict-void-return -- `promisify` takes the callback form as it is
  const { stdout } = await promisify(execFile)(
    'aube',
    ['exec', '--', 'size-limit', '--json'],
    { cwd: resolve(process.cwd(), '../material-x') },
  );
  const rows = new Map(
    (JSON.parse(stdout) as readonly SizeRow[]).map(({ name, size }) => [
      name,
      size,
    ]),
  );
  const sizeOf = (name: string) => {
    const size = rows.get(name);

    if (size === undefined) {
      throw new Error(`material-x's size rows have no ${name}`);
    }

    return size;
  };

  return {
    complete: sizeOf('complete'),
    elements: CHART_ROWS.map((name) => ({
      element: name.split('/')[1]!,
      size: sizeOf(name),
    })),
  };
}
