/**
 * The spec copy that `/material-x/spec/` serves (`repo:RD-162` property 1),
 * read as committed: its `manifest.json`, its `NOTICE` and each page's file
 * under `pages/`. The build reads nothing from the network (`repo:RD-139`
 * property 8).
 *
 * `SITE_SPEC_COPY` names the copy's directory, relative to the site's root,
 * and is the repository's `m3-spec/` by default. The site's rows build a
 * fixture copy through it.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readOpening, readParagraph } from './sentence.ts';

/** The copy's directory, relative to the site's root. */
export const COPY_DIR: string =
  process.env['SITE_SPEC_COPY'] ?? '../../m3-spec';

/** The license that the copy's content is under. */
export const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** The copy's groups, in the order of its index. */
export const GROUPS = ['components', 'foundations', 'styles'] as const;

export type Group = (typeof GROUPS)[number];

export const GROUP_TITLES: Readonly<Record<Group, string>> = {
  components: 'Components',
  foundations: 'Foundations',
  styles: 'Styles',
};

export type Tab = Readonly<{ name: string; url: string }>;

export type SpecPage = Readonly<{
  /** The copy's address, such as `components/navigation-rail`. */
  address: string;
  title: string;
  /** The page's group: the first part of its address. */
  group: Group;
  /** The release of Material's page that the copy holds. */
  release: string;
  tabs: readonly Tab[];
  /** The page's file, an absolute path. */
  file: string;
  /** The count of the page's token tables. */
  tokenTables: number;
  /**
   * What the page is about, as plain text (`repo:RD-240` property 2): the text
   * that it opens with, else the _Components_ page's sentence of the component,
   * else its title.
   */
  sentence: string;
}>;

/**
 * A component of the site: one that the copy's _Components_ page lists and
 * whose page the copy holds (`repo:RD-272` property 1).
 */
export type CopyComponent = Readonly<{
  title: string;
  /** Its address, such as `components/navigation-rail`. */
  address: string;
  /** The page's sentence of the component, as plain text, or `null`. */
  sentence: string | null;
}>;

/**
 * A component that the copy's _Components_ page lists, whose page the copy
 * leaves out, and for which the copy names another component.
 */
export type ReplacedComponent = Readonly<{
  title: string;
  /** The address of the component that the copy names instead. */
  instead: string;
}>;

export type SpecCopy = Readonly<{
  /** The token store's release that the copy's values come from. */
  storeRelease: string;
  /** The copy's `NOTICE`. */
  notice: string;
  /** Each page that the copy holds, in the order of its index. */
  pages: readonly SpecPage[];
  /** The components of the site, in the order of the _Components_ page. */
  components: readonly CopyComponent[];
  /** The components that the copy leaves out for another one, in that order. */
  replaced: readonly ReplacedComponent[];
}>;

type ManifestPage = Readonly<{
  address: string;
  title: string;
  release: string;
  tabs: readonly Tab[];
  /** Absent from a page that the copy leaves out. */
  sha256?: string;
  /** Why the copy leaves the page out, and what it names instead. */
  leftOut?: string | Readonly<{ replacement?: Readonly<{ address: string }> }>;
}>;

type Manifest = Readonly<{
  store: Readonly<{ release: string }>;
  pages: readonly ManifestPage[];
}>;

function groupOf(address: string): Group {
  const [group] = address.split('/');

  if (!GROUPS.includes(group as Group)) {
    throw new Error(`The spec copy's page ${address} is in no group`);
  }

  return group as Group;
}

/** The header row of each token table of a page's text. */
const TOKEN_TABLE = /^\| Token \| Value \|$/gmu;

/**
 * A component's link on the copy's _Components_ page: its page in the copy,
 * `components/<name>.md`, or Material's page,
 * `https://m3.material.io/components/<name>/…`.
 */
