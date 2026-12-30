/*
 * The site's build serializes each element's upgraded shadow root into the
 * page that the build wrote, as a declarative root (`repo:RD-143` property 2).
 * It serves the built pages, opens each in Chromium at rest, checks that no
 * script changed the page, and writes each open root, each element's custom
 * states as a marker, the registered custom properties, the document's adopted
 * sheets and a rule that holds undefined elements' transitions off into the
 * page's HTML. It imports no material-x module and names no element.
 *
 * Run as `node src/snapshot/snapshot.ts <dist> <base>`; the integration in
 * `integration.ts` runs it at the end of `astro build`. Node runs it rather
 * than Vite, so each function of `page.ts` reaches the page as it is written.
 */
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, relative } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { chromium } from 'playwright';
import {
  checkRest,
  findChanges,
  MARKER,
  record,
  RECORDING,
  serialize,
  type Change,
  type Serialization,
  type Unrest,
} from './page.ts';

/** The width below 840px, so the site's rail is serialized collapsed. */
const VIEWPORT = { width: 800, height: 900 } as const;

/** How long a page may take to define its elements and settle. */
const BOUND = 10_000;

/**
 * Holds every host's transitions off until its element is defined. The parser
 * styles a host at its start tag, before its root's styles, and a transition
 * that the root's `:host` rules declare would run from the host's values
 * without them. A rule of the document outranks a `:host` rule.
 */
export const UNDEFINED_RULE = ':not(:defined){transition:none}';

type Element5 = DefaultTreeAdapterMap['element'];
type Node5 = DefaultTreeAdapterMap['node'];

type PageReport = Readonly<{
  page: string;
  unrest: Unrest;
  changes: readonly Change[];
  serialization: Serialization;
}>;

export type SnapshotOptions = Readonly<{
  /**
   * Lets the pages' requests to other origins through. The build refuses
   * them, and the rows compare the two serializations.
   */
  isNetworkAllowed?: boolean;
}>;

const TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

async function listPages(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true });
  return entries.filter((entry) => entry.endsWith('.html')).sort();
}

