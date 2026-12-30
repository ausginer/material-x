import type { ColorPair } from './schemes.ts';

/**
 * The color roles of each project, as the rules of a style sheet. The root of a
 * project's page and each part of a page that stands for a project name it in
 * `data-project`, and the elements below read the roles there. The first
 * project's roles are also those of a page without a project. `colors` has each
 * project's pairs in the order of `roles`.
 *
 * The layout inlines this function's source in the head, for
 * `applyStoredTheme`, so it refers to nothing outside itself.
 */
export function renderColors(
  projects: readonly string[],
  roles: readonly string[],
  colors: ReadonlyArray<readonly ColorPair[]>,
): string {
  return projects
    .map((project, index) => {
      const values = roles.map(
        (role, position) =>
          `--md-sys-color-${role}:light-dark(${colors[index]![position]!.join()})`,
      );

      // A project's rule follows the root's, so it governs on the root too.
      return `${index === 0 ? ':root,' : ''}[data-project="${project}"]{${values.join(';')}}`;
    })
    .join('\n');
}
