/**
 * The spec copy that `/spec/` serves (`repo:RD-162` property 1), read as
 * committed: its `manifest.json`, its `NOTICE` and each page's file under
 * `pages/`. The build reads nothing from the network (`repo:RD-139`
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
   * A component page's group on the copy's _Components_ page, such as
   * _Navigation_, or `null`.
   */
  componentGroup: string | null;
  /**
   * What the page is about, as plain text (`repo:RD-240` property 2): the text
   * that it opens with, else the _Components_ page's sentence of the component,
   * else its title.
   */
  sentence: string;
}>;

/** A component that the copy's _Components_ page lists. */
export type CopyComponent = Readonly<{
  /** Its group on the page, such as _Navigation_. */
  group: string;
  title: string;
  /**
   * Its address, such as `components/navigation-rail`. A component whose
   * page the copy doesn't hold has the address that its page would have,
   * from Material's address of the page.
   */
  address: string;
  /** The page's sentence of the component, as plain text, or `null`. */
  sentence: string | null;
  /** Whether the copy holds its page. */
  held: boolean;
  /**
   * For a component whose page the copy leaves out, the address of the
   * component that the copy names instead, or `null`.
   */
  instead: string | null;
}>;

export type SpecCopy = Readonly<{
  /** The token store's release that the copy's values come from. */
  storeRelease: string;
  /** The copy's `NOTICE`. */
  notice: string;
  /** Each page that the copy holds, in the order of its index. */
  pages: readonly SpecPage[];
  /**
   * Each component of the copy's _Components_ page, in its groups and its
   * order, including a component whose page the copy doesn't hold.
   */
  components: readonly CopyComponent[];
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
 * Each component of the copy's _Components_ page, under the `###` heading
 * above its link.
 */
export function readComponents(text: string): CopyComponent[] {
  const components: CopyComponent[] = [];
  const lines = text.split('\n');
  let heading: string | null = null;

  for (const [index, line] of lines.entries()) {
    heading = /^### (?<name>.+)$/u.exec(line)?.groups?.['name'] ?? heading;
    const link = COMPONENT_LINK.exec(line)?.groups;

    if (heading && link) {
      const next = lines.slice(index + 1).find((each) => each !== '');

      components.push({
        group: heading,
        title: link['title']!,
        address: (link['held'] ?? link['official'])!,
        sentence:
          next && !COMPONENT_LINK.test(next) ? readParagraph(next) : null,
        held: link['held'] !== undefined,
        instead: null,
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
  const components = readComponents(texts[componentsIndex] ?? '');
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
      componentGroup: listed.get(address)?.group ?? null,
      sentence:
        readOpening(texts[index]!) ?? listed.get(address)?.sentence ?? title,
    })),
    components: components.map((component) => ({
      ...component,
      instead: replacements.get(component.address) ?? null,
    })),
  };
}

let copy: Promise<SpecCopy> | undefined;

/** The copy, read once per build. */
export function readSpecCopy(): Promise<SpecCopy> {
  copy ??= readCopy();

  return copy;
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
  return `spec/${address}/`;
}

/** The path of a page's Markdown under the site's base. */
export function markdownPath(address: string): string {
  return `spec/${address}.md`;
}

/** The path of a page's Markdown as highlighted HTML under the site's base. */
export function highlightedPath(address: string): string {
  return `spec/${address}.highlighted.txt`;
}
