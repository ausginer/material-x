/*
 * The picker's controls and the picked theme (`repo:RD-170` properties 3, 5
 * and 8). The palette icon loads this module on its first press, with the
 * schemes.
 */
import { computed, effect, signal } from '@preact/signals-core';
import '@ydinjs/material-x/button-group/connected-button-group.js';
import '@ydinjs/material-x/button/switch-button.js';
import shapeCSS from '@ydinjs/material-x/shape/cookie-9-sided.css?inline';
import '@ydinjs/material-x/switch/switch.js';
import { bindSchemeControl } from '../theme/scheme-switch.ts';
import type { ColorPair, Schemes } from '../theme/schemes.ts';
import {
  schemeKey,
  SEEDS,
  STARTING_SEED,
  STARTING_VARIANT,
  THEME_KEY,
  VARIANTS,
} from '../theme/seeds.ts';
import pickerCSS from './picker.styles.css?inline';

type Selection = Readonly<{ seed: string; variant: string }>;

type StoredTheme = Selection &
  Readonly<{ version: string; colors: Readonly<Record<string, ColorPair>> }>;

function isStarting({ seed, variant }: Selection): boolean {
  return seed === STARTING_SEED && variant === STARTING_VARIANT;
}

/**
 * The stored selection when its colours are one of the schemes, which the
 * head's script has then applied, or the starting selection.
 */
function readSelection({ version, roles, schemes }: Schemes): Selection {
  try {
    const entry = JSON.parse(
      localStorage.getItem(THEME_KEY) ?? 'null',
    ) as StoredTheme | null;
    const colors =
      entry?.version === version &&
      schemes[schemeKey(entry.seed, entry.variant)];

    if (
      colors &&
      roles.every(
        (role, index) => entry.colors[role]?.join() === colors[index]!.join(),
      )
    ) {
      return { seed: entry.seed, variant: entry.variant };
    }
  } catch {
    // Without storage, or with an entry that isn't a theme, the page has the
    // default theme.
  }

  return { seed: STARTING_SEED, variant: STARTING_VARIANT };
}

/**
 * Puts the picker's controls in `popover` and connects them to one selection.
 * Choosing a seed or a variant recolours the page at once and stores the
 * theme. Choosing the starting selection removes the stored theme, and the
 * page has the export's theme from `theme.css` (`repo:RD-170` property 3).
 */
export function mountPicker(popover: HTMLElement, data: Schemes): void {
  const { version, roles, schemes } = data;
  // The styles come with this module, so a page that isn't recoloured has
  // none of them (`repo:RD-170` property 4).
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(shapeCSS + pickerCSS);
  document.adoptedStyleSheets.push(sheet);

  const { style } = document.documentElement;
  const selection = signal(readSelection(data));
  const seed = computed(() =>
    SEEDS.find(({ id }) => id === selection.value.seed)!,
  );
  const variant = computed(() =>
    VARIANTS.find(({ id }) => id === selection.value.variant)!,
  );

  popover.append(popover.querySelector('template')!.content.cloneNode(true));

  const radios =
    popover.querySelectorAll<HTMLInputElement>('input[name="seed"]');
  const seeds = popover.querySelector<HTMLElement>('.seeds')!;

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
  popover.addEventListener('beforetoggle', unkey);
  const group = popover.querySelector('mx-connected-button-group')!;
  const text = popover.querySelector('.selection')!;

  effect(() => {
    const current = selection.value;
    const colors = schemes[schemeKey(current.seed, current.variant)]!;
    const starting = isStarting(current);

    roles.forEach((role, index) => {
      const property = `--md-sys-color-${role}`;

      if (starting) {
        style.removeProperty(property);
      } else {
        const [light, dark] = colors[index]!;
        style.setProperty(property, `light-dark(${light}, ${dark})`);
      }
    });

    try {
      if (starting) {
        localStorage.removeItem(THEME_KEY);
      } else {
        const entry: StoredTheme = {
          version,
          ...current,
          colors: Object.fromEntries(
            roles.map((role, index) => [role, colors[index]!]),
          ),
        };
        localStorage.setItem(THEME_KEY, JSON.stringify(entry));
      }
    } catch {
      // Without storage the pick recolours the page for the visit.
    }
  });

  effect(() => {
    for (const radio of radios) {
      radio.checked = radio.value === seed.value.id;
    }

    group.value = variant.value.id;
    text.textContent = `${seed.value.hex} · ${variant.value.label}`;
  });

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      selection.value = { ...selection.value, seed: radio.value };
    });
  }

  // The group is controlled: a member's `change` asks for its value.
  group.addEventListener('change', (event) => {
    const member = event.target as HTMLElementTagNameMap['mx-switch-button'];
    selection.value = { ...selection.value, variant: member.value! };
  });

  bindSchemeControl(popover.querySelector('mx-switch')!);
}
