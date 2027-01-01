/**
 * The Components page's tiles and the component pages (`repo:RD-172`), read
 * once per build from the spec copy, the components' states (`repo:RD-169`
 * property 5), material-x's manifest and size check, tproc's store and the
 * content entries, which the build checks first.
 */
import { dirname } from 'node:path';
import { REPOSITORY_URL, url } from '../site.ts';
import { pagePath, readSpecCopy, type SpecPage } from '../spec/copy.ts';
import type { Category } from './categories.ts';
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
} from './declarations.ts';
import { cutAtSubject, withAttribute, type SubjectMarkup } from './markup.ts';
import { readSizes } from './sizes.ts';
import {
  readComponentStates,
  type ComponentState,
  type ComponentStatus,
} from './status.ts';
import {
  checkSections,
  docsPath,
  findStories,
  readStories,
} from './stories.ts';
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
  category: Category;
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
  category: Category;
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

/**
 * The elements that draw nothing until a script opens them. The manifest
 * doesn't tell them from a tooltip, which has `show()` too and opens by
 * hover, focus and a long press.
 */
const OPENED_BY_SCRIPT = new Set([
  'mx-bottom-sheet',
  'mx-dialog',
  'mx-modal-date-picker',
  'mx-modal-date-range-picker',
  'mx-side-sheet',
  'mx-snackbar',
]);

/** The path of a component's page under the site's base. */
export function componentPath(address: string): string {
  return `material-x/components/${nameOf(address)}/`;
}

/** Whether a component has a page: it is available. */
export function hasPage({ status }: ComponentState): boolean {
  return status === 'available';
}

/**
 * The path under the site's base that a component's tile leads to: its page, or
 * its spec page when it has none.
 */
export function tilePath(state: ComponentState): string {
  return hasPage(state)
    ? componentPath(state.address)
    : pagePath(state.address);
}

async function readComponents(): Promise<Components> {
  const [
    states,
    { pages: specPages, replaced },
    declarations,
    entries,
    icons,
    sizes,
  ] = await Promise.all([
    readComponentStates(),
    readSpecCopy(),
    readDeclarations(),
    readContentEntries(),
    readIcons(),
    readSizes(),
  ]);
  const withPage = states.filter(hasPage);
  const stories = await readStories(
    states.flatMap(({ elements }) =>
      elements.map((tag) => declarations.get(tag)!),
    ),
  );

  checkContent(entries, {
    pages: withPage,
    addresses: states.map(({ address }) => address),
    replaced,
    attributes: new Map(
      [...declarations].map(([tag, { attributes }]) => [tag, attributes]),
    ),
    hasTokenSet,
    icons,
    dir: CONTENT_DIR,
    iconsFile: ICONS_FILE,
  });

  checkSections(states, declarations, stories);

  const allLink: Link = {
    title: 'All components',
    href: url('material-x/components/'),
  };
  const pages = withPage.map((state, index): ComponentPage => {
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
    const neighbor = (other: ComponentState | undefined): Link =>
      other
        ? { title: other.title, href: url(componentPath(other.address)) }
        : allLink;

    const firstStories = findStories(first, stories);

    if (!firstStories) {
      throw new Error(`material-x has no stories beside ${first.path}`);
    }

    return {
      address: state.address,
      name,
      title: state.title,
      category: state.category,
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
      storybook: url(docsPath(firstStories)),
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
      previous: neighbor(withPage[index - 1]),
      next: neighbor(withPage[index + 1]),
    };
  });

  return {
    pages,
    tiles: states.map((state) => ({
      address: state.address,
      title: state.title,
      category: state.category,
      status: state.status,
      firstElement: state.elements[0] ?? null,
      href: url(tilePath(state)),
      preview: entries.get(nameOf(state.address))?.entry.preview ?? null,
      icon: icons[state.address]!,
    })),
  };
}

let components: Promise<Components> | undefined;

/** The tiles and the pages, read once per build. */
export function readComponentPages(): Promise<Components> {
  components ??= readComponents();

  return components;
}
