/**
 * Fills the copy's token values from tproc's committed store, offline and in
 * place (`RD-94` property 6). It rewrites only its own parts of a page: the
 * value after each token name, each token module's table between its markers,
 * and the store's release in the attribution. Running it twice changes
 * nothing.
 */
// oxlint-disable no-console
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
// tproc's sources, which its `exports` don't name: the build reads the store
// as tproc's own scripts do.
// eslint-disable-next-line import-x/no-relative-packages
import type { ProcessedTokenValue } from '../../packages/tproc/src/processTokenSet.ts';
// eslint-disable-next-line import-x/no-relative-packages
import type { Manifest } from '../../packages/tproc/src/store/schema.ts';
// eslint-disable-next-line import-x/no-relative-packages
import { loadStore, type Store } from '../../packages/tproc/src/store/Store.ts';
import { MODULE_END, type TokenModule } from './convert.ts';
import {
  COPY,
  readManifest,
  renderIndex,
  serializeManifest,
  sha256,
  type CopyManifest,
} from './copy.ts';
import { pageFile } from './links.ts';

/** What the build reads of the store. */
export type BuildStore = Readonly<{
  release: string | null;
  store: Store;
  toCSSValue: (
    value: NonNullable<ReturnType<Store['select']>>['value'],
  ) => ProcessedTokenValue | null;
}>;

/** A module set name or a component that the store can't give, by page. */
export type Gap = Readonly<{ module: string; name: string }>;

/**
 * What a generated table leaves out (`RD-94` property 14): a whole set, with
 * its signal, or a kept set's deprecated tokens.
 */
export type SetLeftOut = Readonly<{
  module: string;
  set: string;
  tokenSetName: string;
  /** For a set left out: `(baseline)` or `deprecated`. */
  signal?: string;
  /** For a kept set: the deprecated tokens that its table leaves out. */
  tokens?: readonly string[];
}>;

/** The attribution's sentence on the store, whose release the build writes. */
const STORE_RELEASE =
  /(with token values from tproc's store at its release )⟨[^⟩]*⟩/u;

const MODULE =
  /<!-- m3-spec:tokens (\{.*?\}) -->\n[\s\S]*?<!-- \/m3-spec:tokens -->/gu;

/**
 * A token name as the converter writes it: a code span, maybe the text of a
 * link, and the value that the build gave it.
 */
const MENTION =
  /`(md\.(?:sys|comp|ref)\.[a-z\d-]+(?:\.[a-z\d-]+)*)`(\]\(<?[^)>]*>?\))?(?: ⟨store [^⟩]*⟩)?/gu;

function normalizeName(name: string): string {
  return name.replace(/[–—]/gu, '-').replace(/\s+/gu, ' ').trim();
}

function formatValue(value: ProcessedTokenValue | null): string {
  if (value == null) {
    return 'no CSS value';
  }
  if (typeof value === 'object') {
    return Object.entries(value)
      .map(([key, part]) => `${key}: ${formatValue(part)}`)
      .join('; ');
  }
  return String(value);
}

function tokenValue(build: BuildStore, name: string): string {
  const token = build.store.getToken(name);
  if (!token) {
    return 'not a token of the store';
  }
  const selection = build.store.select(token);
  const value = selection
    ? formatValue(build.toCSSValue(selection.value))
    : 'no value in the rendered context';
  return build.store.isTokenDeprecated(token) ? `deprecated, ${value}` : value;
}

/** The signal that leaves a set out of a generated table, if one does. */
function setSignal(displayName: string | undefined): string | undefined {
  if (displayName == null) {
    return undefined;
  }
  if (/\(baseline\)/iu.test(displayName)) {
    return '(baseline)';
  }
  return displayName.startsWith('[Deprecated]') ? 'deprecated' : undefined;
}

