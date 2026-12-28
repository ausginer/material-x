import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import {
  createAllowedTokensSelector,
  type GroupResult,
} from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';

const SET_NAME = 'md.comp.carousel-item';

/** Upstream's name for each interaction state, and the state's path. */
const STATES: Readonly<Record<string, string>> = {
  hover: 'hovered',
  pressed: 'pressed',
  disabled: 'disabled',
};

/**
 * The host matches `:hover` and `:active` only through its box, because the
 * rest of its cell takes no pointer.
 */
const STATE_MAP: Readonly<Record<string, Param>> = {
  hovered: pseudoClass('hover'),
  pressed: pseudoClass('active'),
  disabled: pseudoClass('state', 'disabled'),
};

const SPECIAL_TOKENS = {
  'shadow.color': CSSVariable.ref('container.shadow-color'),
  'state-layer.color': `${SET_NAME}.pressed.state-layer.color`,
  'state-layer.opacity': `${SET_NAME}.pressed.state-layer.opacity`,
  'ripple.color': CSSVariable.ref('state-layer.color'),
  'ripple.opacity': CSSVariable.ref('state-layer.opacity'),
  // `md.comp.carousel-item` names no spring, so the press takes the system's
  // fast spatial one, as a list item's does.
  'press.stiffness': 'md.sys.motion.spring.fast.spatial.stiffness',
  'press.damping': 'md.sys.motion.spring.fast.spatial.damping',
  'focus-layer.color': `${SET_NAME}.focus.state-layer.color`,
  'focus-layer.opacity': `${SET_NAME}.focus.state-layer.opacity`,
};

function groupItemTokens(tokenName: string): GroupResult {
  const [first, ...rest] = tokenName.split('.');
  const state = STATES[first!];

  return state
    ? { path: state, tokenName: rest.join('.') }
    : { path: 'default', tokenName };
}

export const itemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(groupItemTokens)
    .select(
      createAllowedTokensSelector([
        'container.color',
        'container.elevation',
        'container.opacity',
        'container.shadow-color',
        'container.shape',
        'focus.indicator.color',
        'focus.indicator.outline.offset',
        'focus.indicator.thickness',
        'state-layer.color',
        'state-layer.opacity',
      ]),
    )
    .renderDeclarations((path, declarations) => ({
      path,
      declarations,
      selectors: [selector(':host', STATE_MAP[path])],
    }))
    .append('default', SPECIAL_TOKENS)
    .build(),
);
