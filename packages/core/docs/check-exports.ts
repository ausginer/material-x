import { type Application, Converter } from 'typedoc';
import manifest from '../package.json' with { type: 'json' };

/**
 * A TypeDoc plugin that compares the API reference's modules with the subpaths
 * of core's `package.json` `exports`, other than `./package.json` (#472). A
 * subpath's module is named by the subpath without the leading `./` and the
 * `.js` extension. Each subpath with no module, and each module that is no
 * subpath, is logged as an error, so the build fails and names it.
 */
export function load(app: Application): void {
  const subpaths = Object.keys(manifest.exports)
    .filter((key) => key !== './package.json')
    .map((key) => key.replace(/^\.\/|\.js$/gu, ''));

  app.converter.on(Converter.EVENT_RESOLVE_END, (context) => {
    const modules = new Set(
      context.project.children?.map((child) => child.name),
    );

    for (const subpath of subpaths) {
      if (!modules.delete(subpath)) {
        app.logger.error(`No module for the subpath ${subpath}`);
      }
    }
    for (const name of modules) {
      app.logger.error(`The module ${name} is no subpath of exports`);
    }
  });
}
