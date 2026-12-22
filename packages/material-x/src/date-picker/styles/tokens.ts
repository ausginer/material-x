import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

const TYPE = ['color', 'font', 'weight', 'size', 'line-height', 'tracking'];

function type(prefix: string): readonly string[] {
  return TYPE.map((name) => `${prefix}.${name}`);
}

/** The month grid's tokens, which the docked and the modal set both give. */
const GRID_TOKENS = [
  ...type('weekdays.label-text'),
  ...type('date.label-text'),
  'date.state-layer.height',
  'date.unselected.label-text.color',
  'date.unselected.hover.state-layer.color',
  'date.today.label-text.color',
  'date.today.container.outline.width',
  'date.today.container.outline.color',
  'date.today.hover.state-layer.color',
  'date.selected.label-text.color',
  'date.selected.container.color',
  'date.selected.hover.state-layer.color',
  'date.hover.state-layer.opacity',
  'date.focus.state-layer.opacity',
  'date.pressed.state-layer.opacity',
];

const DOCKED_TOKENS: ReadonlySet<string> = new Set([
  ...GRID_TOKENS,
  'container.color',
  'container.shape',
  'container.elevation',
  'container.width',
  'header.height',
  'date.container.height',
  'date.unselected.outside-month.label-text.color',
  'date.unselected.outside-month.label-text.opacity',
  ...type('menu-button.label-text'),
  'menu-button.container.height',
  'menu-button.icon.size',
  'menu-button.icon.color',
  'menu-button.disabled.label-text.color',
  'menu-button.disabled.label-text.opacity',
  'menu-button.hover.state-layer.color',
  'menu-button.hover.state-layer.opacity',
  'menu-button.focus.state-layer.opacity',
  'menu-button.pressed.state-layer.opacity',
  ...type('menu.list-item.label-text'),
  'menu.list-item.container.height',
  'menu.list-item.selected.container.color',
  'menu.list-item.selected.leading-icon.color',
  'menu.list-item.selected.leading-icon.size',
  'menu.list-item.hover.state-layer.color',
  'menu.list-item.hover.state-layer.opacity',
  'menu.list-item.focus.state-layer.opacity',
  'menu.list-item.pressed.state-layer.opacity',
]);

const MODAL_TOKENS: ReadonlySet<string> = new Set([
  ...GRID_TOKENS,
  'container.color',
  'container.shape',
  'container.elevation',
  'container.width',
  'header.container.height',
  ...type('header.headline'),
  ...type('header.supporting-text'),
  ...type('year-selection.year.label-text'),
  'year-selection.year.container.height',
  'year-selection.year.container.width',
  'year-selection.year.unselected.label-text.color',
  'year-selection.year.unselected.hover.state-layer.color',
  'year-selection.year.selected.label-text.color',
  'year-selection.year.selected.container.color',
  'year-selection.year.selected.hover.state-layer.color',
  'year-selection.year.hover.state-layer.opacity',
  'year-selection.year.focus.state-layer.opacity',
  'year-selection.year.pressed.state-layer.opacity',
  'range-selection.container.shape',
  'range-selection.container.elevation',
  'range-selection.header.container.height',
  ...type('range-selection.header.headline'),
  ...type('range-selection.month.subhead'),
  'range-selection.active-indicator.container.color',
  'range-selection.active-indicator.container.height',
  'range-selection.date.in-range.label-text.color',
  'range-selection.date.in-range.hover.state-layer.color',
]);

const INPUT_TOKENS: ReadonlySet<string> = new Set(['container.width']);

function createGrouper(
  tokens: ReadonlySet<string>,
  prefix: string = '',
): Grouper {
  return (tokenName) =>
    tokens.has(tokenName)
      ? { path: 'default', tokenName: `${prefix}${tokenName}` }
      : null;
}

/*
 * Values that no token of the date pickers gives: the scrim and the fades of
 * `mx-dialog`, and the width of the focus ring, whose offset is inward because
 * the scroll containers clip.
 */
const FOCUS_TOKENS: TokenSet = {
  'focus.indicator.thickness': 'md.sys.state.focus-indicator.thickness',
  'focus.indicator.color': 'md.sys.color.secondary',
};

const DIALOG_TOKENS: TokenSet = {
  ...FOCUS_TOKENS,
  'scrim.color': 'md.sys.color.scrim',
  'scrim.opacity': 0.32,
  'divider.color': 'md.sys.color.outline-variant',
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
  'exit.easing': motionEffects['expressive.fast-effects'],
  'exit.duration': motionEffects['expressive.fast-effects.duration'],
};

const POPUP_TOKENS: TokenSet = {
  ...FOCUS_TOKENS,
  'divider.color': 'md.sys.color.outline-variant',
  'effects.easing': motionEffects['expressive.fast-effects'],
  'effects.duration': motionEffects['expressive.fast-effects.duration'],
  'spatial.easing': motionEffects['expressive.fast-spatial'],
  'spatial.duration': motionEffects['expressive.fast-spatial.duration'],
};

/**
 * `md.comp.date-picker.docked`, on the calendar, because the host has the text
 * field's tokens, some of which have the same names.
 */
export const dockedTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.date-picker.docked')
    .group(createGrouper(DOCKED_TOKENS))
    .append('default', POPUP_TOKENS)
    .renderDeclarations((path, declarations) => ({
      path,
      declarations,
      selectors: ['.popup'],
    }))
    .build(),
);

export const modalTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.date-picker.modal')
    .group(createGrouper(MODAL_TOKENS))
    .append('default', DIALOG_TOKENS)
    .build(),
);

export const inputTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.date-input.modal')
    .group(createGrouper(INPUT_TOKENS, 'input.'))
    .build(),
);
