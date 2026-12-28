import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';

/** Selects an item in each state, below the FAB menu's host. */
const ITEM_STATE_SELECTORS: Readonly<Record<string, string>> = {
  hovered: '.items ::slotted(:hover)',
  focused: '.items ::slotted(:state(focus-visible))',
  pressed: '.items ::slotted(:active)',
};

/** The states of an item, in the order in which their rules are written. */
export const FAB_MENU_ITEM_STATES = [
  'default',
  'hovered',
  'focused',
  'pressed',
] as const;

/**
 * Groups a color's item tokens by their state, and names each after the item:
 * `list-item.hovered.icon.color` is `fab-menu-item.icon.color` in `hovered`.
 */
export const groupFABMenuItemTokens: Grouper = (tokenName) => {
  const names = tokenName.split('.');
  const state = names.find((name) => name in ITEM_STATE_SELECTORS);

  return {
    path: state ?? 'default',
    tokenName: [
      'fab-menu-item',
      ...names.filter((name) => name !== state && name !== 'list-item'),
    ].join('.'),
  };
};

/**
 * Renders a package on the host, and its states on the items. An item inherits
 * its values through the flat tree, and a state's values are set on the item.
 * With `params`, the package applies only while the host has each of them.
 */
export function createFABMenuDeclarationRenderer(
  ...params: ReadonlyArray<Param | null>
): DeclarationBlockRenderer {
  const host = selector(':host', ...params);

  return (path, declarations) => ({
    path,
    declarations,
    selectors: [
      path === 'default' ? host : `${host} ${ITEM_STATE_SELECTORS[path]!}`,
    ],
  });
}

/** The custom state of `value`, or none for the attribute's default. */
export function stateOf(value: string, defaultValue: string): Param | null {
  return value === defaultValue ? null : pseudoClass('state', value);
}
