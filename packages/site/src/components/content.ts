/**
 * The component pages' content entries (`repo:RD-172` property 12): one
 * module for each component that has a page, `<name>.ts` in the content
 * directory, written by hand for a visitor. Its default export is the entry.
 *
 * `SITE_COMPONENT_CONTENT` names the content directory, relative to the
 * site's root, and is `src/components/content` by default.
 * `SITE_COMPONENT_ICONS` names the module that exports the icons as
 * `COMPONENT_ICONS`, and is `src/components/icons.ts` by default. The site's
 * rows build fixture entries and icons through them.
 */
import { readdir } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ReplacedComponent } from '../spec/copy.ts';
import { checkAddresses } from './addresses.ts';
import { readControls, type DeclaredAttribute } from './declarations.ts';
import { cutAtSubject } from './markup.ts';

/** The content directory, relative to the site's root. */
export const CONTENT_DIR: string =
  process.env['SITE_COMPONENT_CONTENT'] ?? 'src/components/content';

/** The module of the icons, relative to the site's root. */
export const ICONS_FILE: string =
  process.env['SITE_COMPONENT_ICONS'] ?? 'src/components/icons.ts';

/** The icon of each component, by its address, from `file`. */
export async function readIcons(
  file: string = ICONS_FILE,
): Promise<Readonly<Record<string, string>>> {
  const module = (await import(
    /* @vite-ignore */ pathToFileURL(resolve(process.cwd(), file)).href
  )) as { COMPONENT_ICONS: Readonly<Record<string, string>> };

  return module.COMPONENT_ICONS;
}

/** One accessibility note: an icon, a title and at most two sentences. */
export type AccessibilityNote = Readonly<{
  /** A Material Symbols icon, by its name. */
  icon: string;
  title: string;
  text: string;
}>;

export type ContentEntry = Readonly<{
  /** One sentence, written for a visitor. */
  summary: string;
  /**
   * For a component that the spec copy names instead of one that it leaves
   * out: the title of the one left out, and what material-x ships in its place,
   * written for a visitor. The site's search finds the page by that title.
   */
  replaces?: string;
  /** The tile's preview: material-x elements, which the page makes `inert`. */
  preview: string;
  playground: Readonly<{
    markup: string;
    /** The tag of the subject, the markup's first element of that tag. */
    subject: string;
  }>;
  /** The subject's attributes that the playground has no control for. */
  omitted?: readonly string[];
  /**
   * The name of an attribute's absence, by the attribute, _Default_ if none,
   * for an attribute whose default has no keyword.
   */
  absences?: Readonly<Record<string, string>>;
  /**
   * The keyword of an attribute's default, by the attribute, such as
   * `filled` for `color`. Its choice removes the attribute.
   */
  defaults?: Readonly<Record<string, string>>;
  /**
   * The subject's attributes whose absence the page doesn't offer, because
   * without them the subject is another component. Their control and their
   * row in _Variants_ have only their values, but for the default's keyword
   * that `defaults` names, which selects the same state as the absence, and
   * the playground's markup gives the subject one of them.
   */
  alwaysPresent?: readonly string[];
  /**
   * Rows of _Variants_ after those of the attributes, for what no attribute
   * chooses, such as the text's direction.
   */
  rows?: readonly VariantRow[];
  /** The names of the token sets in tproc's store, such as `md.comp.button`. */
  tokenSets: readonly string[];
  accessibility: readonly AccessibilityNote[];
}>;

/** A row that an entry adds to _Variants_: its name and labeled instances. */
export type VariantRow = Readonly<{
  name: string;
  instances: ReadonlyArray<Readonly<{ label: string; markup: string }>>;
}>;

/** An entry with its file, relative to the site's root. */
export type ContentFile = Readonly<{ file: string; entry: ContentEntry }>;

/** Each entry of `dir`, by its component's name. */
export async function readContentEntries(
  dir: string = CONTENT_DIR,
): Promise<ReadonlyMap<string, ContentFile>> {
  const root = resolve(process.cwd(), dir);
  const names = (await readdir(root)).filter((name) => name.endsWith('.ts'));

  return new Map(
    await Promise.all(
      names.map(async (name) => {
        const path = resolve(root, name);
        const module = (await import(
          /* @vite-ignore */ pathToFileURL(path).href
        )) as { default: ContentEntry };

        return [
          name.slice(0, -'.ts'.length),
          { file: relative(process.cwd(), path), entry: module.default },
        ] as const;
      }),
    ),
  );
}

/** What the checks of the content read, beside the entries. */
export type ContentFacts = Readonly<{
  /** The components with a page: each one's address and elements. */
  pages: ReadonlyArray<
    Readonly<{ address: string; elements: readonly string[] }>
  >;
  /** Every component's address. */
  addresses: readonly string[];
  /** The components that the spec copy leaves out for another one. */
  replaced: readonly ReplacedComponent[];
  /** The attributes of each element's declaration, by its tag name. */
  attributes: ReadonlyMap<string, readonly DeclaredAttribute[]>;
  hasTokenSet: (name: string) => boolean;
  icons: Readonly<Record<string, string>>;
  /** The content directory, relative to the site's root. */
  dir: string;
  /** The module of the icons, relative to the site's root. */
  iconsFile: string;
}>;

