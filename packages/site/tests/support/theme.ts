import { resolve } from 'node:path';
import { PROJECTS } from '../../src/projects/projects.ts';
import type { Schemes } from '../../src/theme/schemes.ts';
import { schemeKey } from '../../src/theme/seeds.ts';

/** The site built with a page of each project, by `project-page.astro`. */
export const PROJECTS_DIST: string = resolve(
  import.meta.dirname,
  '../fixture/dist/projects',
);

/** The stored entry of a pick, as the picker writes it. */
export function stringifyEntry(
  { version, roles, schemes }: Schemes,
  seed: string,
  variant: string,
): string {
  return JSON.stringify({
    version,
    seed,
    variant,
    colors: Object.fromEntries(
      PROJECTS.map(({ id }) => {
        const pairs = schemes[schemeKey(id, seed, variant)]!;

        return [
          id,
          Object.fromEntries(roles.map((role, index) => [role, pairs[index]])),
        ];
      }),
    ),
  });
}
