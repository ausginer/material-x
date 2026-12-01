import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Param } from '@ydinjs/tproc/selector.js';
import {
  createAllowedTokensSelector,
  type Grouper,
  type GroupSelector,
  type TokenSet,
} from '@ydinjs/tproc/utils.js';
import {
  createTextFieldScopedDeclarationRenderer,
  groupTextFieldTokens,
} from '../../core/styles/field/utils.ts';

const FIELD_PREFIX = 'text-field.';
const MENU_PREFIX = 'menu.';

/**
 * Groups a select set's field tokens, `text-field.*`, as the text field's own
 * set is grouped, and leaves out the menu's.
 */
export const groupSelectFieldTokens: Grouper = (tokenName) =>
  tokenName.startsWith(FIELD_PREFIX)
    ? groupTextFieldTokens(tokenName.slice(FIELD_PREFIX.length))
    : null;

/**
 * Groups a select set's menu tokens, `menu.*`, in the default state under
 * their own names, and leaves out the field's.
 */
export const groupSelectMenuTokens: Grouper = (tokenName) =>
  tokenName.startsWith(MENU_PREFIX) ? { path: 'default', tokenName } : null;

// The field tokens of the select's sets that are deprecated. The height stays
// as a special token.
const DEPRECATED_FIELD_TOKENS = ['caret.color', 'container.height'];

/** Leaves out the deprecated field tokens of a select's set. */
export function notDeprecatedFieldTokenSelector(
  _: string,
  tokenName?: string,
): boolean {
  return !DEPRECATED_FIELD_TOKENS.includes(tokenName!);
}

export const selectMenuAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector([
    'menu.container.color',
    'menu.container.elevation',
    'menu.container.shadow-color',
    'menu.container.shape',
    'menu.list-item.container.height',
    'menu.list-item.label-text.font',
    'menu.list-item.label-text.weight',
    'menu.list-item.label-text.size',
    'menu.list-item.label-text.line-height',
    'menu.list-item.label-text.tracking',
    'menu.list-item.label-text.color',
    'menu.list-item.selected.container.color',
    'menu.list-item.with-leading-icon.leading-icon.color',
    'menu.list-item.with-leading-icon.leading-icon.size',
    'menu.list-item.with-trailing-icon.trailing-icon.color',
    'menu.list-item.with-trailing-icon.trailing-icon.size',
  ]);

/**
 * The menu's values that the select's sets don't give. The container's block
 * padding, the item's inline padding and the gap between its parts are from the
 * specs of M3's baseline menu, https://m3.material.io/components/menus/specs,
 * and no current token of the select's or the baseline menu's sets gives them.
 * A disabled item's opacity is the baseline menu's, which
 * `md.comp.menu.list-item.disabled.label-text.opacity` gave before its
 * deprecation. The state layers are `md.sys.state` opacities over the item's
 * label color, as the list's items draw them. The motion is `md.sys.motion`'s
 * expressive fast spatial curve for the size and its fast effects curve for
 * the fade.
 */
function createSpecialMenuTokens(set: string): TokenSet {
  return {
    'menu.container.padding.block': '8px',
    'menu.list-item.padding.inline': '12px',
    'menu.list-item.gap': '12px',
    'menu.list-item.state-layer.color': `${set}.menu.list-item.label-text.color`,
    'menu.list-item.hover.state-layer.opacity':
      'md.sys.state.hover.state-layer-opacity',
    'menu.list-item.focus.state-layer.opacity':
      'md.sys.state.focus.state-layer-opacity',
    'menu.list-item.pressed.state-layer.opacity':
      'md.sys.state.pressed.state-layer-opacity',
    'menu.list-item.disabled.opacity': '0.38',
    'menu.spatial.easing': motionEffects['expressive.fast-spatial'],
    'menu.spatial.duration': motionEffects['expressive.fast-spatial.duration'],
    'menu.effects.easing': motionEffects['expressive.fast-effects'],
    'menu.effects.duration': motionEffects['expressive.fast-effects.duration'],
  };
}

/**
 * The menu's package of a select's set, on `:host`, or on `:host` with
 * `scope`.
 */
export function createMenuPackage(set: string, scope?: Param): TokenPackage {
  return t
    .set(set)
    .group(groupSelectMenuTokens)
    .select(selectMenuAllowedTokensSelector)
    .append('default', createSpecialMenuTokens(set))
    .renderDeclarations(createTextFieldScopedDeclarationRenderer(scope))
    .build();
}
