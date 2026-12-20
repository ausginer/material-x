import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import type { GroupSelector, TokenSet } from '@ydinjs/tproc/utils.js';
import {
  createFABMenuDeclarationRenderer,
  groupFABMenuTokens,
} from '../utils.ts';

const COLORS = ['tertiary', 'primary', 'secondary'] as const;

/**
 * The motion of the floating layout, which no token of the FAB menu's sets
 * gives: the expressive scheme's default spatial spring for the close button's
 * transformation and the items' entry, and its fast effects for the fades.
 * PROTOTYPE: the candidate for the motion that the owner evaluates.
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
 * `md.comp.fab-menu`, the tokens that every colour shares, on `:host`. The
 * items inherit them through the flat tree. Each name starts with
 * `fab-menu`, so that `mx-menu`'s `--_menu-item-*` reach the items of the
 * menu layout and these don't.
 */
export const commonTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.fab-menu')
    .group(groupFABMenuTokens('fab-menu.'))
    .adjustTokens(fixFullShape)
    .append('default', MOTION_TOKENS)
    .renderDeclarations(createFABMenuDeclarationRenderer())
    .build(),
);

const SIZES = ['medium', 'large'] as const;

/**
 * A full shape: half the close button's height, so that the close button's
 * shape transitions from the FAB's, and a pill elsewhere.
 */
const fixFullShape: ResolveAdjuster = (value, path) =>
  value === 'full'
    ? path.some((entry) => entry.includes('close-button'))
      ? 'calc(var(--_fab-menu-close-button-container-height) / 2)'
      : 'calc(infinity * 1px)'
    : value;

/** The FAB's tokens that the close button's transformation starts from. */
const FAB_START_TOKENS = new Set([
  'fab-menu.fab.container.width',
  'fab-menu.fab.container.height',
  'fab-menu.fab.container.shape',
  'fab-menu.fab.container.color',
  'fab-menu.fab.icon.color',
]);

const selectFABStart: GroupSelector = (_, tokenName) =>
  !!tokenName && FAB_START_TOKENS.has(tokenName);

const selectFABStartColor: GroupSelector = (path, tokenName) =>
  selectFABStart(path, tokenName) && !!tokenName?.endsWith('.color');

/**
 * The FAB's size and shape for each size and its colours for each colour,
 * which the close button starts from when it opens. PROTOTYPE: `tonal` and
 * an extended FAB's width aren't read.
 */
export const fabStartTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> = [
  ...(['regular', ...SIZES] as const).map((size) =>
    computed(() =>
      t
        .set(size === 'regular' ? 'md.comp.fab' : `md.comp.fab.${size}`)
        .group(groupFABMenuTokens('fab-menu.fab.'))
        .select(selectFABStart)
        .renderDeclarations(
          createFABMenuDeclarationRenderer(
            size === 'regular' ? undefined : size,
          ),
        )
        .build(),
    ),
  ),
  ...COLORS.map((color) =>
    computed(() =>
      t
        .set(`md.comp.fab.${color}`)
        .group(groupFABMenuTokens('fab-menu.fab.'))
        .select(selectFABStartColor)
        .renderDeclarations(
          createFABMenuDeclarationRenderer(
            color === 'tertiary' ? undefined : color,
          ),
        )
        .build(),
    ),
  ),
];

/**
 * The close button's set and the items' set of each colour. `tertiary`'s are
 * on `:host`, because the FAB's colour is `tertiary` without the attribute.
 */
export const colorTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  COLORS.flatMap((color) => {
    const renderer = createFABMenuDeclarationRenderer(
      color === 'tertiary' ? undefined : color,
    );

    return [
      computed(() =>
        t
          .set(`md.comp.fab-menu.${color}.close-button`)
          .group(groupFABMenuTokens('fab-menu.close-button.'))
          .renderDeclarations(renderer)
          .build(),
      ),
      computed(() =>
        t
          .set(`md.comp.fab-menu.${color}-container`)
          .group(groupFABMenuTokens('fab-menu.'))
          .renderDeclarations(renderer)
          .build(),
      ),
    ];
  });
