import { pseudoClass, selector } from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';

/**
 * Groups every token of a FAB menu set in the default state, under its name in
 * the set, with `prefix` before it. The states' tokens keep their state in
 * their names, because the parts that draw them aren't the host.
 */
export function groupFABMenuTokens(prefix = ''): Grouper {
  return (tokenName) => ({
    path: 'default',
    tokenName: `${prefix}${tokenName}`,
  });
}

/** Renders a package on `:host`, or on `:host` in the colour `color`. */
export function createFABMenuDeclarationRenderer(
  color?: string,
): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [selector(':host', color ? pseudoClass('state', color) : null)],
  });
}
