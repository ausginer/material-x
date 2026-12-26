/**
 * The Components page's tiles and the component pages (`repo:RD-172`), read
 * once per build from the spec copy, the components' states (`repo:RD-169`
 * property 5), material-x's manifest and size check, tproc's store and the
 * content entries, which the build checks first.
 */
import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { REPOSITORY_URL, url } from '../site.ts';
import { pagePath, readSpecCopy, type SpecPage } from '../spec/copy.ts';
import {
  checkContent,
  CONTENT_DIR,
  ICONS_FILE,
  nameOf,
  readContentEntries,
  readIcons,
  type ContentEntry,
  type VariantRow,
} from './content.ts';
import {
  entryOf,
  readControls,
  readDeclarations,
  type Control,
  type Declaration,
} from './declarations.ts';
import { cutAtSubject, withAttribute, type SubjectMarkup } from './markup.ts';
import { readSizes } from './sizes.ts';
import {
  readComponentStates,
  type ComponentState,
  type ComponentStatus,
} from './status.ts';
import { hasTokenSet, readTokenTable, type TokenTable } from './tokens.ts';

/** A component's element, as its page's header card lists it. */
export type PageElement = Readonly<{
  tag: string;
  /** The import of its entry, such as `@ydinjs/material-x/button/button.js`. */
  module: string;
  /** Its entry's size in Brotli bytes. */
  size: number;
}>;

/** A row of _Variants_: an attribute's choices, or a row of the entry's. */
export type Variant = VariantRow & Readonly<{ isEntryRow: boolean }>;

export type Link = Readonly<{ title: string; href: string }>;

export type ComponentPage = Readonly<{
  address: string;
  /** The last segment of the address, the page's route. */
  name: string;
  title: string;
  group: string;
  status: ComponentStatus;
  elements: readonly PageElement[];
  entry: ContentEntry;
  spec: SpecPage;
  storybook: string;
  source: string;
  subject: SubjectMarkup;
  /** Whether the subject draws nothing until a script opens it. */
  isOpenedByScript: boolean;
  controls: readonly Control[];
  variants: readonly Variant[];
  tokenTables: readonly TokenTable[];
  previous: Link;
  next: Link;
}>;

export type Tile = Readonly<{
  address: string;
  title: string;
  group: string;
  status: ComponentStatus;
  /** The tag of its first element, for an available component. */
  firstElement: string | null;
  href: string;
  /** Its preview's markup, or `null` for the placeholder. */
  preview: string | null;
  icon: string;
}>;

export type Components = Readonly<{
  tiles: readonly Tile[];
  pages: readonly ComponentPage[];
}>;

const MATERIAL_X = resolve(process.cwd(), '../material-x');

/**
 * The elements that draw nothing until a script opens them. The manifest
 * doesn't tell them from a tooltip, which has `show()` too and opens by
 * hover, focus and a long press.
 */
const OPENED_BY_SCRIPT = new Set([
  'mx-bottom-sheet',
  'mx-dialog',
  'mx-modal-date-picker',
  'mx-snackbar',
]);

/** The path of a component's page under the site's base. */
export function componentPath(address: string): string {
  return `components/${nameOf(address)}/`;
}

/** Whether a component has a page: it is available and the copy holds its page. */
export function hasPage({ status, held }: ComponentState): boolean {
  return status === 'available' && held;
}

/**
 * The component whose page or spec page a tile leads to, and whose preview it
 * shows: the component that the copy names instead of one that it leaves out,
 * or the component itself.
 */
export function tileTarget(
  state: ComponentState,
  states: readonly ComponentState[],
): ComponentState {
  const instead = state.held
    ? undefined
    : states.find(({ address }) => address === state.instead);

  return instead ?? state;
}

/** The path under the site's base that a tile leads to. */
export function tilePath(
  state: ComponentState,
  states: readonly ComponentState[],
): string {
  const target = tileTarget(state, states);

  return hasPage(target)
    ? componentPath(target.address)
    : pagePath(target.address);
}

/**
 * Storybook's docs page of the element's stories: the stories module beside
 * its module, or its directory's, whose `title` gives the page's id.
 */
