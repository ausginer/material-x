import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';

const SET_NAME = 'md.comp.nav-rail';

const ITEM = '::slotted(mx-navigation-item)';

/*
 * The set gives the state layers' opacities for a selected item only, and the
 * item draws them selected or not.
 */
const STATE_LAYER_OPACITY =
  /^item\.active\.(hovered|focused|pressed)\.state-layer\.opacity$/u;

/** Every token of the set is an item's colour or state layer. */
const groupRailTokens: Grouper = (tokenName) => {
  const opacity = STATE_LAYER_OPACITY.exec(tokenName);

  return {
    path: 'item',
    tokenName: opacity ? `item.${opacity[1]}.state-layer.opacity` : tokenName,
  };
};

/*
 * Values that no token gives, named by hand:
 * - the menu's row, and the space between the row and the FAB, read from the
 *   figures of `components/navigation-rail`, "Specs", "Common layouts": with
 *   a menu and a FAB, the menu's row spans 44dp to 100dp and the FAB starts at
 *   104dp;
 * - the FAB's resting level ("Guidelines", "FAB": "the FAB's resting
 *   elevation should be level 0");
 * - the motion of the rail's width, a large element's default speed
 *   (`styles/motion/overview`, "Spring tokens", "Speed").
 */
const RAIL_TOKENS = {
  'menu.row-height': '56px',
  'menu.fab-space': '4px',
  'fab.level': 'md.sys.elevation.level0',
  'width.duration': motionEffects['expressive.default-spatial.duration'],
  'width.easing': motionEffects['expressive.default-spatial'],
};

/** Reads only the tokens that a group names, each under the name it gives. */
function pick(
  tokens: Readonly<Record<string, readonly [path: string, name: string]>>,
): Grouper {
  return (tokenName) => {
    const entry = tokens[tokenName];
    return entry ? { path: entry[0], tokenName: entry[1] } : null;
  };
}

/*
 * The collapsed rail's own values. The rail draws no shadow, since its
 * `container.elevation` is level 0. The 80dp narrow rail isn't drawn.
 *
 * `item.vertical.active-indicator.width` is the collapsed item's indicator
 * width, which the rail's column is computed from. The expanded set's
 * `container.width.maximum` is given on every rail, so that a collapse from a
 * page's wider inline size starts at the maximum.
 */
const COLLAPSED_TOKENS = {
  'container.color': ['default', 'container.color'],
  'container.width': ['default', 'container.width'],
  'container.shape': ['default', 'container.shape'],
  'top-space': ['default', 'top-space'],
  'item.vertical-space': ['default', 'item.vertical-space'],
} as const;

/*
 * The expanded rail's own values. It draws no shadow either. The modal rail's
 * tokens and the two deprecated ones aren't read.
 */
const EXPANDED_TOKENS = {
  'container.color': ['default', 'container.color'],
  'container.shape': ['default', 'container.shape'],
  'container.width.minimum': ['default', 'container.width.minimum'],
  'top-space': ['default', 'top-space'],
} as const;

/*
 * The item set's values. The rail's header reads the space after it. Each
 * item layout's set gives its own space between the icon and the label. The
 * item draws no container, so its shape isn't read, and the short item's
 * height equals the horizontal indicator's height that the item reads.
 */
const ITEM_SET_TOKENS = {
  'icon.size': ['item', 'item.icon.size'],
  'active-indicator.shape': ['item', 'item.active-indicator.shape'],
  'active-indicator.leading-space': ['item', 'active-indicator.leading-space'],
  'active-indicator.trailing-space': [
    'item',
    'active-indicator.trailing-space',
  ],
  'container.height': ['item', 'item.container.height'],
  'container.vertical-space': ['item', 'container.between-space'],
  'header-space-minimum': ['default', 'header-space-minimum'],
} as const;

/** Each item layout's set, under the names that the item's sheet reads. */
const groupItemLayoutTokens: Grouper = (tokenName) => {
  // The vertical set's `leading-space` and `trailing-space` are the icon's
  // spaces inside the active indicator, which the indicator, centred on the
  // icon, already draws. The item has no inline padding, so its label is as
  // wide as the item.
  if (
    tokenName.startsWith('full-width.') ||
    tokenName === 'leading-space' ||
    tokenName === 'trailing-space'
  ) {
    return null;
  }

  return {
    path: 'default',
    tokenName:
      tokenName === 'icon-label-space'
        ? 'active-indicator.icon-label-space'
        : tokenName,
  };
};

const fixFullShape: ResolveAdjuster = createFullShapeFix(
  CSSVariable.ref('shape.full'),
  (entry) => entry.includes('shape'),
);

/**
 * The rail's own values go on its host, and the values that it gives its
 * items on each slotted item, where the item's sheet reads them.
 */
function createRenderer(host: string): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [path === 'item' ? `${host} ${ITEM}` : host],
  });
}

function createItemRenderer(host: string): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [`${host} ${ITEM}`],
  });
}

export const navigationRailTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(groupRailTokens)
    .append('default', RAIL_TOKENS)
    .renderDeclarations(createRenderer(':host'))
    .build(),
);

export const collapsedRailTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.collapsed`)
    .group(pick(COLLAPSED_TOKENS))
    .adjustTokens(fixFullShape)
    .append('default', {
      'item.vertical.active-indicator.width': `${SET_NAME}.item.vertical.active-indicator.width`,
      'container.width.maximum': `${SET_NAME}.expanded.container.width.maximum`,
    })
    .renderDeclarations(createRenderer(':host'))
    .build(),
);

export const expandedRailTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.expanded`)
    .group(pick(EXPANDED_TOKENS))
    .adjustTokens(fixFullShape)
    .renderDeclarations(createRenderer(':host([expanded])'))
    .build(),
);

export const railItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.item`)
    .group(pick(ITEM_SET_TOKENS))
    .adjustTokens(fixFullShape)
    .renderDeclarations(createRenderer(':host'))
    .build(),
);

/** The vertical item set's values, which a collapsed rail gives. */
export const verticalItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.item.vertical`)
    .group(groupItemLayoutTokens)
    .append('default', {
      'item.active.label-text.weight':
        'md.sys.typescale.emphasized.label-medium.weight',
    })
    .renderDeclarations(createItemRenderer(':host(:not([expanded]))'))
    .build(),
);

/** The horizontal item set's values, which an expanded rail gives. */
export const horizontalItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.item.horizontal`)
    .group(groupItemLayoutTokens)
    .append('default', {
      'item.active.label-text.weight':
        'md.sys.typescale.emphasized.label-large.weight',
    })
    .renderDeclarations(createItemRenderer(':host([expanded])'))
    .build(),
);