const COMPONENT_LINK =
  /^\*\*\[(?<title>[^\]]*)\]\((?:(?<held>components\/[^)#]+)\.md|https:\/\/m3\.material\.io\/(?<official>components\/[^)/#]+))[^)]*\)\*\*$/u;

/**
 * An entry of the copy's _Components_ page. One whose page the copy doesn't
 * hold has the address that its page would have, from Material's address of
 * the page.
 */
type ListedComponent = CopyComponent & Readonly<{ held: boolean }>;

/** Each entry of the copy's _Components_ page. */
function readListedComponents(text: string): ListedComponent[] {
  const components: ListedComponent[] = [];
  const lines = text.split('\n');

  for (const [index, line] of lines.entries()) {
    const link = COMPONENT_LINK.exec(line)?.groups;

    if (link) {
      const next = lines.slice(index + 1).find((each) => each !== '');

      components.push({
        title: link['title']!,
        address: (link['held'] ?? link['official'])!,
        sentence:
          next && !COMPONENT_LINK.test(next) ? readParagraph(next) : null,
        held: link['held'] !== undefined,
      });
    }
  }

  return components;
}

/** Reads the copy in `dir`, relative to the site's root. */
export async function readCopy(dir: string = COPY_DIR): Promise<SpecCopy> {
  const root = resolve(process.cwd(), dir);
  const [manifest, notice] = await Promise.all([
    readFile(resolve(root, 'manifest.json'), 'utf8'),
    readFile(resolve(root, 'NOTICE'), 'utf8'),
  ]);
  const { store, pages } = JSON.parse(manifest) as Manifest;
  // A page that the copy leaves out has no file, and no checksum.
  const held = pages.filter(({ sha256 }) => sha256 !== undefined);
  const texts = await Promise.all(
    held.map(({ address }) =>
      readFile(resolve(root, 'pages', `${address}.md`), 'utf8'),
    ),
  );
  const componentsIndex = held.findIndex(
    ({ address }) => address === 'components',
  );
  const components = readListedComponents(texts[componentsIndex] ?? '');
  const replacements = new Map(
    pages.flatMap(({ address, leftOut }) =>
      typeof leftOut === 'object' && leftOut.replacement
        ? [[address, leftOut.replacement.address]]
        : [],
    ),
  );
  const listed = new Map(
    components.map((component) => [component.address, component]),
  );

  return {
    storeRelease: store.release,
    notice,
    pages: held.map(({ address, title, release, tabs }, index) => ({
      address,
      title,
      group: groupOf(address),
      release,
      tabs,
      file: resolve(root, 'pages', `${address}.md`),
      tokenTables: texts[index]!.match(TOKEN_TABLE)?.length ?? 0,
      sentence:
        readOpening(texts[index]!) ?? listed.get(address)?.sentence ?? title,
    })),
    components: components.filter((component) => component.held),
    replaced: components.flatMap(({ title, address, held: isHeld }) => {
      const instead = replacements.get(address);

      return !isHeld && instead ? [{ title, instead }] : [];
    }),
  };
}

let copy: Promise<SpecCopy> | undefined;

/** The copy, read once per build. */
export function readSpecCopy(): Promise<SpecCopy> {
  copy ??= readCopy();

  return copy;
}

/**
 * The copy's groups with their pages, in the order of the index. A group
 * without a page is left out, as the rows' fixture copy has none of two.
 */
export function groupPages(
  pages: readonly SpecPage[],
): ReadonlyArray<
  Readonly<{ group: Group; title: string; pages: readonly SpecPage[] }>
> {
  return GROUPS.map((group) => ({
    group,
    title: GROUP_TITLES[group],
    pages: pages.filter((page) => page.group === group),
  })).filter(({ pages: members }) => members.length > 0);
}

/** A page's file, byte for byte (`repo:RD-162` property 2). */
export function readPageFile(page: SpecPage): Promise<Buffer> {
  return readFile(page.file);
}

/** A release's day, such as `2026-11-19` of `2026-11-19_06-20-01`. */
export function releaseDay(release: string): string {
  return release.slice(0, 10);
}

/** The path of a page's rendered page under the site's base. */
export function pagePath(address: string): string {
  return `material-x/spec/${address}/`;
}

/** The path of a page's Markdown under the site's base. */
export function markdownPath(address: string): string {
  return `material-x/spec/${address}.md`;
}

/** The path of a page's Markdown as highlighted HTML under the site's base. */
export function highlightedPath(address: string): string {
  return `material-x/spec/${address}.highlighted.txt`;
}
