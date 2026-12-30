/**
 * The Astro integration that adds a page for each project to a build, from the
 * `.astro` file that `SITE_PROJECT_PAGE` names, at `/projects/<project>/`. The
 * site's rows and the `projects` recipe build it. Without the variable it adds
 * nothing.
 */
import type { AstroIntegration } from 'astro';

export function projectPageIntegration(): AstroIntegration {
  return {
    name: 'site-project-page',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        const page = process.env['SITE_PROJECT_PAGE'];

        if (page) {
          injectRoute({ pattern: '/projects/[project]/', entrypoint: page });
        }
      },
    },
  };
}
