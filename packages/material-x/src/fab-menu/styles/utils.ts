import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';

/** The part that a package's states are the states of. */
export type FABMenuPart = 'close-button' | 'fab-menu-item';

/** Selects each part in each state, below the FAB menu's host. */
const STATE_SELECTORS: Readonly<
  Record<FABMenuPart, Readonly<Record<string, string>>>
> = {
  'close-button': {
    hovered: '.close:hover',
    focused: '.close:focus-visible',
    pressed: '.close:active',
  },
  'fab-menu-item': {
    hovered: '.items ::slotted(:hover)',
    focused: '.items ::slotted(:state(focus-visible))',
    pressed: '.items ::slotted(:active)',
  },
};

/** The states of a part, in the order in which their rules are written. */
export const FAB_MENU_STATES = [
  'default',
  'hovered',
  'focused',
  'pressed',
] as const;

/**
 * Groups a color's tokens by their state, and names each after its part:
 * `list-item.hovered.icon.color` is `fab-menu-item.icon.color` in `hovered`.
 */
export function createFABMenuGrouper(part: FABMenuPart): Grouper {
  return (tokenName) => {
    const names = tokenName.split('.');
    const state = names.find((name) => name in STATE_SELECTORS[part]);

    return {
      path: state ?? 'default',
      tokenName: [
        part,
        ...names.filter((name) => name !== state && name !== 'list-item'),
      ].join('.'),
    };
  };
}

/**
 * Renders a package on the host, and its states on `part`. An item inherits its
 * values through the flat tree, and a state's values are set on the item. With
 * `params`, the package applies only while the host has each of them.
 */
export function createFABMenuDeclarationRenderer(
  part?: FABMenuPart,
  ...params: ReadonlyArray<Param | null>
): DeclarationBlockRenderer {
  const host = selector(':host', ...params);

  return (path, declarations) => ({
    path,
    declarations,
    selectors: [
      path === 'default' ? host : `${host} ${STATE_SELECTORS[part!][path]!}`,
    ],
  });
}

/** The custom state of `value`, or none for the attribute's default. */
export function stateOf(value: string, defaultValue: string): Param | null {
  return value === defaultValue ? null : pseudoClass('state', value);
}
