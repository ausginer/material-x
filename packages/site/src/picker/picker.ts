/*
 * The picked theme (`repo:RD-170` properties 3 and 5) and the palette icon's
 * popover. `load-picker.ts` loads this module, with the schemes.
 */
import { effect } from '@preact/signals-core';
import shapeCSS from '@ydinjs/material-x/shape/cookie-9-sided.css?inline';
import type { ColorPair, Schemes } from '../theme/schemes.ts';
import {
  schemeKey,
  SEEDS,
  STARTING_SEED,
  STARTING_VARIANT,
  THEME_KEY,
  VARIANTS,
} from '../theme/seeds.ts';
import controlsCSS from './controls.styles.css?inline';
import {
  bindControls,
  isPageSelection,
  selection,
  STARTING_SELECTION,
  type Selection,
} from './controls.ts';
import pickerCSS from './picker.styles.css?inline';

/** The CSS that `motion.ts` renders, which `astro.config.ts` puts here. */
declare const PICKER_MOTION_CSS: string;

type StoredTheme = Selection &
  Readonly<{ version: string; colors: Readonly<Record<string, ColorPair>> }>;

/** The stored entry when its seed and variant are the picker's, or `null`. */
function readStoredTheme(): StoredTheme | null {
  try {
    const entry = JSON.parse(
      localStorage.getItem(THEME_KEY) ?? 'null',
    ) as StoredTheme | null;

    return SEEDS.some(({ id }) => id === entry?.seed) &&
      VARIANTS.some(({ id }) => id === entry?.variant)
      ? entry
      : null;
  } catch {
    // Without storage, or with an entry that isn't a theme, the page has the
    // default theme.
    return null;
  }
}

function isStarting({ seed, variant }: Selection): boolean {
  return seed === STARTING_SEED && variant === STARTING_VARIANT;
}

/**
 * The stored selection when its colours are one of the schemes, or the starting
 * selection. Another tab can have stored it after the page's head script ran,
 * and the page then takes it (`repo:RD-186` property 4).
 */
function readSelection({ version, roles, schemes }: Schemes): Selection {
  const entry = readStoredTheme();
  const colors =
    entry?.version === version && schemes[schemeKey(entry.seed, entry.variant)];

  return colors &&
    roles.every(
      (role, index) => entry.colors[role]?.join() === colors[index]!.join(),
    )
    ? { seed: entry.seed, variant: entry.variant }
    : STARTING_SELECTION;
}

/**
 * Puts the picker's controls in `popover` and recolours the page with the
 * selection. Choosing a seed or a variant recolours the page at once and
 * stores the theme. Choosing the starting selection removes the stored theme,
 * and the page has the export's theme from `theme.css` (`repo:RD-170` property
 * 3).
 */
export function mountPicker(popover: HTMLElement, data: Schemes): void {
  const { version, roles, schemes } = data;
  // The styles come with this module, so a page that isn't recoloured has
  // none of them (`repo:RD-170` property 4).
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(shapeCSS + controlsCSS + PICKER_MOTION_CSS + pickerCSS);
  document.adoptedStyleSheets.push(sheet);

  const { dataset, style } = document.documentElement;

  // A seed or a variant picked in Home's bar, which loads this module, stands.
  if (isPageSelection(selection.value)) {
    selection.value = readSelection(data);
  }

  popover.append(popover.querySelector('template')!.content.cloneNode(true));
  bindControls(popover);

  effect(() => {
    const current = selection.value;
    const colors = schemes[schemeKey(current.seed, current.variant)]!;
    const starting = isStarting(current);

    // The root names the theme that it has, so a page restored without storage
    // reads the visit's pick there (#807).
    if (starting) {
      delete dataset['seed'];
      delete dataset['variant'];
    } else {
      Object.assign(dataset, current);
    }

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
          seed: current.seed,
          variant: current.variant,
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
}
