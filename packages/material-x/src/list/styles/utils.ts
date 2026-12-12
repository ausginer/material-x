import type { ReadonlySignal } from '@preact/signals-core';
import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type {
  DeclarationBlockRenderer,
  TokenPackage,
} from '@ydinjs/tproc/TokenPackage.js';
import {
  createAllowedTokensSelector,
  type GroupResult,
  type GroupSelector,
} from '@ydinjs/tproc/utils.js';

export const LIST_ITEM_STATES = [
  'default',
  'hovered',
  'focused',
  'dragged',
  'pressed',
  'disabled',
] as const;

export const LIST_ITEM_SELECTION_STATES = ['unselected', 'selected'] as const;

const STATE_MAP: Readonly<Record<string, Param>> = {
  hovered: pseudoClass('hover'),
  focused: pseudoClass('focus-within'),
  dragged: pseudoClass('state', 'drag'),
  pressed: pseudoClass('active'),
  disabled: pseudoClass('state', 'disabled'),
};

const SELECTION_MAP: Readonly<Record<string, Param>> = {
  selected: pseudoClass('state', 'selected'),
  unselected: pseudoClass('not', pseudoClass('state', 'selected')),
};

export function groupListItemTokens(tokenName: string): GroupResult | null {
  if (tokenName.startsWith('focus.indicator.')) {
    return {
      path: 'default',
      tokenName,
    };
  }

  if (!tokenName.startsWith('list-item.')) {
    return null;
  }

  const parts = tokenName.slice('list-item.'.length).split('.');

  let selection: string | undefined;
  let state = 'default';

  const nameParts: string[] = [];

  for (const part of parts) {
    if (LIST_ITEM_SELECTION_STATES.includes(part)) {
      selection = part;
      continue;
    }

    if (LIST_ITEM_STATES.includes(part)) {
      state = part;
      continue;
    }

    nameParts.push(part);
  }

  const name = nameParts.join('.');

  // The set's dragged state is the baseline list's. Its elevation is the only
  // one that Material names for a dragged item.
  if (state === 'dragged' && name !== 'container.elevation') {
    return null;
  }

  // The pressed corner applies at rest, under its pressed name, and the
  // container mixes it with the corner at rest by the press (`repo:RD-164`
  // property 4). So no rule sets the corner under `:active`.
  if (state === 'pressed' && name === 'container.expressive.shape') {
    return {
      path: selection ? `${selection}.default` : 'default',
      tokenName: `${name}.pressed`,
    };
  }

  return {
    path: selection ? `${selection}.${state}` : state,
    tokenName: name,
  };
}

export function groupListTokens(tokenName: string): GroupResult | null {
  return {
    path: 'default',
    tokenName,
  };
}

export const listAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector([
    'container.color',
    'container.shape',
    'segmented.gap',
  ]);

export const listItemAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector([
    'bottom-space',
    'between-space',
    'container.color',
    'container.elevation',
    'container.expressive.shape',
    'container.expressive.shape.pressed',
    'container.height',
    'container.opacity',
    'focus.indicator.color',
    'focus.indicator.outline.offset',
    'focus.indicator.thickness',
    'label-text',
    'label-text.color',
    'label-text.font',
    'label-text.line-height',
    'label-text.size',
    'label-text.tracking',
    'label-text.type',
    'label-text.weight',
    'large.leading-video.height',
    'large.leading-video.width',
    'leading-avatar-label',
    'leading-avatar-label.color',
    'leading-avatar-label.font',
    'leading-avatar-label.line-height',
    'leading-avatar-label.size',
    'leading-avatar-label.tracking',
    'leading-avatar-label.type',
    'leading-avatar-label.weight',
    'leading-avatar.color',
    'leading-avatar.shape',
    'leading-avatar.size',
    'leading-icon.color',
    'leading-icon.expressive.size',
    'leading-image.expressive.shape',
    'leading-image.height',
    'leading-image.width',
    'leading-space',
    'leading-video.shape',
    'leading-video.width',
    'one-line.container.height',
    'overline',
    'overline.color',
    'overline.font',
    'overline.line-height',
    'overline.size',
    'overline.tracking',
    'overline.type',
    'overline.weight',
    'selected.container.color',
    'shadow.color',
    'small.leading-video.height',
    'small.leading-video.width',
    'supporting-text',
    'supporting-text.color',
    'supporting-text.font',
    'supporting-text.line-height',
    'supporting-text.size',
    'supporting-text.tracking',
    'supporting-text.type',
    'supporting-text.weight',
    'three-line.container.height',
    'top-space',
    'trailing-icon.color',
    'trailing-icon.expressive.size',
    'trailing-space',
    'trailing-supporting-text',
    'trailing-supporting-text.color',
    'trailing-supporting-text.font',
    'trailing-supporting-text.line-height',
    'trailing-supporting-text.size',
    'trailing-supporting-text.tracking',
    'trailing-supporting-text.type',
    'trailing-supporting-text.weight',
    'two-line.container.height',
  ]);

/**
 * Renders a state's block on one `:host()` that holds the state's condition,
 * and a selection's block on one that holds the selection's condition beside
 * it: `selected.hovered` on `:host(:state(selected):hover)`.
 */
export function createListItemDeclarationRenderer(): DeclarationBlockRenderer {
  return (path, declarations) => {
    const index = path.indexOf('.');
    const selection =
      index < 0 ? undefined : SELECTION_MAP[path.slice(0, index)];
    const state = index < 0 ? path : path.slice(index + 1);

    return {
      path,
      declarations,
      selectors: [selector(':host', selection, STATE_MAP[state])],
    };
  };
}

export function renderListItemStyles(
  tokens: ReadonlyArray<ReadonlySignal<TokenPackage>>,
): string {
  return LIST_ITEM_STATES.flatMap((state) =>
    tokens.map((pack) => pack.value.render({ state })),
  ).join('\n\n');
}

export function renderListItemSelectableStyles(
  tokens: ReadonlyArray<ReadonlySignal<TokenPackage>>,
): string {
  return LIST_ITEM_SELECTION_STATES.flatMap((selection) =>
    LIST_ITEM_STATES.map((state) => `${selection}.${state}`),
  )
    .flatMap((state) => tokens.map((pack) => pack.value.render({ state })))
    .join('\n\n');
}
