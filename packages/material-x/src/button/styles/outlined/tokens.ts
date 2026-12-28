import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t } from '@ydinjs/tproc/index.js';
import type { TokenPackage } from '@ydinjs/tproc/TokenPackage.js';
import type { ProcessorAdjuster } from '@ydinjs/tproc/utils.js';
import {
  defaultFilledTokens,
  defaultSwitchFilledTokens,
  defaultSwitchTokens,
  defaultTokens,
} from '../default/tokens.ts';
import {
  buttonAllowedTokensSelector,
  mainTokenSelector,
  switchTokenSelector,
  createButtonExtensions,
  createScopedDeclarationRenderer,
  fixFullShape,
  groupButtonTokens,
  notDisabledTokenSelector,
  omitBaseSpacing,
  omitSelectedShape,
} from '../utils.ts';

const SET_NAME = 'md.comp.button.outlined';

const specialTokens = {
  'container.color': 'transparent',
  'state-layer.color': `${SET_NAME}.pressed.state-layer.color`,
  'press-layer.opacity': `${SET_NAME}.pressed.state-layer.opacity`,
  'focus-layer.color': `${SET_NAME}.focused.state-layer.color`,
};

const specialUnselectedSwitchTokens = {
  'focus-layer.color': `${SET_NAME}.unselected.focused.state-layer.color`,
};

// Material draws no outline on a selected outlined button. The border keeps its
// width, so checking doesn't resize the button, and the container's background
// fills it.
const specialSelectedTokens = {
  'outline.color': 'transparent',
  'state-layer.color': `${SET_NAME}.selected.pressed.state-layer.color`,
  'focus-layer.color': `${SET_NAME}.selected.focused.state-layer.color`,
};

// A disabled selected button keeps its container and still has no outline. An
// icon button's sheet takes the container from an outlined button that is
// disabled and not selected, so the opacity is stated for this state too.
const specialSelectedDisabledTokens = {
  'container.opacity': `${SET_NAME}.disabled.container.opacity`,
  'outline.color': 'transparent',
};

const renderer = createScopedDeclarationRenderer({
  name: 'color',
  value: 'outlined',
});

const createPackage = (
  adjuster: ProcessorAdjuster = (processor) => processor,
) =>
  adjuster(
    t
      .set(SET_NAME)
      .group(groupButtonTokens)
      .select(buttonAllowedTokensSelector, omitBaseSpacing)
      .adjustTokens(fixFullShape)
      .renderDeclarations(renderer),
  ).build();

export const outlinedTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(mainTokenSelector)
      .append('default', specialTokens)
      .extend(
        createButtonExtensions(defaultTokens.value, defaultFilledTokens.value),
      ),
  ),
);

export const outlinedSwitchTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(switchTokenSelector, notDisabledTokenSelector, omitSelectedShape)
      .append('unselected.default', specialUnselectedSwitchTokens)
      .append('selected.default', specialSelectedTokens)
      .append('selected.disabled', specialSelectedDisabledTokens)
      .extend(
        createButtonExtensions(
          defaultTokens.value,
          defaultFilledTokens.value,
          defaultSwitchTokens.value,
          defaultSwitchFilledTokens.value,
        ),
      ),
  ),
);
