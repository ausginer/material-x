import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

function type(prefix: string): readonly string[] {
  return ['color', 'font', 'weight', 'size', 'line-height', 'tracking'].map(
    (name) => `${prefix}.${name}`,
  );
}

const MODAL_TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.shape',
  'container.elevation',
  'container.width',
  'header.container.height',
  ...type('header.headline'),
  ...type('header.supporting-text'),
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
]);

/*
 * Values that no token of the date pickers gives:
 * - the fade of `mx-dialog`, `md.sys.motion`'s expressive default and fast
 *   effects;
 * - the focus indicator, whose offset the sheet gives, because the scroll
 *   containers clip an outward one;
 * - the color of the dividers (`components/date-pickers`, "Specs", the modal
 *   date picker's figures), and the state layer of the month button.
 */
const NAMED_TOKENS: TokenSet = {
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
  'exit.easing': motionEffects['expressive.fast-effects'],
  'exit.duration': motionEffects['expressive.fast-effects.duration'],
  'focus.indicator.thickness': 'md.sys.state.focus-indicator.thickness',
  'focus.indicator.color': 'md.sys.color.secondary',
  'divider.color': 'md.sys.color.outline-variant',
  'year-button.hover.state-layer.opacity':
    'md.sys.state.hover.state-layer-opacity',
  'year-button.pressed.state-layer.opacity':
    'md.sys.state.pressed.state-layer-opacity',
};

function createGrouper(
  tokens: ReadonlySet<string>,
  prefix: string = '',
): Grouper {
  return (tokenName) =>
    tokens.has(tokenName)
      ? { path: 'default', tokenName: `${prefix}${tokenName}` }
      : null;
}

/** `md.comp.date-picker.modal`: the dialog, its calendar and its years. */
export const modalTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.date-picker.modal')
    .group(createGrouper(MODAL_TOKENS))
    .append('default', NAMED_TOKENS)
    .build(),
);

/** `md.comp.date-input.modal`: the dialog's width with the text field. */
export const inputTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.date-input.modal')
    .group(createGrouper(new Set(['container.width']), 'input.'))
    .build(),
);
