import type { Locator, Page } from 'playwright';
import { PNG } from 'pngjs';
import { contrast } from './contrast.ts';

/** Image pixels to a CSS pixel, so that a swatch's line covers whole pixels. */
export const SWATCH_SCALE = 4;

/** The side of a swatch's box, in CSS pixels. */
const BOX = 48;

/** The CSS pixels that a screenshot has around the box. */
const MARGIN = 4;

/** The distance from the box's center to a point between the line and the focus ring. */
const BESIDE = 25;

/** A swatch as it is drawn. A length is in CSS pixels, and a color is `rgb()`. */
export type DrawnSwatch = Readonly<{
  /**
   * The number of connected regions, each of one color. A whole swatch has
   * four, each inside the one before it: the panel, the line, the gap and the
   * middle. The other fields describe such a swatch.
   */
  regions: number;
  /** The colors around the line, inside the focus ring. */
  beside: readonly string[];
  /** The colors in the middle of the line's width, all around. */
  line: readonly string[];
  /** The line's least and greatest width. */
  lineWidths: readonly [number, number];
  /** The colors in the middle of the gap's width, all around. */
  gap: readonly string[];
  /** The gap's least and greatest width. */
  gapWidths: readonly [number, number];
  /**
   * How far the line reaches from the box's center to the left, up, to the
   * right and down.
   */
  reach: readonly number[];
  /** The middle's color beside the check. */
  middle: string;
}>;

/** The distance between two `rgb()` colors. */
function colorDistance(first: string, second: string): number {
  const [a, b] = [first, second].map((color) =>
    color.match(/\d+/gu)!.map(Number),
  ) as [number[], number[]];

  return Math.hypot(...a.map((channel, index) => channel - b[index]!));
}

/** The color that a swatch's line has by `repo:RD-284`, as the engine draws it. */
export function readLineColor(
  page: Page,
  hex: string,
  mode: 'light' | 'dark',
): Promise<string> {
  return page.evaluate(
    (color) => {
      const context = document.createElement('canvas').getContext('2d')!;

      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);

      return `rgb(${[...context.getImageData(0, 0, 1, 1).data.subarray(0, 3)].join(', ')})`;
    },
    `color-mix(in oklab, ${hex} 90%, ${mode === 'light' ? 'black' : 'white'})`,
  );
}

type SwatchImage = Readonly<{
  /** The image's size, in image pixels. */
  width: number;
  height: number;
  /** The center of the swatch's box, in image pixels. */
  centerX: number;
  centerY: number;
  /** The color of a pixel, by its index in the image. */
  colorAt: (pixel: number) => string;
}>;

/** Takes the image of a swatch's box and `MARGIN` around it. */
async function takeSwatch(page: Page, swatch: Locator): Promise<SwatchImage> {
  const { x, y } = (await swatch.boundingBox())!;
  // An engine rounds a clip that isn't at a whole pixel.
  const clip = {
    x: Math.floor(x) - MARGIN,
    y: Math.floor(y) - MARGIN,
    width: BOX + 2 * MARGIN + 1,
    height: BOX + 2 * MARGIN + 1,
  };
  const { data, width, height } = PNG.sync.read(
    await page.screenshot({ clip }),
  );

  return {
    width,
    height,
    centerX: (x - clip.x + BOX / 2) * SWATCH_SCALE,
    centerY: (y - clip.y + BOX / 2) * SWATCH_SCALE,
    colorAt: (pixel) =>
      `rgb(${[...data.subarray(pixel * 4, pixel * 4 + 3)].join(', ')})`,
  };
}

/**
 * Reads each color that a swatch has inside the focus ring and outside the
 * check's box, on a page whose `deviceScaleFactor` is `SWATCH_SCALE`. A pixel
 * counts when the four beside it have its color, so the mixed colors of an edge
 * don't.
 */
export async function readFlatColors(
  page: Page,
  swatch: Locator,
): Promise<ReadonlySet<string>> {
  const { width, height, centerX, centerY, colorAt } = await takeSwatch(
    page,
    swatch,
  );
  const colors = new Set<string>();

  for (let pixel = 0; pixel < width * height; pixel++) {
    const right = ((pixel % width) + 0.5 - centerX) / SWATCH_SCALE;
    const down = (Math.floor(pixel / width) + 0.5 - centerY) / SWATCH_SCALE;

    if (
      Math.hypot(right, down) <= BESIDE &&
      Math.max(Math.abs(right), Math.abs(down)) > 10
    ) {
      const color = colorAt(pixel);

      if (
        [pixel - 1, pixel + 1, pixel - width, pixel + width].every(
          (next) => colorAt(next) === color,
        )
      ) {
        colors.add(color);
      }
    }
  }

  return colors;
}

