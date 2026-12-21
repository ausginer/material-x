import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t } from '@ydinjs/tproc/index.js';
import type { TokenPackage } from '@ydinjs/tproc/TokenPackage.js';
import type { ProcessorAdjuster } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import {
  buttonAllowedTokensSelector,
  createButtonExtensions,
  createScopedDeclarationRenderer,
  pressAtRest,
  disabledTokenSelector,
  readToolbarColors,
  fixFullShape,
  groupButtonTokens,
  mainTokenSelector,
  notDisabledTokenSelector,
  omitBaseSpacing,
  omitSelectedShape,
  switchTokenSelector,
} from '../utils.ts';

const GENERAL_SET_NAME = 'md.comp.button';
const FILLED_SET_NAME = 'md.comp.button.filled';

type Sets = typeof GENERAL_SET_NAME | typeof FILLED_SET_NAME;

const specialTokens = {
  'state-layer.opacity': `${GENERAL_SET_NAME}.pressed.state-layer.opacity`,
  'state-layer.color': `${GENERAL_SET_NAME}.pressed.state-layer.color`,
  'press-layer.opacity': `${GENERAL_SET_NAME}.pressed.state-layer.opacity`,
  'focus-layer.opacity': `${GENERAL_SET_NAME}.focused.state-layer.opacity`,
  'focus-layer.color': `${GENERAL_SET_NAME}.focused.state-layer.color`,
  'shape.easing': motionEffects['expressive.fast-spatial'],
  'shape.duration': motionEffects['expressive.fast-spatial.duration'],
  'color.easing': motionEffects['expressive.fast-effects'],
  'color.duration': motionEffects['expressive.fast-effects.duration'],
  'ripple.color': CSSVariable.ref('state-layer.color'),
  'ripple.opacity': CSSVariable.ref('state-layer.opacity'),
  'shadow.color': CSSVariable.ref('container.shadow-color'),
};

const specialUnselectedTokens = {
  'state-layer.color': `${GENERAL_SET_NAME}.unselected.pressed.state-layer.color`,
  'focus-layer.color': `${GENERAL_SET_NAME}.unselected.focused.state-layer.color`,
  'focus-layer.opacity': `${GENERAL_SET_NAME}.focused.state-layer.opacity`,
  'container.color.reverse': `${GENERAL_SET_NAME}.selected.container.color`,
  'label-text.color.reverse': `${GENERAL_SET_NAME}.label-text.selected.color`,
};

const specialSelectedTokens = {
  'state-layer.color': `${GENERAL_SET_NAME}.selected.pressed.state-layer.color`,
  'focus-layer.color': `${GENERAL_SET_NAME}.selected.focused.state-layer.color`,
};

// The button family's default color reads a toolbar's.
const renderer = readToolbarColors(createScopedDeclarationRenderer());

const createPackage = (
  set: Sets,
  adjuster: ProcessorAdjuster = (processor) => processor,
) =>
  adjuster(
    t
      .set(set)
      .group(groupButtonTokens)
      .select(buttonAllowedTokensSelector, omitBaseSpacing)
      .adjustTokens(fixFullShape)
      .renderDeclarations(renderer),
  ).build();

export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage(GENERAL_SET_NAME, (processor) =>
    processor
      .select(mainTokenSelector, notDisabledTokenSelector)
      .append('default', specialTokens)
      .append('default', pressAtRest(GENERAL_SET_NAME))
      .extend(createButtonExtensions()),
  ),
);

export const defaultFilledTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage(FILLED_SET_NAME, (processor) =>
    processor
      .select(mainTokenSelector, notDisabledTokenSelector)
      .extend(createButtonExtensions(defaultTokens.value)),
  ),
);

export const defaultSwitchTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage(GENERAL_SET_NAME, (processor) =>
    processor
      .select(switchTokenSelector, notDisabledTokenSelector, omitSelectedShape)
      .append('unselected.default', specialUnselectedTokens)
      .append('selected.default', specialSelectedTokens)
      .extend(createButtonExtensions()),
  ),
);

export const defaultSwitchFilledTokens: ReadonlySignal<TokenPackage> = computed(
  () =>
    createPackage(FILLED_SET_NAME, (processor) =>
      processor
        .select(
          switchTokenSelector,
          notDisabledTokenSelector,
          omitSelectedShape,
        )
        .append('unselected.default', {
          'focus-layer.color': `${FILLED_SET_NAME}.unselected.focused.state-layer.color`,
          'focus-layer.opacity': `${FILLED_SET_NAME}.focused.state-layer.opacity`,
        })
        .append('selected.default', {
          'focus-layer.color': `${FILLED_SET_NAME}.selected.focused.state-layer.color`,
        })
        .extend(
          createButtonExtensions(
            defaultTokens.value,
            defaultFilledTokens.value,
            defaultSwitchTokens.value,
          ),
        ),
    ),
);

export const disabledTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage(GENERAL_SET_NAME, (processor) =>
    processor
      .select(disabledTokenSelector)
      .extend(createButtonExtensions(defaultTokens.value)),
  ),
);
