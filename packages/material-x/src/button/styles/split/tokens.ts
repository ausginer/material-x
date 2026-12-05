import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t } from '@ydinjs/tproc/index.js';
import { pseudoClass, selector } from '@ydinjs/tproc/selector.js';
import type {
  DeclarationBlockRenderer,
  TokenPackage,
} from '@ydinjs/tproc/TokenPackage.js';
import {
  createAllowedTokensSelector,
  createDefaultFirstSorter,
  type ProcessorAdjuster,
} from '@ydinjs/tproc/utils.js';
import type { TupleToUnion } from 'type-fest';
import {
  mainTokenSelector,
  createButtonExtensions,
  fixFullShape,
  groupButtonTokens,
  notDisabled,
} from '../utils.ts';

const SET_BASE_NAME = 'md.comp.split-button';
const SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
type Sizes = TupleToUnion<typeof SIZES>;

export const splitDefaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'menu-button.press.easing': motionEffects['standard.fast-spatial'],
      'menu-button.press.duration':
        motionEffects['standard.fast-spatial.duration'],
    })
    .build(),
);

const sizeAllowedTokensSelector = createAllowedTokensSelector([
  'trailing-button.icon.size',
  'inner-corner.corner-size',
  'leading-button.leading-space',
  'leading-button.trailing-space',
  'trailing-button.leading-space',
  'trailing-button.trailing-space',
]);

function isDefaultSize(size: Sizes) {
  return size === 'small';
}

const PARTS = ':is(mx-button, mx-icon-button)';

/**
 * Renders a size's declarations onto the split button's two parts. A
 * declaration from the split button's tree beats the connected group's
 * `::slotted` declarations and the values that a part inherits from the group,
 * whatever their specificity. A hovered part of an enabled split button, and a
 * part with the keyboard's focus, take the hovered package: Material gives no
 * focused inner corner and draws it as the hovered one. A part's host matches
 * `:focus` and never `:focus-visible`, so the keyboard's focus is the group's
 * `focus-visible` state. Only a pressed part of an enabled split button takes
 * the pressed package.
 *
 * Each state's selector is one pseudo-class more specific than its size's
 * resting one, and pressed, rendered after hovered and focused, wins over them.
 */
function createPartRenderer(size: Sizes): DeclarationBlockRenderer {
  const host = selector(
    ':host',
    isDefaultSize(size) ? null : pseudoClass('state', size),
  );

  return (path, declarations) => {
    switch (path) {
      case 'default':
        return { path, declarations, selectors: [`${host} ${PARTS}`] };
      case 'hovered':
        return {
          path,
          declarations,
          selectors: [
            `${host} ${PARTS}:hover${notDisabled}`,
            `${host} :where(mx-connected-button-group:state(focus-visible)) > ${PARTS}:focus`,
          ],
        };
      case 'pressed':
        return {
          path,
          declarations,
          selectors: [`${host} ${PARTS}:active${notDisabled}`],
        };
      default:
        return null;
    }
  };
}

const createPackage = (
  size: Sizes,
  adjuster: ProcessorAdjuster = (processor) => processor,
) =>
  adjuster(
    t
      .set(`${SET_BASE_NAME}.${size}`)
      .group(groupButtonTokens)
      .select(sizeAllowedTokensSelector)
      .extend(createButtonExtensions())
      .adjustTokens(fixFullShape)
      .renderDeclarations(createPartRenderer(size)),
  ).build();

export const sizeTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  SIZES.toSorted(createDefaultFirstSorter(isDefaultSize)).map((size) =>
    computed(() =>
      createPackage(size, (processor) => processor.select(mainTokenSelector)),
    ),
  );
