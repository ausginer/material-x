import { readFile, stat } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { setTimeout } from 'node:timers/promises';

const BASE = '/material-x/';

const TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.woff2': 'font/woff2',
};

export type ServeOptions = Readonly<{
  /**
   * Sends each HTML page in parts, cut at the offsets that this returns for
   * the page's text, with a pause after each part.
   */
  splitPage?: (html: string) => readonly number[];
  /**
   * Serves each HTML page without its `<link rel="expect">`, for a row whose
   * subject is the frames that an engine draws before the whole page has
   * arrived. With the link, an engine that supports it draws none of them.
   */
  isWithoutExpect?: boolean;
  /**
   * The pause's length in ms, or a function that gets the part's index and
   * resolves when the next part may follow. A rejection cuts the page there.
   */
  pause?: number | ((part: number) => Promise<void>);
  /**
   * Gets each path under the base, and its answer waits for the promise that
   * this returns. A rejection makes the file a missing one.
   */
  hold?: (path: string) => Promise<unknown> | undefined;
  /**
   * How long a browser may keep each answer, in seconds, as GitHub Pages says
   * 600. Without it, the server says nothing.
   */
  maxAge?: number;
}>;

export type SiteServer = Readonly<{
  /** The site's address, ending in the base path. */
  url: string;
  /** Each path under the base that the server has served, in order. */
  requests: readonly string[];
  close(): Promise<void>;
}>;

async function resolveFile(root: string, path: string): Promise<string> {
  const file = join(root, normalize(path));

  return (await stat(file)).isDirectory() ? join(file, 'index.html') : file;
}

/**
 * Serves the built site at its base path, as GitHub Pages does: a directory
 * serves its `index.html`, and a missing file serves `404.html` with 404, or
 * nothing when the build has none.
 */
export async function serveSite(
  root: string,
  base: string = BASE,
  { splitPage, isWithoutExpect, pause = 0, hold, maxAge }: ServeOptions = {},
): Promise<SiteServer> {
  const requests: string[] = [];
  const server: Server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');

    if (!pathname.startsWith(base)) {
      response.writeHead(404).end();
      return;
    }

    const path = decodeURIComponent(pathname.slice(base.length));
    requests.push(path);

    void resolveFile(root, path)
      .then(async (file) => {
        await hold?.(path);

        const body = await readFile(file);
        response.writeHead(200, {
          'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
          ...(maxAge !== undefined && { 'cache-control': `max-age=${maxAge}` }),
        });

        if ((!splitPage && !isWithoutExpect) || extname(file) !== '.html') {
          response.end(body);
          return;
        }

        const text = body.toString('utf8');
        const html = isWithoutExpect
          ? text.replace(/<link rel="expect"[^>]*>/u, '')
          : text;
        let start = 0;

        // Each part as soon as it is written, so that the engine parses and
        // draws it before the next one arrives.
        response.socket?.setNoDelay(true);

        for (const [part, end] of [
          ...(splitPage?.(html) ?? []),
          html.length,
        ].entries()) {
          response.write(html.slice(start, end));
          start = end;
          // oxlint-disable-next-line no-await-in-loop -- a pause after each part
          await (typeof pause === 'number' ? setTimeout(pause) : pause(part));
        }

        response.end();
      })
      .catch(async () => {
        // The head of a page in parts says 200, and only a cut connection tells
        // the client that the page isn't whole.
        if (response.headersSent) {
          response.destroy();
          return;
        }

        response
          .writeHead(404, { 'content-type': 'text/html' })
          .end(await readFile(join(root, '404.html')).catch(() => ''));
      });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  return {
    url: `http://127.0.0.1:${port}${base}`,
    requests,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
        // An answer that a row holds for ever keeps its connection.
        server.closeAllConnections();
      }),
  };
}
