/**
 * The elements' stories in Storybook: the links of the component pages, and
 * the check that a component has the same category in Storybook as on the site
 * (`repo:RD-258` property 4).
 */
import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { Declaration } from './declarations.ts';
import type { ComponentState } from './status.ts';

/** An element's stories module. */
export type Stories = Readonly<{
  /** Its path in material-x, such as `src/button/button.stories.tsx`. */
  file: string;
  /** Its title, such as `Actions/Button/Regular`. */
  title: string;
}>;

export const MATERIAL_X: string = resolve(process.cwd(), '../material-x');

/**
 * The element's stories: the stories module beside its module, or its
 * directory's. `null` for an element that has neither.
 */
export async function readStories(
  { path }: Declaration,
  root: string = MATERIAL_X,
): Promise<Stories | null> {
  const dir = dirname(path);
  const names = await readdir(resolve(root, dir));
  const name = [
    path.slice(path.lastIndexOf('/') + 1).replace(/\.ts$/u, '.stories.tsx'),
    `${dir.slice(dir.lastIndexOf('/') + 1)}.stories.tsx`,
  ].find((candidate) => names.includes(candidate));

  if (!name) {
    return null;
  }

  const file = `${dir}/${name}`;
  const title = /\btitle:\s*['"](?<title>[^'"]+)['"]/u.exec(
    await readFile(resolve(root, file), 'utf8'),
  )?.groups?.['title'];

  if (!title) {
    throw new Error(`material-x's ${file} has no title`);
  }

  return { file, title };
}

/** The path of the stories' docs page under the site's base. */
export function docsPath({ title }: Stories): string {
  // Storybook's id of a title: its words in lower case, joined by `-`.
  const id = title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');

  return `storybook/?path=/docs/${id}--docs`;
}

/**
 * Throws, naming each component, file and pair of sections, when the stories of
 * any of a component's elements are in another section of Storybook than the
 * component's category. `stories` holds the elements that have some, by their
 * tag names.
 */
export function checkSections(
  states: ReadonlyArray<
    Pick<ComponentState, 'address' | 'category' | 'elements'>
  >,
  stories: ReadonlyMap<string, Stories>,
): void {
  const mismatches = new Set(
    states.flatMap(({ address, category, elements }) =>
      elements.flatMap((tag) => {
        const own = stories.get(tag);
        const section = own?.title.split('/')[0];

        return own && section !== category
          ? [
              `${address} is in ${category}, and packages/material-x/${own.file} is in ${section}: change the title of the stories, or the category in packages/site/src/components/categories.ts`,
            ]
          : [];
      }),
    ),
  );

  if (mismatches.size > 0) {
    throw new Error([...mismatches].join('\n'));
  }
}
