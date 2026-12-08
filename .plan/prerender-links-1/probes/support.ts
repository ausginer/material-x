// The prototype P1's probes share this: a static server for a built site
// under `/material-x/`, the three engines, and a pixel comparison.
import { readFile, stat } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { extname, join } from 'node:path';
import { PNG } from 'pngjs';
import { chromium, firefox, webkit, type BrowserType } from 'playwright';

export const ENGINES: Readonly<Record<string, BrowserType>> = {
  chromium,
  firefox,
  webkit,
};

const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

export type Served = Readonly<{ url: string; close: () => Promise<void> }>;

/**
 * Serves each directory of `mounts` at its path prefix: a built site at
 * `/material-x/`, as the Pages base, by default.
 */
export async function serve(
  dir: string,
  mounts: Readonly<Record<string, string>> = { '/material-x/': dir },
): Promise<Served> {
  const server: Server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url!, 'http://x').pathname);
    const prefix = Object.keys(mounts)
      .sort((a, b) => b.length - a.length)
      .find((mount) => path.startsWith(mount));
    let file = prefix ? join(mounts[prefix]!, path.slice(prefix.length)) : '';

    try {
      if ((await stat(file)).isDirectory()) {
        file = join(file, 'index.html');
      }

      response.writeHead(200, {
        'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      });
      response.end(await readFile(file));
    } catch {
      response.writeHead(404).end();
    }
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as { port: number };

  return {
    url: `http://127.0.0.1:${port}${Object.keys(mounts)[0]}`,
    close: async () =>
      await new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

/**
 * The number of pixels that differ between two PNG images of one size, the
 * box that holds them, and the largest difference in one channel.
 */
export function differingPixels(
  a: Buffer,
  b: Buffer,
  within?: readonly Readonly<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>[],
): string {
  const one = PNG.sync.read(a);
  const two = PNG.sync.read(b);
  const isWithin = (x: number, y: number): boolean =>
    !within ||
    within.some(
      (box) =>
        x >= box.x &&
        x < box.x + box.width &&
        y >= box.y &&
        y < box.y + box.height,
    );

  if (one.width !== two.width || one.height !== two.height) {
    return 'sizes differ';
  }

  let count = 0;
  let delta = 0;
  const box = { x0: Infinity, y0: Infinity, x1: -1, y1: -1 };

  for (let i = 0; i < one.data.length; i += 4) {
    if (
      isWithin((i / 4) % one.width, Math.floor(i / 4 / one.width)) &&
      (one.data[i] !== two.data[i] ||
        one.data[i + 1] !== two.data[i + 1] ||
        one.data[i + 2] !== two.data[i + 2] ||
        one.data[i + 3] !== two.data[i + 3])
    ) {
      count += 1;
      for (let k = 0; k < 4; k += 1) {
        delta = Math.max(delta, Math.abs(one.data[i + k]! - two.data[i + k]!));
      }
      const x = (i / 4) % one.width;
      const y = Math.floor(i / 4 / one.width);
      box.x0 = Math.min(box.x0, x);
      box.y0 = Math.min(box.y0, y);
      box.x1 = Math.max(box.x1, x);
      box.y1 = Math.max(box.y1, y);
    }
  }

  return count === 0
    ? '0'
    : `${count}, in x ${box.x0}–${box.x1}, y ${box.y0}–${box.y1}, largest channel difference ${delta} of 255`;
}
