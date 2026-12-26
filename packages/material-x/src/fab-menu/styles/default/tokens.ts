import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { pseudoClass, type Param } from '@ydinjs/tproc/selector.js';
import type { GroupSelector, TokenSet } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import type { FABColor, FABSize } from '../../../fab/fab-like.ts';
import {
  createFABMenuDeclarationRenderer,
  createFABMenuGrouper,
  FAB_MENU_STATES,
  stateOf,
  type FABMenuPart,
} from '../utils.ts';

const DEFAULT_COLOR = 'tertiary';
const DEFAULT_SIZE = 'regular';

/** The default color first, because the others are the changes from it. */
const COLORS: readonly FABColor[] = [DEFAULT_COLOR, 'primary', 'secondary'];
const SIZES: readonly FABSize[] = [DEFAULT_SIZE, 'medium', 'large'];

/**
 * The motion, which no token of the FAB menu's sets gives: the expressive
 * scheme's default spatial spring for what moves and its fast effects for what
 * fades (`repo:RD-196` property 11).
 */
const MOTION_TOKENS: TokenSet = {
  'fab-menu.spatial.easing': motionEffects['expressive.default-spatial'],
  'fab-menu.spatial.duration':
    motionEffects['expressive.default-spatial.duration'],
  'fab-menu.effects.easing': motionEffects['expressive.fast-effects'],
  'fab-menu.effects.duration':
    motionEffects['expressive.fast-effects.duration'],
};

/**
 * `md.comp.fab-menu`, the tokens that every color shares. A full shape is half
 * the part's height, a length, so that the close button's shape can move from
 * the FAB's.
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

const FAB_START_TOKENS: readonly string[] = [
  'fab.container.width',
  'fab.container.height',
  'fab.container.shape',
];

const FAB_START_COLORS: readonly string[] = [
  'fab.container.color',
  'fab.icon.color',
];

/** A package of `names` from a set of the FAB's, each named `fab.*`. */
function createFABStartPackage(
  setName: string,
  names: readonly string[],
  ...params: ReadonlyArray<Param | null>
): TokenPackage {
  const select: GroupSelector = (_, tokenName) =>
    !tokenName || names.includes(tokenName);

  return t
    .set(setName)
    .group((tokenName) => ({ path: 'default', tokenName: `fab.${tokenName}` }))
    .select(select)
    .renderDeclarations(createFABMenuDeclarationRenderer(undefined, ...params))
    .build();
}

/**
 * What the FAB draws for each `size`, `color` and `tonal`, from which the close
 * button opens and to which it closes.
 */
export const fabStartTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> = [
  ...SIZES.map((size) =>
    computed(() =>
      createFABStartPackage(
        size === DEFAULT_SIZE ? 'md.comp.fab' : `md.comp.fab.${size}`,
        FAB_START_TOKENS,
        stateOf(size, DEFAULT_SIZE),
      ),
    ),
  ),
  ...COLORS.map((color) =>
    computed(() =>
      createFABStartPackage(
        `md.comp.fab.${color}`,
        FAB_START_COLORS,
        stateOf(color, DEFAULT_COLOR),
      ),
    ),
  ),
  ...COLORS.map((color) =>
    computed(() =>
      createFABStartPackage(
        `md.comp.fab.${color}-container`,
        FAB_START_COLORS,
        stateOf(color, DEFAULT_COLOR),
        pseudoClass('state', 'tonal'),
      ),
    ),
  ),
];

/** The set of each part in a color, and the prefix of its states' tokens. */
const COLOR_SETS: Readonly<
  Record<FABMenuPart, (color: FABColor) => readonly [set: string, item: string]>
> = {
  'close-button': (color) => [`md.comp.fab-menu.${color}.close-button`, ''],
  'fab-menu-item': (color) => [
    `md.comp.fab-menu.${color}-container`,
    'list-item.',
  ],
};

/** The pressed state's layer is the ripple's wave, drawn at its own opacity. */
const selectDrawn: GroupSelector = (path, tokenName) =>
  !(path === 'pressed' && tokenName?.includes('state-layer'));

function createColorTokens(
  part: FABMenuPart,
): ReadonlyArray<ReadonlySignal<TokenPackage>> {
  const packages = COLORS.map((color) =>
    computed((): TokenPackage => {
      const [setName, item] = COLOR_SETS[part](color);
      const from = `${setName}.${item}`;

      return t
        .set(setName)
        .group(createFABMenuGrouper(part))
        .select(selectDrawn)
        .append('default', {
          [`${part}.state-layer.color`]: `${from}hovered.state-layer.color`,
          [`${part}.state-layer.opacity`]: `${from}hovered.state-layer.opacity`,
          [`${part}.press-layer.opacity`]: `${from}pressed.state-layer.opacity`,
        })
        .extend((m) => {
          const base = color === DEFAULT_COLOR ? null : packages[0]!.value;
          const defaultState = m
            .state('default')
            .extends(base?.effective('default') ?? {});

          for (const state of FAB_MENU_STATES.slice(1)) {
            // The color's own default is last, because a state's values are set
            // on the part, over the default's.
            m.state(state).extends(base?.effective(state) ?? {}, defaultState);
          }
        })
        .renderDeclarations(
          createFABMenuDeclarationRenderer(part, stateOf(color, DEFAULT_COLOR)),
        )
        .build();
    }),
  );

  return packages;
}

/** The close button's set of each color. */
export const closeButtonTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  createColorTokens('close-button');

/** The items' set of each color. */
export const itemTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  createColorTokens('fab-menu-item');