/** Serves `dir` at `base`, as GitHub Pages does. */
async function serve(dir: string, base: string) {
  const server = createServer((request, response) => {
    void (async () => {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost');

      if (!pathname.startsWith(base)) {
        response.writeHead(404).end();
        return;
      }

      let file = join(dir, decodeURIComponent(pathname.slice(base.length)));

      try {
        if ((await stat(file)).isDirectory()) {
          file = join(file, 'index.html');
        }

        const body = await readFile(file);
        response
          .writeHead(200, {
            'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
          })
          .end(body);
      } catch {
        response.writeHead(404).end();
      }
    })();
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}${base}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
}

/** The document's elements in tree order, as `querySelectorAll('*')` has them. */
function elementsOf(node: Node5, found: Element5[] = []): Element5[] {
  if ('tagName' in node) {
    found.push(node);
  }

  // A template's content is a fragment of its own, outside the tree.
  if ('childNodes' in node) {
    for (const child of node.childNodes) {
      elementsOf(child, found);
    }
  }

  return found;
}

/**
 * Writes the roots, the markers, the rule on undefined elements with the
 * `@property` rules, and then the document's sheets into `html`.
 */
export function splice(html: string, serialization: Serialization): string {
  const elements = elementsOf(parse(html, { sourceCodeLocationInfo: true }));
  const insertions: Array<readonly [offset: number, text: string]> = [];

  for (const { index, localName, template, states } of serialization.elements) {
    const element = elements[index];
    const location = element?.sourceCodeLocation?.startTag;

    if (element?.tagName !== localName || !location) {
      throw new Error(
        `the page's element ${index} is ${element?.tagName ?? 'missing'}, not ${localName}`,
      );
    }

    if (states) {
      const end = html[location.endOffset - 2] === '/' ? 2 : 1;
      insertions.push([location.endOffset - end, ` ${MARKER}="${states}"`]);
    }

    if (template) {
      insertions.push([location.endOffset, template]);
    }
  }

  const head = elements.find(({ tagName }) => tagName === 'head');
  const end = head?.sourceCodeLocation?.endTag?.startOffset;

  if (end === undefined) {
    throw new Error('the page has no </head>');
  }

  insertions.push([
    end,
    [`${UNDEFINED_RULE}${serialization.properties}`, ...serialization.sheets]
      .map((text) => `<style>${text}</style>`)
      .join(''),
  ]);

  let result = html;

  for (const [offset, text] of insertions.sort((a, b) => b[0] - a[0])) {
    result = result.slice(0, offset) + text + result.slice(offset);
  }

  return result;
}

function describeFailures(report: PageReport): string[] {
  const { page, unrest, changes, serialization } = report;
  return [
    ...unrest.undefinedElements.map((name) => `${name} is still undefined`),
    ...(unrest.focused ? [`${unrest.focused} has the focus`] : []),
    ...unrest.runningAnimations.map((name) => `${name} still runs`),
    ...(unrest.scrolled ? ['the page is scrolled'] : []),
    ...changes.map(({ path, change }) => `${path}: ${change}`),
    ...serialization.failures,
  ].map((failure) => `${page}: ${failure}`);
}

/**
 * Serializes every page of `dir`, and returns each page's HTML as serialized,
 * by its path under `dir`. It writes nothing.
 */
export async function serializePages(
  dir: string,
  base: string,
  { isNetworkAllowed = false }: SnapshotOptions = {},
): Promise<Map<string, string>> {
  const server = await serve(dir, base);
  const { origin } = new URL(server.url);
  const browser = await chromium.launch(
    isNetworkAllowed
      ? {}
      : // No host name resolves, so not even a preconnect leaves the machine.
        { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] },
  );
  const context = await browser.newContext({ viewport: VIEWPORT });
  const pages = new Map<string, string>();
  const failures: string[] = [];

  await context.addInitScript(record, RECORDING);

  if (!isNetworkAllowed) {
    await context.route('**/*', async (route) => {
      await (new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort('blockedbyclient'));
    });
  }

  /** Serializes one page, and keeps it when nothing fails. */
  const serializePage = async (page: string) => {
    const html = await readFile(join(dir, page), 'utf8');

    // A redirect has no elements, and its tab would leave it.
    if (html.includes('http-equiv="refresh"')) {
      return;
    }

    const tab = await context.newPage();

    // In print, a component page displays every section, so an element that
    // takes its state from its size has one (`repo:RD-257`).
    await tab.emulateMedia({ media: 'print' });
    const path = page.replace(/(^|\/)index\.html$/u, '$1');

    await tab.goto(`${server.url}${path}`, { waitUntil: 'load' });

    const unrest = await tab.evaluate(checkRest, BOUND);
    const changes = await tab.evaluate(findChanges, html);
    const serialization = await tab.evaluate(serialize, [
      RECORDING,
      MARKER,
    ] as const);

    await tab.close();

    const pageFailures = describeFailures({
      page,
      unrest,
      changes,
      serialization,
    });

    if (pageFailures.length > 0) {
      failures.push(...pageFailures);
    } else {
      pages.set(page, splice(html, serialization));
    }
  };

  try {
    for (const page of await listPages(dir)) {
      // One page at a time: each waits for its own rest, in one browser.
      // oxlint-disable-next-line no-await-in-loop
      await serializePage(page);
    }
  } finally {
    await browser.close();
    await server.close();
  }

  if (failures.length > 0) {
    throw new Error(`The snapshot failed:\n${failures.join('\n')}`);
  }

  return pages;
}

/**
 * Serializes every page of `dir` and writes them, or, when any page fails,
 * writes none and throws with every failure named.
 */
export async function snapshot(dir: string, base: string): Promise<number> {
  const pages = await serializePages(dir, base);

  await Promise.all(
    pages.entries().map(([page, html]) => writeFile(join(dir, page), html)),
  );

  return pages.size;
}

if (import.meta.main) {
  const [dir = 'dist', base = '/'] = process.argv.slice(2);
  const started = performance.now();
  const count = await snapshot(dir, base);

  process.stdout.write(
    `snapshot: ${count} pages of ${relative(process.cwd(), dir) || '.'} in ${Math.round(performance.now() - started)} ms\n`,
  );
}
