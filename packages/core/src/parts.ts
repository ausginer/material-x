/**
 * A part is a hook's own markup: the elements that exist only for the hook's
 * behavior, declared once, in the hook's module. A component's template marks
 * where a part goes with a comment, `<!--#name-->`, and the component's class
 * lists its parts with {@link withParts}. The build of
 * `@ydinjs/vite-traits-plugin` and `@ydinjs/vite-custom-element-assets`
 * composes the template with its parts' markup and removes the declarations,
 * so nothing of a part ships but its markup.
 *
 * ```ts
 * // ripple.ts, beside the hook
 * import { definePart } from '@ydinjs/core/parts.js';
 * import rippleTemplate from './ripple.tpl.html' with { type: 'html' };
 *
 * export const $ripple = definePart('ripple', rippleTemplate);
 *
 * // button.ts, whose button.tpl.html holds <!--#ripple-->
 * import { withParts } from '@ydinjs/core/parts.js';
 * import { $ripple } from './ripple.ts';
 *
 * @withParts($ripple)
 * export default class Button extends ControlledElement {}
 * ```
 *
 * A part is composed in the build of the package that lists it, from source:
 * a descriptor imported from another package's built JavaScript fails the
 * build.
 *
 * @module
 */

declare const PART_NAME: unique symbol;

/**
 * A part's descriptor, which {@link definePart} declares and
 * {@link withParts} lists. It exists only for the build, which removes it.
 *
 * @typeParam N - The part's name, which its marker `<!--#N-->` carries.
 */
export type Part<N extends string = string> = Readonly<{
  [PART_NAME]: N;
}>;

/**
 * Declares a part, written only as
 * `export const $name = definePart('name', template, [$sub, …])` at a module's
 * top level. Any other use fails the build, as does a descriptor read as a
 * value anywhere but in a `definePart` list or a {@link withParts} list.
 *
 * @param name - The name of the part's marker, `<!--#name-->`: a string
 *   literal of lowercase letters, digits and hyphens that starts with a letter.
 * @param template - The default import of the `.tpl.html` file that holds the
 *   part's markup.
 * @param parts - The part's sub-parts, an array literal of descriptors, each
 *   imported from the module that declares it. A sub-part's marker is in this
 *   part's markup, and only that marker is filled with it.
 * @throws {Error} Always: a module that declares a part runs only once the
 *   build has removed the declaration.
 */
export function definePart<const N extends string>(
  _name: N,
  _template: HTMLTemplateElement,
  _parts?: readonly Part[],
): Part<N> {
  throw new Error(
    'definePart() is compiled by @ydinjs/vite-traits-plugin; build the module',
  );
}

/**
 * Lists the parts of the decorated class, written `@withParts($a, $b, …)` above
 * a module-scope class, with each descriptor imported from the module that
 * declares it. The build fills each marker of a listed part in the templates
 * that the class's module imports, and removes the decorator. A class may have
 * more than one `@withParts`, and its parts are the union of their lists.
 *
 * Each listed part's marker is in one of the module's `.tpl.html` files, and a
 * part is listed once.
 *
 * @param parts - The descriptors of the class's parts.
 * @throws {Error} Always: a class with parts runs only once the build has
 *   removed the decorator.
 */
export function withParts(
  ..._parts: readonly Part[]
): <C extends abstract new (...args: any) => unknown>(
  value: C,
  context: ClassDecoratorContext<C>,
) => void {
  throw new Error(
    '@withParts is compiled by @ydinjs/vite-traits-plugin; build the module',
  );
}