async function findStories({ path }: Declaration): Promise<string> {
  const dir = resolve(MATERIAL_X, dirname(path));
  const names = await readdir(dir);
  const name = [
    path.slice(path.lastIndexOf('/') + 1).replace(/\.ts$/u, '.stories.tsx'),
    `${dir.slice(dir.lastIndexOf('/') + 1)}.stories.tsx`,
  ].find((candidate) => names.includes(candidate));

  if (!name) {
    throw new Error(`material-x has no stories beside ${path}`);
  }

  const title = /\btitle:\s*['"](?<title>[^'"]+)['"]/u.exec(
    await readFile(resolve(dir, name), 'utf8'),
  )?.groups?.['title'];

  if (!title) {
    throw new Error(`material-x's ${name} has no title`);
  }

  // Storybook's id of a title: its words in lower case, joined by `-`.
  const id = title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');

  return url(`storybook/?path=/docs/${id}--docs`);
}

async function readComponents(): Promise<Components> {
  const [states, { pages: specPages }, declarations, entries, icons, sizes] =
    await Promise.all([
      readComponentStates(),
      readSpecCopy(),
      readDeclarations(),
      readContentEntries(),
      readIcons(),
      readSizes(),
    ]);
  const withPage = states.filter(hasPage);

  checkContent(entries, {
    pages: withPage,
    addresses: states.map(({ address }) => address),
    attributes: new Map(
      [...declarations].map(([tag, { attributes }]) => [tag, attributes]),
    ),
    hasTokenSet,
    icons,
    dir: CONTENT_DIR,
    iconsFile: ICONS_FILE,
  });

  const allLink: Link = { title: 'All components', href: url('components/') };
  const pages = await Promise.all(
    withPage.map(async (state, index): Promise<ComponentPage> => {
      const name = nameOf(state.address);
      const { entry } = entries.get(name)!;
      const first = declarations.get(state.elements[0]!)!;
      const subject = cutAtSubject(
        entry.playground.markup,
        entry.playground.subject,
      );
      const declaration = declarations.get(entry.playground.subject)!;
      const controls = readControls(declaration, entry);
      const isOpenedByScript = OPENED_BY_SCRIPT.has(subject.tag);
      const neighbour = (other: ComponentState | undefined): Link =>
        other
          ? { title: other.title, href: url(componentPath(other.address)) }
          : allLink;

      return {
        address: state.address,
        name,
        title: state.title,
        group: state.group,
        status: state.status,
        elements: state.elements.map((tag) => {
          const module = entryOf(declarations.get(tag)!);

          return {
            tag,
            module: `@ydinjs/material-x/${module}.js`,
            size: sizes.get(module)!,
          };
        }),
        entry,
        spec: specPages.find(({ address }) => address === state.address)!,
        storybook: await findStories(first),
        source: `${REPOSITORY_URL}/tree/main/packages/material-x/${dirname(first.path)}/`,
        subject,
        isOpenedByScript,
        controls,
        variants: [
          ...controls.flatMap(({ attribute, label: name, choices }) =>
            choices && !isOpenedByScript
              ? [
                  {
                    name,
                    isEntryRow: false,
                    instances: choices.map(({ value, label }) => ({
                      label,
                      markup: withAttribute(subject, attribute, value),
                    })),
                  },
                ]
              : [],
          ),
          ...(entry.rows ?? []).map((row) => ({ ...row, isEntryRow: true })),
        ],
        tokenTables: entry.tokenSets.map(readTokenTable),
        previous: neighbour(withPage[index - 1]),
        next: neighbour(withPage[index + 1]),
      };
    }),
  );
  const previewOf = (address: string) =>
    entries.get(nameOf(address))?.entry.preview ?? null;

  return {
    pages,
    tiles: states.map((state) => {
      const target = tileTarget(state, states);

      return {
        address: state.address,
        title: state.title,
        group: state.group,
        status: state.status,
        firstElement: state.elements[0] ?? null,
        href: url(tilePath(state, states)),
        preview: hasPage(target) ? previewOf(target.address) : null,
        icon: icons[state.address]!,
      };
    }),
  };
}

let components: Promise<Components> | undefined;

/** The tiles and the pages, read once per build. */
export function readComponentPages(): Promise<Components> {
  components ??= readComponents();

  return components;
}