/** Reads a swatch on a page whose `deviceScaleFactor` is `SWATCH_SCALE`. */
export async function readSwatch(
  page: Page,
  swatch: Locator,
): Promise<DrawnSwatch> {
  const { width, height, centerX, centerY, colorAt } = await takeSwatch(
    page,
    swatch,
  );
  /** The pixel at a distance from the center, in CSS pixels. */
  const pixelAt = (right: number, down: number): number =>
    Math.floor(centerY + down * SWATCH_SCALE) * width +
    Math.floor(centerX + right * SWATCH_SCALE);
  const neighborsOf = (pixel: number): readonly number[] => [
    pixel - 1,
    pixel + 1,
    pixel - width,
    pixel + width,
  ];
  const panel = colorAt(0);
  // The corner of the check's box, which the check leaves empty.
  const middle = colorAt(pixelAt(-10, -10));
  // Whether a pixel belongs to the panel or the gap. One on an edge mixes two
  // colors and belongs to the nearer one. The check's box is the middle's, and
  // what is farther out than `BESIDE`, such as the focus ring, the panel's.
  const isPanel = Array.from({ length: width * height }, (_, pixel) => {
    const right = ((pixel % width) + 0.5 - centerX) / SWATCH_SCALE;
    const down = (Math.floor(pixel / width) + 0.5 - centerY) / SWATCH_SCALE;

    if (Math.hypot(right, down) > BESIDE) {
      return true;
    }

    const color = colorAt(pixel);

    return (
      Math.max(Math.abs(right), Math.abs(down)) > 10 &&
      colorDistance(color, panel) < colorDistance(color, middle)
    );
  });
  // Each pixel's region, numbered from the top, so a region inside another one
  // has a higher number.
  const regionOf = new Int32Array(isPanel.length).fill(-1);
  let regions = 0;
  /** Gives `start` and every pixel that is connected to it the next region. */
  const markRegion = (start: number): void => {
    const pixels = [start];

    regionOf[start] = regions;

    // The loop also visits the pixels that it adds.
    for (const pixel of pixels) {
      for (const next of neighborsOf(pixel)) {
        if (regionOf[next] === -1 && isPanel[next] === isPanel[start]) {
          regionOf[next] = regions;
          pixels.push(next);
        }
      }
    }

    regions += 1;
  };

  for (const start of isPanel.keys()) {
    if (regionOf[start] === -1) {
      markRegion(start);
    }
  }

  // The offsets to the pixels up to 4px away, which is farther than a line or a
  // gap is wide, the nearest first.
  const range = 4 * SWATCH_SCALE;
  const offsets = Array.from({ length: (2 * range + 1) ** 2 }, (_, index) => {
    const right = (index % (2 * range + 1)) - range;
    const down = Math.floor(index / (2 * range + 1)) - range;

    return { right, down, length: Math.hypot(right, down) };
  }).sort((a, b) => a.length - b.length);
  /**
   * The widths of a region, and the colors in the middle of them: from each
   * pixel on its outer edge to the nearest pixel of the region inside it.
   */
  const readBand = (
    region: number,
  ): Readonly<{ widths: [number, number]; colors: string[] }> => {
    const widths: number[] = [];
    const colors = new Set<string>();

    for (const [pixel, own] of regionOf.entries()) {
      if (
        own === region &&
        neighborsOf(pixel).some((next) => regionOf[next] === region - 1)
      ) {
        const nearest = offsets.find(
          ({ right, down }) =>
            regionOf[pixel + down * width + right] === region + 1,
        );

        widths.push(nearest ? nearest.length / SWATCH_SCALE : Infinity);

        if (nearest) {
          const { right, down } = nearest;

          colors.add(
            colorAt(
              pixel + Math.round(down / 2) * width + Math.round(right / 2),
            ),
          );
        }
      }
    }

    return {
      widths: [Math.min(...widths), Math.max(...widths)],
      colors: [...colors],
    };
  };

  const line = readBand(1);
  const gap = readBand(2);
  const linePixels = [...regionOf.keys()].filter(
    (pixel) => regionOf[pixel] === 1,
  );
  const columns = linePixels.map((pixel) => pixel % width);
  const rows = linePixels.map((pixel) => Math.floor(pixel / width));

  return {
    regions,
    beside: [
      ...new Set(
        Array.from({ length: 360 }, (_, degree) => {
          const angle = (degree * Math.PI) / 180;

          return colorAt(
            pixelAt(BESIDE * Math.cos(angle), BESIDE * Math.sin(angle)),
          );
        }),
      ),
    ],
    line: line.colors,
    lineWidths: line.widths,
    gap: gap.colors,
    gapWidths: gap.widths,
    reach: [
      centerX - Math.min(...columns),
      centerY - Math.min(...rows),
      Math.max(...columns) + 1 - centerX,
      Math.max(...rows) + 1 - centerY,
    ].map((length) => length / SWATCH_SCALE),
    middle,
  };
}

/**
 * Whether a drawn swatch has the line and the gap of `repo:RD-284` on
 * `panel`. The widths are read to a quarter of a pixel.
 */
export function isWholeSwatch(
  { regions, beside, line, lineWidths, gap, gapWidths }: DrawnSwatch,
  panel: string,
  lineColor: string,
): boolean {
  return (
    regions === 4 &&
    beside.join() === panel &&
    gap.join() === panel &&
    line.join() === lineColor &&
    contrast(lineColor, panel) >= 3 &&
    lineWidths[0] >= 0.75 &&
    lineWidths[1] <= 2.25 &&
    gapWidths[0] >= 0.75 &&
    gapWidths[1] <= 3.25
  );
}