/** The store's sets that a module shows, and the names it can't match. */
function moduleSets(
  build: BuildStore,
  module: TokenModule,
): Readonly<{ sets: readonly string[]; gaps: readonly string[] }> {
  if (module.sets) {
    const byName = Map.groupBy(
      build.store.sets.filter((set) => set.displayName),
      (set) => normalizeName(set.displayName!),
    );
    const sets: string[] = [];
    const gaps: string[] = [];
    for (const name of module.sets) {
      const matches = byName.get(normalizeName(name)) ?? [];
      if (matches.length === 1) {
        sets.push(matches[0]!.tokenSetName);
      } else {
        gaps.push(
          `"${name}", which matches ${matches.length} sets of the store`,
        );
      }
    }
    return { sets, gaps };
  }
  const table = build.store.tables.find(
    (entry) =>
      entry.kind === module.type && entry.componentId === module.componentId,
  );
  return table
    ? { sets: table.tokenSetNames, gaps: [] }
    : {
        sets: [],
        gaps: [
          `the ${module.type} table of component ${module.componentId}, which the store's manifest doesn't list`,
        ],
      };
}

function escapeCell(text: string): string {
  return text.replace(/[\\|]/gu, '\\$&');
}

/** A token module's generated table, between its markers. */
function renderModule(
  build: BuildStore,
  module: TokenModule,
  gaps: Gap[],
  leftOut: SetLeftOut[],
): string {
  const { sets, gaps: missing } = moduleSets(build, module);
  const id = `${module.type} ${module.componentId}`;
  gaps.push(...missing.map((name) => ({ module: id, name })));
  const out = [
    `Token values from tproc's store at release ${build.release ?? 'unknown'}, in the rendered context.`,
  ];
  for (const name of missing) {
    out.push('', `Gap: ${name}.`);
  }
  for (const setName of sets) {
    const set = build.store.getSet(setName);
    if (!set) {
      continue;
    }
    // Markdown reads no bold text between marks that touch a space, and a
    // display name can start or end with one.
    const title = `**${escapeCell(set.displayName?.trim() ?? set.tokenSetName)}** (\`${set.tokenSetName}\`)`;
    const signal = setSignal(set.displayName);
    if (signal) {
      leftOut.push({
        module: id,
        set: set.displayName ?? set.tokenSetName,
        tokenSetName: set.tokenSetName,
        signal,
      });
      out.push('', `Left out: ${title}, a set marked ${signal}.`);
      continue;
    }
    const deprecated = set.tokens
      .filter((token) => build.store.isTokenDeprecated(token))
      .map((token) => token.tokenName);
    const rows = set.tokens
      .filter((token) => !build.store.isTokenDeprecated(token))
      .map(
        (token) =>
          `| \`${token.tokenName}\` | ${escapeCell(tokenValue(build, token.tokenName))} |`,
      );
    out.push('', title, '', '| Token | Value |', '| --- | --- |', ...rows);
    if (deprecated.length > 0) {
      leftOut.push({
        module: id,
        set: set.displayName ?? set.tokenSetName,
        tokenSetName: set.tokenSetName,
        tokens: deprecated,
      });
      out.push(
        '',
        `Left out of this table, deprecated: ${deprecated.map((name) => `\`${name}\``).join(', ')}.`,
      );
    }
  }
  return out.join('\n');
}

/** A page's Markdown with the store's values written in its own parts. */
export function buildPage(
  markdown: string,
  build: BuildStore,
): Readonly<{
  markdown: string;
  gaps: readonly Gap[];
  leftOut: readonly SetLeftOut[];
}> {
  const gaps: Gap[] = [];
  const leftOut: SetLeftOut[] = [];
  const release = build.release ?? 'unknown';
  let out = '';
  let last = 0;
  for (const match of markdown.matchAll(MODULE)) {
    out += annotate(markdown.slice(last, match.index), build, release);
    const module = JSON.parse(match[1]!) as TokenModule;
    out += `<!-- m3-spec:tokens ${match[1]} -->\n${renderModule(build, module, gaps, leftOut)}\n${MODULE_END}`;
    last = match.index + match[0].length;
  }
  out += annotate(markdown.slice(last), build, release);
  return { markdown: out, gaps, leftOut };
}

function annotate(text: string, build: BuildStore, release: string): string {
  return text
    .replace(STORE_RELEASE, `$1⟨${release}⟩`)
    .replace(
      MENTION,
      (_, name: string, link = '') =>
        `\`${name}\`${link} ⟨store ${release}: ${tokenValue(build, name)}⟩`,
    );
}

