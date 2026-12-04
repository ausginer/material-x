import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';

const SET_NAME = 'md.comp.nav-bar';

const ITEM = '::slotted(mx-navigation-item)';

/** The bar's own tokens, which its host draws. */
const BAR_TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.height',
  'container.shape',
  'item.between-space',
]);

/*
 * The bar draws no shadow (`components/navigation-bar`, "Differences from M2":
 * "Taller and no drop shadow"). Each item set gives the space between the icon
 * and the label for its layout.
 */
const OMITTED_TOKENS: ReadonlySet<string> = new Set([
  'container.elevation',
  'container.shadow-color',
  'item.active-indicator.icon-label-space',
]);

/*
 * The set gives the state layers' opacities for a selected item only, and the
 * item draws them selected or not.
 */
const STATE_LAYER_OPACITY =
  /^item\.active\.(hovered|focused|pressed)\.state-layer\.opacity$/u;

const groupTokens: Grouper = (tokenName) => {
  if (OMITTED_TOKENS.has(tokenName)) {
    return null;
  }

  if (BAR_TOKENS.has(tokenName)) {
    return { path: 'default', tokenName };
  }

  const opacity = STATE_LAYER_OPACITY.exec(tokenName);

  return {
    path: 'item',
    tokenName: opacity ? `item.${opacity[1]}.state-layer.opacity` : tokenName,
  };
};

/*
 * Values that no token of the set gives, named by hand:
 * - the selected label's weight (`components/navigation-bar`, "Accessibility",
 *   "Visual indicators": "Use a filled icon with a bold label for selected
 *   destinations");
 * - the point of a badge's bottom leading corner, measured from the icon's top
 *   trailing corner: inward along the inline axis and down along the block
 *   axis, for a small badge and a large one (`components/badges`,
 *   "Measurements").
 */
const ITEM_TOKENS = {
  'item.active.label-text.weight':
    'md.sys.typescale.emphasized.label-medium.weight',
  'item.badge.offset.inline': '6px',
  'item.badge.offset.block': '6px',
  'item.badge.large.offset.inline': '12px',
  'item.badge.large.offset.block': '14px',
};

/*
 * A horizontal item is wider than its indicator by this much on each side. No
 * token gives it; it is read from the horizontal item's figure in
 * `components/navigation-bar`, "Measurements" (140dp around a 92dp indicator).
 */
const HORIZONTAL_ITEM_TOKENS = {
  'padding-inline': '24px',
};

const fixFullShape: ResolveAdjuster = createFullShapeFix(
  CSSVariable.ref('shape.full'),
  (entry) => entry.includes('shape'),
);

/**
 * The bar's own values go on its host, and the values that it gives its items
 * on each slotted item, where the item's sheet reads them.
 */
const renderer: DeclarationBlockRenderer = (path, declarations) => ({
  path,
  declarations,
  selectors: [path === 'item' ? ITEM : ':host'],
});

function createItemRenderer(host: string): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [`${host} ${ITEM}`],
  });
}

export const navigationBarTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(groupTokens)
    .adjustTokens(fixFullShape)
    .append('item', ITEM_TOKENS)
    .renderDeclarations(renderer)
    .build(),
);

/** The vertical item set's values, which a bar with no `layout` gives. */
export const verticalItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.item.vertical`)
    .renderDeclarations(
      createItemRenderer(":host(:not([layout='horizontal']))"),
    )
    .build(),
);

/** The horizontal item set's values, which a horizontal bar gives. */
export const horizontalItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(`${SET_NAME}.item.horizontal`)
    .append('default', HORIZONTAL_ITEM_TOKENS)
    .renderDeclarations(createItemRenderer(":host([layout='horizontal'])"))
    .build(),
);
