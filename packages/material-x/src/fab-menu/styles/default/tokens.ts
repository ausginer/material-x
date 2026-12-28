import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { GroupSelector, TokenSet } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import type { FABColor, FABSize } from '../../../fab/fab-like.ts';
import {
  createFABMenuDeclarationRenderer,
  FAB_MENU_ITEM_STATES,
  groupFABMenuItemTokens,
  stateOf,
} from '../utils.ts';

const DEFAULT_COLOR = 'tertiary';
const DEFAULT_SIZE = 'regular';

/** The default color first, because the others are the changes from it. */
const COLORS: readonly FABColor[] = [DEFAULT_COLOR, 'primary', 'secondary'];
const SIZES: readonly FABSize[] = [DEFAULT_SIZE, 'medium', 'large'];

/**
 * The motion, which no token of the FAB menu's sets gives: the expressive
 * scheme's default spatial spring for what moves, its fast effects for what
 * fades, and its default effects for the change of the icons (`repo:RD-196`
 * property 11).
 */
const MOTION_TOKENS: TokenSet = {
  'fab-menu.spatial.easing': motionEffects['expressive.default-spatial'],
  'fab-menu.spatial.duration':
    motionEffects['expressive.default-spatial.duration'],
  'fab-menu.effects.easing': motionEffects['expressive.fast-effects'],
  'fab-menu.effects.duration':
    motionEffects['expressive.fast-effects.duration'],
  'fab-menu.icon.easing': motionEffects['expressive.default-effects'],
  'fab-menu.icon.duration':
    motionEffects['expressive.default-effects.duration'],
};

/**
 * `md.comp.fab-menu`, the tokens that every color shares. A full shape is half
 * the part's height, a length, so that the FAB's shape can move to the close
 * button's.
 */
export const commonTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.fab-menu')
    .group((tokenName) => ({
      path: 'default',
      tokenName: tokenName.replace(/^menu-item/u, 'fab-menu-item'),
    }))
    .append('default', {
      ...MOTION_TOKENS,
      'close-button.container.shape': `calc(${CSSVariable.ref('close-button.container.height')} / 2)`,
      'fab-menu-item.container.shape': `calc(${CSSVariable.ref('fab-menu-item.container.height')} / 2)`,
    })
    .renderDeclarations(createFABMenuDeclarationRenderer())
    .build(),
);

const selectSize: GroupSelector = (_, tokenName) =>
  !tokenName ||
  tokenName === 'fab.container.width' ||
  tokenName === 'fab.container.height' ||
  tokenName === 'fab.container.shape';

/**
 * The size of the closed FAB for each `size`, which the host's box keeps, and
 * its shape, from which the button moves to the close button's.
 */
export const fabSizeTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  SIZES.map((size) =>
    computed(() =>
      t
        .set(size === DEFAULT_SIZE ? 'md.comp.fab' : `md.comp.fab.${size}`)
        .group((tokenName) => ({
          path: 'default',
          tokenName: `fab.${tokenName}`,
        }))
        .select(selectSize)
        .renderDeclarations(
          createFABMenuDeclarationRenderer(stateOf(size, DEFAULT_SIZE)),
        )
        .build(),
    ),
  );

/** The pressed state's layer is the ripple's wave, drawn at its own opacity. */
const selectDrawn: GroupSelector = (path, tokenName) =>
  !(path === 'pressed' && tokenName?.includes('state-layer'));

/** The items' set of each color. */
export const itemTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  COLORS.map((color) =>
    computed((): TokenPackage => {
      const setName = `md.comp.fab-menu.${color}-container`;
      const from = `${setName}.list-item`;

      return t
        .set(setName)
        .group(groupFABMenuItemTokens)
        .select(selectDrawn)
        .append('default', {
          'fab-menu-item.state-layer.color': `${from}.hovered.state-layer.color`,
          'fab-menu-item.state-layer.opacity': `${from}.hovered.state-layer.opacity`,
          'fab-menu-item.press-layer.opacity': `${from}.pressed.state-layer.opacity`,
        })
        .extend((m) => {
          const base = color === DEFAULT_COLOR ? null : itemTokens[0]!.value;
          const defaultState = m
            .state('default')
            .extends(base?.effective('default') ?? {});

          for (const state of FAB_MENU_ITEM_STATES.slice(1)) {
            // The color's own default is last, because a state's values are set
            // on the item, over the default's.
            m.state(state).extends(base?.effective(state) ?? {}, defaultState);
          }
        })
        .renderDeclarations(
          createFABMenuDeclarationRenderer(stateOf(color, DEFAULT_COLOR)),
        )
        .build();
    }),
  );
