// oxlint-disable no-console
/**
 * Pulls Material 3 spec pages into the copy (`RD-94` properties 1 to 5, 7, 13
 * and 14), then runs the build.
 *
 *   node .scripts/m3-spec/pull.ts [<section or page>] [--report <file>]
 *
 * With no argument it pulls every page under `components/`, `styles/` and
 * `foundations/`. With `components`, `styles` or `foundations` it pulls that
 * section, and with a page's address, such as `components/switch`, that page.
 *
 * Each page is loaded once in Playwright's Chromium, in a fresh context, and
 * the content file that the page requests is taken from its response and
 * converted in memory. No content file is written.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { chromium, type Browser } from 'playwright';
import { buildCopy, loadBuildStore } from './build.ts';
import { ATTRIBUTION, convertPage, type Conversion } from './convert.ts';
import {
  COPY,
  readManifest,
  renderIndex,
  serializeManifest,
  type CopyManifest,
  type ManifestPage,
} from './copy.ts';
import {
  pageFile,
  SITE,
  tabAnchors,
  type SiteMap,
  type SitePage,
} from './links.ts';
import { report, type PullReport } from './report.ts';

export const SECTIONS = ['components', 'styles', 'foundations'] as const;

const CONTENT_FILE = /\/_dsm\/content\/m3\/([^/]+)\/([^/?#]+)$/u;

/** Whether `address` is in the target: the whole scope, a section or a page. */
export function inTarget(address: string, target: string | undefined): boolean {
  const roots = target ? [target] : SECTIONS;
  return roots.some(
    (root) => address === root || address.startsWith(`${root}/`),
  );
}

/** The sitemap's addresses in the target, in its order. */
export function sitemapAddresses(
  xml: string,
  target: string | undefined,
): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/gu)]
    .map((match) => new URL(match[1]!).pathname.replace(/^\/|\/$/gu, ''))
    .filter((address) => inTarget(address, target));
}

