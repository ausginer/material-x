// Measures the two figures of Material's date pickers page that show the range
// selector, which are drawn at 2px for each dp. First run
// `aube exec just m3-spec-images components/date-pickers`. Then, from the root:
// node .plan/date-pickers-2/probes/figures.ts
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(
  `${process.cwd()}/packages/material-x/package.json`,
)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();

type Job = {
  name: string;
  /** Rows of pixels from and to, where the extents of a text are read. */
  bands: number[][];
  /** A column, and the rows from and to, where the changes of color are read. */
  columns: number[][];
  /** A column with the surface alone. */
  surface: number;
};

const jobs: Job[] = [
  {
    name: 'specs-16',
    bands: [
      [632, 668],
      [1305, 1342],
    ],
    columns: [
      [640, 230, 480],
      [800, 230, 510],
      [1400, 230, 510],
      [640, 1680, 1840],
      [800, 1680, 1840],
    ],
    surface: 1180,
  },
  {
    name: 'specs-17',
    bands: [
      [732, 768],
      [1308, 1345],
    ],
    columns: [[1100, 1780, 1900]],
    surface: 1700,
  },
];

for (const job of jobs) {
  const bytes = readFileSync(
    `.m3-spec-cache/images/components/date-pickers/${job.name}.png`,
  );
  const readings = await page.evaluate(
    async ({ source, bands, columns, surface }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, image.width, image.height);
      const at = (x: number, y: number) => [
        ...data.slice((y * image.width + x) * 4, (y * image.width + x) * 4 + 3),
      ];
      const result: Array<[string, unknown]> = [
        ['size', [image.width, image.height]],
      ];

      for (const [from, to] of bands) {
        const [, reference] = at(surface, from!);
        const groups: number[][] = [];

        for (let x = 0; x < image.width; x += 1) {
          let isDrawn = false;

          for (let y = from!; y <= to!; y += 1) {
            isDrawn ||= Math.abs(at(x, y)[1]! - reference!) > 60;
          }

          if (isDrawn) {
            const last = groups.at(-1);

            if (last && x - last[1]! <= 14) {
              last[1] = x;
            } else {
              groups.push([x, x]);
            }
          }
        }

        result.push([`rows ${from} to ${to}, drawn from and to`, groups]);
      }

      for (const [x, from, to] of columns) {
        const runs: unknown[] = [];
        let start = from!;
        let previous = at(x!, from!);

        for (let y = from! + 1; y <= to!; y += 1) {
          const color = at(x!, y);

          if (
            y === to ||
            color.some((part, index) => Math.abs(part - previous[index]!) > 5)
          ) {
            runs.push([start, y - 1, previous.join()]);
            start = y;
          }

          previous = color;
        }

        result.push([`column ${x}, each color from and to`, runs]);
      }

      return result;
    },
    { ...job, source: `data:image/png;base64,${bytes.toString('base64')}` },
  );
  console.log(job.name);

  for (const [name, value] of readings) {
    console.log(`  ${name}: ${JSON.stringify(value)}`);
  }
}

await browser.close();
