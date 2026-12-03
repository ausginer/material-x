import { pseudoClass, selector } from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper, GroupSelector } from '@ydinjs/tproc/utils.js';

const ITEM_PREFIX = 'menu-item.';

/**
 * Groups a menu set's tokens in the default state. The item's tokens keep
 * their names, `menu-item.*`, and the others are named `menu.*`, so that each
 * custom property that the menu's host passes to its content names the menu.
 */
export const groupMenuTokens: Grouper = (tokenName) => ({
  path: 'default',
  tokenName: tokenName.startsWith(ITEM_PREFIX)
    ? tokenName
    : `menu.${tokenName}`,
});

/**
 * The item's tokens of parts that the menu doesn't draw. The selected item's
 * are drawn by `mx-option`, which shares the item's styles. A selected
 * disabled option draws its selected colours, so of its tokens only the
 * opacities are drawn.
 */
const UNDRAWN_ITEM_PREFIXES = ['menu-item.active.', 'menu-item.container.'];

const SELECTED_DISABLED_PREFIX = 'menu-item.selected.disabled.';

/**
 * Selects the container's tokens and the item's, and leaves out the
 * horizontal menu's, the group's, the section label's and the icon button's.
 * The item's container colour is the container's in both colour styles, so
 * the item draws none.
 */
export const menuTokenSelector: GroupSelector = (_, tokenName) =>
  !tokenName ||
  tokenName.startsWith('menu.container.') ||
  (tokenName.startsWith(ITEM_PREFIX) &&
    tokenName !== 'menu-item.color' &&
    !UNDRAWN_ITEM_PREFIXES.some((prefix) => tokenName.startsWith(prefix)) &&
    !(
      tokenName.startsWith(SELECTED_DISABLED_PREFIX) &&
      tokenName.endsWith('.color')
    ));

/** Renders a package on `:host`, or on `:host` in the colour style `color`. */
export function createMenuDeclarationRenderer(
  color?: string,
): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [selector(':host', color ? pseudoClass('state', color) : null)],
  });
}
