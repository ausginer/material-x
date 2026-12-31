/*
 * The picker's controls (`repo:RD-170` property 8), which the popover and
 * Home's recolor bar hold with one state. This module shows and changes the
 * selection. `picker.ts`, which loads on demand, recolors the page with it.
 */
import { computed, effect, signal, type Signal } from '@preact/signals-core';
import '@ydinjs/material-x/button-group/connected-button-group.js';
import '@ydinjs/material-x/button/switch-button.js';
import '@ydinjs/material-x/switch/switch.js';
import { bindSchemeSwitch } from '../theme/scheme-switch.ts';
import {
  SEEDS,
  STARTING_SEED,
  STARTING_VARIANT,
  VARIANTS,
} from '../theme/seeds.ts';

export type Selection = Readonly<{ seed: string; variant: string }>;

/** The starting selection, which is the default theme's. */
export const STARTING_SELECTION: Selection = {
  seed: STARTING_SEED,
  variant: STARTING_VARIANT,
};

/** The selection of the theme that the head's script applied to the page. */
function readPageSelection(): Selection {
  const { seed, variant } = document.documentElement.dataset;

  return SEEDS.some(({ id }) => id === seed) &&
    VARIANTS.some(({ id }) => id === variant)
    ? { seed: seed!, variant: variant! }
    : STARTING_SELECTION;
}

let pageSelection = readPageSelection();

export const selection: Signal<Selection> = signal(pageSelection);

/**
 * Whether `value` is the selection of the theme that the head's script applied
 * to the page as it loaded or was restored, which neither `picker.ts` nor the
 * visitor has replaced.
 */
export function isPageSelection(value: Selection): boolean {
  return value === pageSelection;
}

// A page that the browser restores from its back/forward cache takes the theme
// that the root names: the one that the head's script applied again, or without
// storage the visit's pick (#807). It is the page's selection, so Home's bar
// doesn't take it for a pick and load the picker, and an unchanged one changes
// nothing.
addEventListener('pageshow', ({ persisted }) => {
  if (persisted) {
    const restored = readPageSelection();

    if (
      restored.seed !== selection.value.seed ||
      restored.variant !== selection.value.variant
    ) {
      pageSelection = restored;
      selection.value = restored;
    }
  }
});

const variant = computed(() =>
  VARIANTS.find(({ id }) => id === selection.value.variant)!,
);

/**
 * Connects the controls in `root` to the selection and to the scheme choice.
 * The HTML of controls at rest shows the starting selection, so each write is
 * a change of it.
 */
export function bindControls(root: HTMLElement): void {
  const seeds = root.querySelector<HTMLElement>('.seeds')!;
  const radios = seeds.querySelectorAll('input');
  const group = root.querySelector('mx-connected-button-group')!;
  const text = root.querySelector('.selection')!;
  // Only a package's page has this line.
  const source = root.querySelector('.seed-source');

  // WebKit doesn't match `:focus-visible` on a radio that an arrow key focuses,
  // so the group notes that an arrow key moved the focus, until the next press
  // in the group or until the popover closes, and its focused swatch then draws
  // the ring (`repo:RD-170` property 8). A press outside or of the palette icon
  // closes the popover, so a swatch that the next opening focuses has a ring
  // only where the engine matches `:focus-visible`.
  const unkey = () => {
    seeds.classList.remove('keyed');
  };
  seeds.addEventListener('keydown', ({ key }) => {
    if (key.startsWith('Arrow')) {
      seeds.classList.add('keyed');
    }
  });
  seeds.addEventListener('pointerdown', unkey);
  // `beforetoggle` runs inside the call that shows or hides the popover.
  // `toggle` runs in a later task, which can come after the opening's first
  // arrow key.
  root.addEventListener('beforetoggle', unkey);

  effect(() => {
    for (const radio of radios) {
      radio.checked = radio.value === selection.value.seed;
    }

    if (group.value !== variant.value.id) {
      group.value = variant.value.id;
    }

    const { dataset } = seeds.querySelector<HTMLInputElement>('input:checked')!;
    const shown = `${dataset['color']} · ${variant.value.label}`;

    if (text.textContent !== shown) {
      text.textContent = shown;
    }

    if (source) {
      source.textContent = dataset['source']!;
    }
  });

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      selection.value = {
        seed: radio.value,
        variant: selection.value.variant,
      };
    });
  }

  // The group is controlled: a member's `change` asks for its value.
  group.addEventListener('change', (event) => {
    const member = event.target as HTMLElementTagNameMap['mx-switch-button'];
    selection.value = { seed: selection.value.seed, variant: member.value! };
  });

  bindSchemeSwitch(root.querySelector('mx-switch')!);
}