/** The `Disallow` rules of `robots.txt` for every user agent. */
export function disallowed(robots: string): (path: string) => boolean {
  const rules: RegExp[] = [];
  let applies = false;
  for (const line of robots.split('\n')) {
    const [field = '', ...rest] = line.replace(/#.*/u, '').split(':');
    const value = rest.join(':').trim();
    if (/^user-agent$/iu.test(field.trim())) {
      applies = value === '*';
    } else if (applies && /^disallow$/iu.test(field.trim()) && value) {
      const pattern = value
        .replace(/[.+?^${}()|[\]\\]/gu, '\\$&')
        .replaceAll('*', '.*')
        .replace(/\\\$$/u, '$');
      rules.push(new RegExp(`^${pattern}`, 'u'));
    }
  }
  return (path) => rules.some((rule) => rule.test(path));
}

export type Loaded = Readonly<{
  url: string;
  release: string;
  contentFile: string;
  content: unknown;
}>;

async function loadPage(
  browser: Browser,
  url: string,
): Promise<Loaded | undefined> {
  // A fresh context per page: no storage, no file access and no binding is
  // shared with the site.
  const context = await browser.newContext({ acceptDownloads: false });
  try {
    const page = await context.newPage();
    // The page's media, fonts and styles aren't needed to request its content.
    await page.route('**/*', (route) =>
      ['image', 'media', 'font', 'stylesheet'].includes(
        route.request().resourceType(),
      )
        ? route.abort()
        : route.continue(),
    );
    const response = page.waitForResponse(
      (candidate) => CONTENT_FILE.test(new URL(candidate.url()).pathname),
      { timeout: 60_000 },
    );
    await page.goto(url);
    const content = await response.catch(() => undefined);
    if (!content) {
      return undefined;
    }
    const [, release, contentFile] = CONTENT_FILE.exec(
      new URL(content.url()).pathname,
    )!;
    return {
      url,
      release: release!,
      contentFile: contentFile!,
      content: await content.json(),
    };
  } finally {
    await context.close();
  }
}

/**
 * A page's address and its tabs' addresses. A page with one visible section
 * is at the address it was loaded from, and a page with more has each tab at
 * its own address under the page's.
 */
export function pageAddress(loadedAddress: string, content: unknown): string {
  const sections =
    (content as { sections?: ReadonlyArray<{ isVisible?: boolean }> })
      .sections ?? [];
  const visible = sections.filter(
    (section) => section.isVisible !== false,
  ).length;
  return visible > 1
    ? loadedAddress.split('/').slice(0, -1).join('/')
    : loadedAddress;
}

export type Source = Readonly<{ address: string; loaded: Loaded }>;

export type LoadedSources = Readonly<{
  sources: readonly Source[];
  /** The addresses whose load requested no content file. */
  noContent: readonly string[];
}>;

/**
 * Loads each address's page, one at a time, and skips the addresses that a
 * loaded page's tabs cover. An address whose load requested no content file is
 * listed, not skipped.
 */
export async function loadSources(
  addresses: readonly string[],
  load: (url: string) => Promise<Loaded | undefined>,
): Promise<LoadedSources> {
  const sources: Source[] = [];
  const noContent: string[] = [];
  const covered = new Set<string>();
  for (const address of addresses) {
    if (covered.has(address)) {
      continue;
    }
    // One page at a time: a page's load names the addresses that the next
    // loads skip, and the site gets one request at a time.
    // oxlint-disable-next-line no-await-in-loop
    const loaded = await load(`${SITE}${address}`);
    if (!loaded) {
      noContent.push(`${SITE}${address}`);
      continue;
    }
    const page = pageAddress(address, loaded.content);
    covered.add(page);
    for (const other of addresses) {
      if (
        other.startsWith(`${page}/`) &&
        pageAddress(other, loaded.content) === page
      ) {
        covered.add(other);
      }
    }
    sources.push({ address: page, loaded });
    console.log(`pulled ${page}`);
  }
  return { sources, noContent };
}

/** The one release that the pull's pages came from; two or more refuse. */
export function oneRelease(sources: readonly Source[]): string | null {
  const releases = Map.groupBy(sources, (source) => source.loaded.release);
  if (releases.size > 1) {
    throw new Error(
      `The pull saw ${releases.size} releases: ${[...releases].map(([release, list]) => `${release} (${list.map((source) => source.address).join(', ')})`).join('; ')}`,
    );
  }
  return [...releases.keys()][0] ?? null;
}

function siteMap(
  manifest: CopyManifest,
  sources: readonly Source[],
  leftOut: ReadonlySet<string>,
): SiteMap {
  const map = new Map<string, SitePage>();
  for (const page of manifest.pages) {
    map.set(page.slug, {
      address: page.address,
      inCopy: !page.leftOut,
      anchors: tabAnchors(page.tabs.map((tab) => tab.name)),
    });
  }
  for (const { address, loaded } of sources) {
    const content = loaded.content as Readonly<{
      slug?: string;
      sections?: ReadonlyArray<
        Readonly<{ name?: string; isVisible?: boolean }>
      >;
    }>;
    map.set(content.slug ?? '', {
      address,
      inCopy: !leftOut.has(address),
      anchors: tabAnchors(
        (content.sections ?? [])
          .filter((section) => section.isVisible !== false)
          .map((section) => section.name ?? ''),
      ),
    });
  }
  return map;
}

/**
 * The parts of a page's Markdown that differ between two of its texts: the
 * text above the first `## ` line, then each tab by its heading. The
 * attribution paragraph is left out of the comparison, because it holds the
 * pull's date and the releases. The first part is named _the page_ when
 * neither text has a tab.
 */
export function changedParts(before: string, after: string): string[] {
  const split = (markdown: string) => {
    const [above = '', ...tabs] = markdown.split(/^(?=## )/mu);
    return {
      above: above
        .split('\n')
        .filter((line) => !line.startsWith(ATTRIBUTION))
        .join('\n'),
      tabs: new Map(
        tabs.map((tab) => [tab.slice(3, tab.indexOf('\n')), tab] as const),
      ),
    };
  };
  const old = split(before);
  const current = split(after);
  const parts: string[] = [];
  if (old.above !== current.above) {
    parts.push(
      old.tabs.size === 0 && current.tabs.size === 0
        ? 'the page'
        : 'the text above the first tab',
    );
  }
  for (const tab of new Set([...old.tabs.keys(), ...current.tabs.keys()])) {
    if (old.tabs.get(tab) !== current.tabs.get(tab)) {
      parts.push(tab);
    }
  }
  return parts;
}

export type PullOptions = Readonly<{
  target?: string;
  date: string;
  copy?: URL;
}>;

/** Pulls the target into the copy, builds it, and returns the report. */
export async function pull({
  target,
  date,
  copy = COPY,
}: PullOptions): Promise<PullReport> {
  const fetchText = async (url: string): Promise<string> => {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`${url}: ${response.status} ${response.statusText}`);
    }
    return await response.text();
  };
  const isDisallowed = disallowed(
    await fetchText(new URL('robots.txt', SITE).href),
  );
  const addresses = sitemapAddresses(
    await fetchText(new URL('sitemap.xml', SITE).href),
    target,
  ).filter((address) => !isDisallowed(`/${address}`));

  const previous = await readManifest(copy);
  const browser = await chromium.launch();
  let loadedSources: LoadedSources;
  try {
    loadedSources = await loadSources(
      addresses,
      async (url) => await loadPage(browser, url),
    );
  } finally {
    await browser.close();
  }
  const { sources, noContent } = loadedSources;
  const release = oneRelease(sources);

  // The first pass finds the pages left out, so that the second links to them
  // at their official addresses.
  const convert = (map: SiteMap): Conversion[] =>
    sources.map(({ address, loaded }) =>
      convertPage(
        {
          address,
          content: loaded.content,
          release: loaded.release,
          pulled: date,
        },
        map,
      ),
    );
  const first = convert(siteMap(previous, sources, new Set()));
  const conversions = convert(
    siteMap(
      previous,
      sources,
      new Set(
        first
          .filter((page) => page.kind === 'left-out')
          .map((page) => page.address),
      ),
    ),
  );

  const pulled = new Map(conversions.map((page) => [page.address, page]));
  const removed = previous.pages.filter(
    (page) => inTarget(page.address, target) && !pulled.has(page.address),
  );
  if (
    target &&
    !SECTIONS.includes(target as (typeof SECTIONS)[number]) &&
    !pulled.has(target)
  ) {
    throw new Error(`${target}: the sitemap names no page at this address`);
  }

  const oldFiles = new Map(
    await Promise.all(
      previous.pages
        .filter((page) => pulled.has(page.address) && !page.leftOut)
        .map(
          async (page) =>
            [
              page.address,
              await readFile(
                new URL(pageFile(page.address), copy),
                'utf8',
              ).catch(() => ''),
            ] as const,
        ),
    ),
  );

  await Promise.all(
    [...removed, ...conversions.filter((page) => page.kind === 'left-out')].map(
      async (page) =>
        await rm(new URL(pageFile(page.address), copy), { force: true }),
    ),
  );
  const pages: ManifestPage[] = previous.pages.filter(
    (page) => !pulled.has(page.address) && !removed.includes(page),
  );
  const files: Array<Readonly<{ address: string; markdown: string }>> = [];
  for (const [i, page] of conversions.entries()) {
    const { loaded } = sources[i]!;
    const entry: ManifestPage = {
      address: page.address,
      slug: page.slug,
      title: page.title,
      release: loaded.release,
      pulled: date,
      contentFile: loaded.contentFile,
      tabs: page.tabs,
      updatedTimestamp: page.updated,
      latestChunkTimestamp: page.latestChunk,
      ...(page.kind === 'left-out' && {
        leftOut: {
          reason: page.reason,
          ...(page.replacement && { replacement: page.replacement }),
        },
      }),
    };
    pages.push(entry);
    if (page.kind === 'page') {
      files.push(page);
    }
  }
  await Promise.all(
    files.map(async ({ address, markdown }) => {
      const file = new URL(pageFile(address), copy);
      await mkdir(new URL('.', file), { recursive: true });
      await writeFile(file, markdown, 'utf8');
    }),
  );

  const manifest: CopyManifest = { ...previous, pages };
  await writeFile(
    new URL('manifest.json', copy),
    serializeManifest(manifest),
    'utf8',
  );
  await writeFile(new URL('index.md', copy), renderIndex(manifest), 'utf8');
  const built = await buildCopy(await loadBuildStore(), { copy });

  const changed = (
    await Promise.all(
      conversions
        .filter((page) => page.kind === 'page' && oldFiles.has(page.address))
        .map(async (page) => ({
          address: page.address,
          parts: changedParts(
            oldFiles.get(page.address)!,
            await readFile(new URL(pageFile(page.address), copy), 'utf8'),
          ),
        })),
    )
  ).filter((page) => page.parts.length > 0);

  return {
    target: target ?? 'the whole scope',
    date,
    release,
    store: built.manifest.store.release,
    previousReleases: [...new Set(previous.pages.map((page) => page.release))],
    added: conversions
      .filter(
        (page) => !previous.pages.some((old) => old.address === page.address),
      )
      .map((page) => page.address),
    removed: removed.map((page) => page.address),
    changed,
    noContent,
    pagesLeftOut: conversions.filter((page) => page.kind === 'left-out'),
    partsLeftOut: conversions.flatMap((page) =>
      page.kind === 'page'
        ? page.leftOut.map((part) => ({ address: page.address, ...part }))
        : [],
    ),
    unruled: conversions.flatMap((page) =>
      page.kind === 'page'
        ? page.unruled.map((signal) => ({ address: page.address, ...signal }))
        : [],
    ),
    hidden: conversions.flatMap((page) =>
      page.kind === 'page' && page.hidden.sections + page.hidden.blocks > 0
        ? [{ address: page.address, ...page.hidden }]
        : [],
    ),
    unknownLinks: conversions.flatMap((page) =>
      page.kind === 'page'
        ? page.unknownLinks.map((href) => ({ address: page.address, href }))
        : [],
    ),
    gaps: built.gaps,
    setsLeftOut: built.leftOut,
  };
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { report: { type: 'string' } },
  });
  const result = await pull({
    target: positionals[0]?.replace(/^\/|\/$/gu, ''),
    date: new Date().toISOString().slice(0, 10),
  });
  const text = report(result);
  console.log(text);
  if (values.report) {
    await writeFile(values.report, text, 'utf8');
  }
}