const TOKENS = new URL('../../packages/tproc/tokens/', import.meta.url);

/** tproc's committed store, read offline. */
export async function loadBuildStore(): Promise<BuildStore> {
  const [store, manifest, { toCSSValue }] = await Promise.all([
    loadStore(TOKENS),
    readFile(new URL('manifest.json', TOKENS), 'utf8').then(
      (text) => JSON.parse(text) as Manifest,
    ),
    // eslint-disable-next-line import-x/no-relative-packages
    import('../../packages/tproc/src/processToken.ts'),
  ]);
  return { release: manifest.source.release, store, toCSSValue };
}

export type BuildResult = Readonly<{
  /** The files that the build writes, or would write with `check`. */
  changed: readonly string[];
  gaps: ReadonlyArray<Gap & Readonly<{ page: string }>>;
  leftOut: ReadonlyArray<SetLeftOut & Readonly<{ page: string }>>;
  manifest: CopyManifest;
}>;

/**
 * Builds every page of the copy that the manifest lists, then the manifest and
 * the index. With `check`, it writes nothing and returns what it would change.
 */
export async function buildCopy(
  build: BuildStore,
  {
    check = false,
    copy = COPY,
  }: Readonly<{ check?: boolean; copy?: URL }> = {},
): Promise<BuildResult> {
  const current = await readManifest(copy);
  const changed: string[] = [];
  const write = async (path: string, text: string): Promise<void> => {
    const url = new URL(path, copy);
    const old = await readFile(url, 'utf8').catch(() => undefined);
    if (old !== text) {
      changed.push(path);
      if (!check) {
        await writeFile(url, text, 'utf8');
      }
    }
  };

  const builtPages = await Promise.all(
    current.pages.map(async (page) => {
      if (page.leftOut) {
        return { page, gaps: [], leftOut: [] };
      }
      const path = pageFile(page.address);
      const built = buildPage(
        await readFile(new URL(path, copy), 'utf8'),
        build,
      );
      await write(path, built.markdown);
      return {
        page: { ...page, sha256: sha256(built.markdown) },
        gaps: built.gaps.map((gap) => ({ ...gap, page: page.address })),
        leftOut: built.leftOut.map((set) => ({ ...set, page: page.address })),
      };
    }),
  );
  const pages = builtPages.map((built) => built.page);
  const gaps = builtPages.flatMap((built) => built.gaps);
  const leftOut = builtPages.flatMap((built) => built.leftOut);

  const manifest: CopyManifest = {
    ...current,
    store: { release: build.release },
    pages,
  };
  await write('manifest.json', serializeManifest(manifest));
  await write('index.md', renderIndex(manifest));
  // The pages are written concurrently, so `changed` is sorted for a stable
  // result.
  return { changed: changed.toSorted(), gaps, leftOut, manifest };
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { check: { type: 'boolean' } } });
  const result = await buildCopy(await loadBuildStore(), {
    check: values.check ?? false,
  });
  if (values.check) {
    if (result.changed.length > 0) {
      console.error(
        `The copy differs from what the build writes from the store: ${result.changed.join(', ')}. Run \`just m3-spec-build\`.`,
      );
      process.exitCode = 1;
    } else {
      console.log('The copy matches the store.');
    }
  } else {
    console.log(`Built the copy: ${result.changed.length} files changed`);
  }
}
