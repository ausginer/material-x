/**
 * Each component's one status (`repo:RD-169` property 5), which the Roadmap
 * page draws and the Components page and Home read, with its category
 * (`repo:RD-258`). The components are the spec copy's _Components_ page's, and
 * an element is declared when material-x's build declares it in its custom
 * elements manifest.
 *
 * `SITE_COMPONENT_CATEGORIES` names the module that exports the categories as
 * `COMPONENT_CATEGORIES`, relative to the site's root, and is
 * `src/components/categories.ts` by default. The site's rows build fixture
 * categories through it.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readRoadmap, type Roadmap } from '../roadmap/roadmap.ts';
import { readSpecCopy, type CopyComponent } from '../spec/copy.ts';
import {
  CATEGORIES,
  COMPONENT_CATEGORIES,
  type Category,
} from './categories.ts';
import { COMPONENT_ELEMENTS } from './elements.ts';

export type ComponentStatus =
  | 'available'
  | 'in-progress'
  | 'planned'
  | 'not-started';

export const STATUS_LABELS: Readonly<Record<ComponentStatus, string>> = {
  available: 'available',
  'in-progress': 'in progress',
  planned: 'planned',
  'not-started': 'not started',
};

export type ComponentState = CopyComponent &
  Readonly<{
    category: Category;
    status: ComponentStatus;
    /** The component's elements that the manifest declares. */
    elements: readonly string[];
  }>;

type Manifest = Readonly<{
  modules: ReadonlyArray<
    Readonly<{ declarations?: ReadonlyArray<Readonly<{ tagName?: string }>> }>
  >;
}>;

/** material-x's custom elements manifest, which its build writes. */
export const MANIFEST_FILE: string = resolve(
  process.cwd(),
  '../material-x/custom-elements.json',
);

/** The module of the categories, relative to the site's root. */
const CATEGORIES_FILE =
  process.env['SITE_COMPONENT_CATEGORIES'] ?? 'src/components/categories.ts';

/** The tag names that material-x's custom elements manifest declares. */
export async function readDeclaredElements(
  file: string = MANIFEST_FILE,
): Promise<ReadonlySet<string>> {
  const { modules } = JSON.parse(await readFile(file, 'utf8')) as Manifest;

  return new Set(
    modules.flatMap(({ declarations = [] }) =>
      declarations.flatMap(({ tagName }) => (tagName ? [tagName] : [])),
    ),
  );
}

/**
 * Throws, naming the element, when the mapping names an element that the
 * manifest doesn't declare.
 */
export function checkMapping(
  mapping: Readonly<Record<string, readonly string[]>>,
  declared: ReadonlySet<string>,
): void {
  for (const [address, elements] of Object.entries(mapping)) {
    for (const element of elements) {
      if (!declared.has(element)) {
        throw new Error(
          `${address} names ${element}, which material-x's custom elements manifest doesn't declare: change it in packages/site/src/components/elements.ts`,
        );
      }
    }
  }
}

/**
 * Gives each component its status: available when the manifest declares one
 * of its elements, otherwise in progress or planned when an entry in _Now_
 * or _Next_ names its page, otherwise not started. The components are in the
 * order of their categories, and those of one category in the alphabetical
 * order of their titles. Throws, naming the component, when one has no
 * category.
 */
export function readStatuses(
  components: readonly CopyComponent[],
  { columns }: Roadmap,
  declared: ReadonlySet<string>,
  mapping: Readonly<Record<string, readonly string[]>> = COMPONENT_ELEMENTS,
  categories: Readonly<Record<string, Category>> = COMPONENT_CATEGORIES,
): ComponentState[] {
  checkMapping(mapping, declared);

  const pages = (entries: Roadmap['columns']['now']) =>
    new Set(entries.map(({ page }) => page));
  const now = pages(columns.now);
  const next = pages(columns.next);

  const unordered = components.map((component): ComponentState => {
    const category = categories[component.address];

    if (!category) {
      throw new Error(
        `${component.address} has no category: add it in packages/site/${CATEGORIES_FILE}`,
      );
    }

    const elements = (mapping[component.address] ?? []).filter((element) =>
      declared.has(element),
    );

    return {
      ...component,
      category,
      elements,
      status:
        elements.length > 0
          ? 'available'
          : now.has(component.address)
            ? 'in-progress'
            : next.has(component.address)
              ? 'planned'
              : 'not-started',
    };
  });

  return unordered.toSorted(
    (a, b) =>
      CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) ||
      a.title.localeCompare(b.title, 'en'),
  );
}

let states: Promise<readonly ComponentState[]> | undefined;

/** Each component's state, read once per build. */
export function readComponentStates(): Promise<readonly ComponentState[]> {
  states ??= Promise.all([
    readSpecCopy(),
    readRoadmap(),
    readDeclaredElements(),
    import(
      /* @vite-ignore */ pathToFileURL(resolve(process.cwd(), CATEGORIES_FILE))
        .href
    ) as Promise<{
      COMPONENT_CATEGORIES: Readonly<Record<string, Category>>;
    }>,
  ]).then(([{ components }, roadmap, declared, module]) =>
    readStatuses(
      components,
      roadmap,
      declared,
      COMPONENT_ELEMENTS,
      module.COMPONENT_CATEGORIES,
    ),
  );

  return states;
}
