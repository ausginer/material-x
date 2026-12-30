/**
 * The stories in the directories of material-x's elements: the links of the
 * component pages, and the check that a component has the same category in
 * Storybook as on the site (`repo:RD-258` property 4).
 */
import { readFile, readdir } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import type { Declaration } from './declarations.ts';
import type { ComponentState } from './status.ts';

/** A story file of material-x. */
export type Stories = Readonly<{
  /** Its path in material-x, such as `src/button/button.stories.tsx`. */
  file: string;
  /** Its title, such as `Actions/Button/Regular`. */
  title: string;
}>;

export const MATERIAL_X: string = resolve(process.cwd(), '../material-x');

/** The directory of the element's module, such as `src/button`. */
function dirOf({ path }: Declaration): string {
  return dirname(path);
}

/**
 * Every story file in the directories of the elements, by the directory. An
 * element's directory can hold a story file that is named after no element,
 * such as `src/card/interactive-card.stories.tsx`. Throws, naming the file,
 * when one has no title.
 */
export async function readStories(
  declarations: readonly Declaration[],
  root: string = MATERIAL_X,
): Promise<ReadonlyMap<string, readonly Stories[]>> {
  return new Map(
    await Promise.all(
      [...new Set(declarations.map(dirOf))].map(async (dir) => {
        // Storybook takes the story files of nested directories too.
        const names = await readdir(resolve(root, dir), { recursive: true });

        return [
          dir,
          await Promise.all(
            names
              .filter((name) => name.endsWith('.stories.tsx'))
              .map(async (name): Promise<Stories> => {
                const file = `${dir}/${name}`;
                const title = /\btitle:\s*['"](?<title>[^'"]+)['"]/u.exec(
                  await readFile(resolve(root, file), 'utf8'),
                )?.groups?.['title'];

                if (!title) {
                  throw new Error(`material-x's ${file} has no title`);
                }

                return { file, title };
              }),
          ),
        ] as const;
      }),
    ),
  );
}

/**
 * The stories that a component page links for the element: the story file
 * beside its module that has the module's name, or else the directory's name.
 */
export function findStories(
  declaration: Declaration,
  stories: ReadonlyMap<string, readonly Stories[]>,
): Stories | undefined {
  const dir = dirOf(declaration);
  const own = stories.get(dir)!;

  return (
    own.find(
      ({ file }) => file === declaration.path.replace(/\.ts$/u, '.stories.tsx'),
    ) ?? own.find(({ file }) => file === `${dir}/${basename(dir)}.stories.tsx`)
  );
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
 * Throws, naming each component, file and pair of sections, when a story file
 * in the directory of any of a component's elements is in another section of
 * Storybook than the component's category.
 */
export function checkSections(
  states: ReadonlyArray<
    Pick<ComponentState, 'address' | 'category' | 'elements'>
  >,
  declarations: ReadonlyMap<string, Declaration>,
  stories: ReadonlyMap<string, readonly Stories[]>,
): void {
  const mismatches = states.flatMap(({ address, category, elements }) =>
    [...new Set(elements.map((tag) => dirOf(declarations.get(tag)!)))]
      .flatMap((dir) => stories.get(dir)!)
      .flatMap(({ file, title }) => {
        const [section] = title.split('/');

        return section === category
          ? []
          : [
              `${address} is in ${category}, and packages/material-x/${file} is in ${section}: change the title of the stories, or the category in packages/site/src/components/categories.ts`,
            ];
      }),
  );

  if (mismatches.length > 0) {
    throw new Error(mismatches.join('\n'));
  }
}