/** A component's name: the last segment of its address. */
export function nameOf(address: string): string {
  return address.slice(address.lastIndexOf('/') + 1);
}

/**
 * Throws, naming the component and the file, when a component with a page has
 * no entry, when an entry names a component without a page, when a subject
 * isn't one of its component's elements, when an entry names an attribute
 * that its subject's declaration doesn't have, when an entry names as an
 * attribute's default a value that isn't a literal of its type, when it names
 * both a default and a label for the absence of one attribute, when two
 * choices of one control have one label, when the playground's markup lacks
 * an attribute whose absence isn't offered, when a token set isn't in tproc's
 * store, when an entry's `replaces` is missing or doesn't contain the title of
 * a component that the spec copy leaves out for the entry's (`repo:RD-272`
 * property 3), when an entry has a `replaces` and the copy leaves out no
 * component for its own, when a component has no icon, or when an address that
 * is no component has one.
 */
export function checkContent(
  entries: ReadonlyMap<string, ContentFile>,
  {
    pages,
    addresses,
    replaced,
    attributes,
    hasTokenSet,
    icons,
    dir,
    iconsFile,
  }: ContentFacts,
): void {
  for (const { address } of pages) {
    if (!entries.has(nameOf(address))) {
      throw new Error(
        `${address} has a page and no content entry: write packages/site/${dir}/${nameOf(address)}.ts`,
      );
    }
  }

  for (const [name, { file }] of entries) {
    const page = pages.find(({ address }) => nameOf(address) === name);

    if (!page) {
      throw new Error(
        `components/${name} has no page, and packages/site/${file} is its content entry: remove it`,
      );
    }

    const { entry } = entries.get(name)!;
    const { subject } = entry.playground;

    if (!page.elements.includes(subject)) {
      throw new Error(
        `${page.address}'s playground has the subject ${subject}, which isn't one of its elements: change packages/site/${file}`,
      );
    }

    const declared = attributes.get(subject) ?? [];
    const { absences = {}, defaults = {}, alwaysPresent = [] } = entry;

    for (const attribute of [
      ...(entry.omitted ?? []),
      ...Object.keys(absences),
      ...Object.keys(defaults),
      ...alwaysPresent,
    ]) {
      if (!declared.some(({ name: each }) => each === attribute)) {
        throw new Error(
          `${page.address}'s content entry names the attribute ${attribute}, which ${subject} doesn't declare: change packages/site/${file}`,
        );
      }
    }

    for (const [attribute, keyword] of Object.entries(defaults)) {
      const { type } = declared.find(({ name: each }) => each === attribute)!;

      if (!type.split('|').includes(`"${keyword}"`)) {
        throw new Error(
          `${page.address}'s content entry names ${keyword} as the default of ${attribute}, which isn't a literal of ${subject}'s ${attribute}: change packages/site/${file}`,
        );
      }

      if (attribute in absences) {
        throw new Error(
          `${page.address}'s content entry names a default and a label for the absence of ${attribute}: change packages/site/${file}`,
        );
      }
    }

    for (const { attribute, choices } of readControls(
      { attributes: declared },
      entry,
    )) {
      const labels = choices?.map(({ label }) => label) ?? [];
      const repeated = labels.find(
        (label, index) => labels.indexOf(label) !== index,
      );

      if (repeated !== undefined) {
        throw new Error(
          `${page.address}'s control of ${attribute} has two choices labeled ${repeated}: change packages/site/${file}`,
        );
      }
    }

    const { attributes: written } = cutAtSubject(
      entry.playground.markup,
      subject,
    );

    for (const attribute of alwaysPresent) {
      if (!written.some(([name]) => name === attribute)) {
        throw new Error(
          `${page.address}'s playground gives ${subject} no ${attribute}, whose absence the entry doesn't offer: change packages/site/${file}`,
        );
      }
    }

    for (const set of entry.tokenSets) {
      if (!hasTokenSet(set)) {
        throw new Error(
          `${page.address}'s content entry names the token set ${set}, which tproc's store doesn't hold: change packages/site/${file}`,
        );
      }
    }

    const { replaces } = entry;
    const titles = replaced
      .filter(({ instead }) => instead === page.address)
      .map(({ title }) => title);

    for (const title of titles) {
      if (!replaces?.toLowerCase().includes(title.toLowerCase())) {
        throw new Error(
          `${page.address} replaces ${title}, which its content entry's replaces doesn't name: change packages/site/${file}`,
        );
      }
    }

    if (replaces !== undefined && titles.length === 0) {
      throw new Error(
        `${page.address}'s content entry has a replaces, and the spec copy leaves out no component for it: remove it from packages/site/${file}`,
      );
    }
  }

  for (const address of addresses) {
    if (!icons[address]) {
      throw new Error(
        `${address} has no icon: add it in packages/site/${iconsFile}`,
      );
    }
  }

  checkAddresses(iconsFile, icons, addresses);
}
