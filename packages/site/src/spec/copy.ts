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

/** The copy's directory, relative to the site's root. */
export const COPY_DIR: string =
  process.env['SITE_SPEC_COPY'] ?? '../../m3-spec';

/** The licence that the copy's content is under. */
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
}>;

export type SpecCopy = Readonly<{
  /** The token store's release that the copy's values come from. */
  storeRelease: string;
  /** The copy's `NOTICE`. */
  notice: string;
  /** Each page that the copy holds, in the order of its index. */
  pages: readonly SpecPage[];
}>;

type ManifestPage = Readonly<{
  address: string;
  title: string;
  release: string;
  tabs: readonly Tab[];
  /** Absent from a page that the copy leaves out. */
  sha256?: string;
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

async function readCopy(): Promise<SpecCopy> {
  const root = resolve(process.cwd(), COPY_DIR);
  const [manifest, notice] = await Promise.all([
    readFile(resolve(root, 'manifest.json'), 'utf8'),
    readFile(resolve(root, 'NOTICE'), 'utf8'),
  ]);
  const { store, pages } = JSON.parse(manifest) as Manifest;

  return {
    storeRelease: store.release,
    notice,
    // A page that the copy leaves out has no file, and no checksum.
    pages: pages
      .filter(({ sha256 }) => sha256 !== undefined)
      .map(({ address, title, release, tabs }) => ({
        address,
        title,
        group: groupOf(address),
        release,
        tabs,
        file: resolve(root, 'pages', `${address}.md`),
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

/** The path of a page's rendered page under the site's base. */
export function pagePath(address: string): string {
  return `spec/${address}/`;
}

/** The path of a page's Markdown under the site's base. */
export function markdownPath(address: string): string {
  return `spec/${address}.md`;
}
