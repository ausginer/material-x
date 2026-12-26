import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import {
  createServer,
  type InlineConfig,
  type Logger,
  type ViteDevServer,
} from 'vite';
import { viteTraitsPlugin } from '../src/plugin.ts';

/** What a page asks for that loads `/component.ts` through `/main.ts`. */
export const PAGE: readonly string[] = ['/', '/main.ts', '/component.ts'];

/** The URLs that served module `code` imports. */
export function importsOf(code: string): string[] {
  return [...code.matchAll(/ from "([^"]+)"/gu)].map(([, url]) => url!);
}

/** An entry of the dependency optimizer. */
export type Entry = Readonly<{ id: string; file: string; src?: string }>;

/** What the dev server answered, and the errors that it logged. */
export type Served = Readonly<{
  statuses: readonly number[];
  /** The text of the last path. */
  code: string;
  errors: string;
  /** How often the last path was asked for again, for an outdated copy. */
  reloads: number;
  /** The optimizer's entries at the end. */
  entries: readonly Entry[];
}>;

/**
 * Waits until the optimizer of `server` has written its cache.
 * `server.close()` cancels a run of the optimizer and doesn't wait for the
 * files that the run is still writing, so they can appear in a project while
 * the project is removed.
 */
async function optimized({ environments }: ViteDevServer): Promise<void> {
  const optimizer = environments.client.depsOptimizer;
  await optimizer?.scanProcessing;
  const processing = (): ReadonlyArray<Promise<void>> =>
    Object.values(optimizer?.metadata.discovered ?? {}).flatMap(
      (entry) => entry.processing ?? [],
    );
  // A run can find entries that the next run writes.
  while (processing().length > 0) {
    // oxlint-disable-next-line no-await-in-loop
    await Promise.all(processing());
  }
}

/**
 * Starts the HTTP server of `server` and returns its origin. The system chooses
 * the port as the server binds it. For `port: 0`, `server.listen()` finds a free
 * port, releases it and then binds its number, so another process can take the
 * port in between.
 */
async function listen({ httpServer }: ViteDevServer): Promise<string> {
  httpServer!.listen(0, '127.0.0.1');
  await once(httpServer!, 'listening');

  return `http://127.0.0.1:${(httpServer!.address() as AddressInfo).port}`;
}

/**
 * Starts a dev server on `dir` and asks for `paths` in turn, as a page does,
 * and then for the optimizer's copies that the last one imports. The server
 * closes once the optimizer has written its cache, so the next server on `dir`
 * starts with it.
 */
export async function serve(
  dir: string,
  paths: readonly string[],
  config: InlineConfig = {},
): Promise<Served> {
  const errors: string[] = [];
  const ignore = (): void => {};
  const customLogger: Logger = {
    info: ignore,
    warn: ignore,
    warnOnce: ignore,
    error: (message) => {
      errors.push(message);
    },
    clearScreen: ignore,
    hasErrorLogged: () => false,
    hasWarned: false,
  };
  const server = await createServer({
    root: dir,
    configFile: false,
    customLogger,
    plugins: [viteTraitsPlugin()],
    ...config,
  });
  try {
    const origin = await listen(server);
    const ask = async (path: string): Promise<Response> =>
      await fetch(new URL(path, origin), {
        headers: { accept: path === '/' ? 'text/html' : '*/*' },
      });
    const statuses: number[] = [];
    let code = '';
    for (const path of paths) {
      // A page asks for a module once it has the one that imports it.
      // oxlint-disable-next-line no-await-in-loop
      const response = await ask(path);
      statuses.push(response.status);
      // oxlint-disable-next-line no-await-in-loop
      code = await response.text();
    }
    const outdated = async (): Promise<boolean> => {
      const copies = await Promise.all(
        importsOf(code)
          .filter((url) => url.includes('/deps/'))
          .map(ask),
      );

      return copies.some(({ ok }) => !ok);
    };
    let reloads = 0;
    // oxlint-disable-next-line no-await-in-loop
    while (reloads < 5 && (await outdated())) {
      reloads += 1;
      // oxlint-disable-next-line no-await-in-loop
      code = await (await ask(paths.at(-1)!)).text();
    }
    await optimized(server);

    return {
      statuses,
      code,
      errors: errors.join('\n'),
      reloads,
      entries:
        server.environments.client.depsOptimizer?.metadata.depInfoList.filter(
          ({ src }) => src,
        ) ?? [],
    };
  } finally {
    await server.close();
  }
}

/** What module `url` exports in the module runner of a dev server on `dir`. */
export async function loadOnServer(
  dir: string,
  url: string,
  config: InlineConfig = {},
): Promise<Readonly<Record<string, unknown>>> {
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [viteTraitsPlugin()],
    appType: 'custom',
    server: { middlewareMode: true, ws: false },
    ...config,
  });
  try {
    return await server.ssrLoadModule(url);
  } finally {
    await server.close();
  }
}
