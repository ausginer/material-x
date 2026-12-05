// Probe for #472: a TypeDoc plugin that compares the reference's modules with
// core's `package.json` `exports`, and logs an error for each difference.
import { readFileSync } from 'node:fs';

const manifest = new URL(
  '../../../packages/core/package.json',
  import.meta.url,
);

export function load(app: any): void {
  app.converter.on('resolveEnd', (context: any) => {
    const subpaths = Object.keys(
      JSON.parse(readFileSync(manifest, 'utf8')).exports,
    )
      .filter((key) => key !== './package.json')
      .map((key) => key.replace(/^\.\//u, '').replace(/\.js$/u, ''));
    const modules: string[] = (context.project.children ?? []).map(
      (child: any) => child.name,
    );

    for (const subpath of subpaths.filter((s) => !modules.includes(s))) {
      app.logger.error(`no module for ${subpath}`);
    }
    for (const name of modules.filter((m) => !subpaths.includes(m))) {
      app.logger.error(`module ${name} is no subpath`);
    }
    app.logger.info(`${modules.length} modules: ${modules.join(' ')}`);
  });
}
