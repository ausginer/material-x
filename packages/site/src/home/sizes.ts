/**
 * The sizes that Home shows (`repo:RD-173` property 2), from material-x's size
 * rows.
 */
import { readSizes } from '../components/sizes.ts';

export type HomeSizes = Readonly<{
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

export async function readHomeSizes(): Promise<HomeSizes> {
  const rows = await readSizes();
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
