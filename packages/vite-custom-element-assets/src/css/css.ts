import { RolldownMagicString, type SourceMapInput } from 'rolldown';
import { escapeTemplateLiteral, loadPropList } from '../utils.ts';
import format from './format.ts';
import { MOTION_MULTIPLIER } from './motion.ts';
import transform from './transform.ts';

const CSS_VARIABLE_NAME_REGEXP = /(--_[\w-]+)/gu;

export type CSSCompilationResult = Readonly<{
  code: string;
  map?: SourceMapInput;
  urls?: readonly URL[];
}>;

export type CompileCSSOptions = Readonly<{
  isProd?: boolean;
}>;

/**
 * Compiles the CSS `code` of the module at `path` to a module whose default
 * export is a `CSSStyleSheet`. An error names the module by `path`.
 */
export async function compileCSS(
  path: string,
  code: string,
  options?: CompileCSSOptions,
): Promise<CSSCompilationResult> {
  const cssPath = path.replace(/\.ts$/u, '');

  const propList = options?.isProd ? await loadPropList() : undefined;
  const css = propList
    ? code.replace(CSS_VARIABLE_NAME_REGEXP, (propName) => {
        const mangled = propList[propName];

        if (!mangled) {
          throw new Error(`Property ${propName} is not collected.`);
        }

        return mangled;
      })
    : code;

  // The document sheet's rule sets the multiplier under its name in this build,
  // and the indicators' style queries read it under that name.
  const motionMultiplier = propList
    ? propList[MOTION_MULTIPLIER]
    : MOTION_MULTIPLIER;

  if (!motionMultiplier) {
    throw new Error(`Property ${MOTION_MULTIPLIER} is not collected.`);
  }

  const { code: processedCode } = transform(
    await format(css, cssPath),
    // The whole path: an error names the module, and many share a file name.
    cssPath,
    {
      minify: options?.isProd,
      sourceMap: options?.isProd,
      motionMultiplier,
      renamedProperties: propList,
    },
  );

  if (!processedCode) {
    return {
      code: `export default new CSSStyleSheet();`,
    };
  }

  const escaped = escapeTemplateLiteral(processedCode);
  const m = new RolldownMagicString(escaped);
  m.prepend('const css = new CSSStyleSheet();css.replaceSync(`');
  m.append('`);export default css;');

  const compiled = m.toString();
  const compiledMap = m
    .generateMap({
      hires: true,
      source: cssPath,
      includeContent: true,
    })
    .toString();

  return {
    code: compiled,
    map: compiledMap,
  };
}
