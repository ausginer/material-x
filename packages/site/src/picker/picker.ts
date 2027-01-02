/*
 * The picked theme (`repo:RD-170` properties 3 and 5) and the palette icon's
 * popover. `load-picker.ts` loads this module, with the schemes.
 */
import { effect } from '@preact/signals-core';
import circleCSS from '@ydinjs/material-x/shape/circle.css?inline';
import cookie4CSS from '@ydinjs/material-x/shape/cookie-4-sided.css?inline';
import cookie9CSS from '@ydinjs/material-x/shape/cookie-9-sided.css?inline';
import squareCSS from '@ydinjs/material-x/shape/square.css?inline';
import { PROJECTS } from '../projects/projects.ts';
import { renderColors } from '../theme/render-colors.ts';
import type { ColorPair, Schemes } from '../theme/schemes.ts';
import {
  PICKED_THEME_ID,
  schemeKey,
  STARTING_SEED,
  STARTING_VARIANT,
  THEME_KEY,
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
import swatchCSS from './swatch.styles.css?inline';

/** The CSS that `motion.ts` renders, which `astro.config.ts` puts here. */
declare const PICKER_MOTION_CSS: string;

function isStarting({ seed, variant }: Selection): boolean {
  return seed === STARTING_SEED && variant === STARTING_VARIANT;
}

/** Each project's colors in `selected`, in the order of `PROJECTS`. */
function readColors(
  { schemes }: Schemes,
  { seed, variant }: Selection,
): ReadonlyArray<readonly ColorPair[]> {
  return PROJECTS.map(({ id }) => schemes[schemeKey(id, seed, variant)]!);
}

/** The stored entry of a selection, which the head's script checks. */
function stringifyTheme(data: Schemes, { seed, variant }: Selection): string {
  const { version, roles } = data;
  const colors = readColors(data, { seed, variant });

  return JSON.stringify({
    version,
    seed,
    variant,
    colors: Object.fromEntries(
      PROJECTS.map(({ id }, index) => [
        id,
        Object.fromEntries(
          roles.map((role, position) => [role, colors[index]![position]!]),
        ),
      ]),
    ),
  });
}

/**
 * The stored selection when its entry is the one that this build stores for it,
 * or the starting selection. Another tab can have stored it after the page's
 * head script ran, and the page then takes it (`repo:RD-186` property 4).
 */
function readSelection(data: Schemes): Selection {
  try {
    const text = localStorage.getItem(THEME_KEY);
    const { seed, variant } = JSON.parse(text!) as Selection;

    if (text === stringifyTheme(data, { seed, variant })) {
      return { seed, variant };
    }
  } catch {
    // Without storage or an entry, or with an entry whose selection has no
    // schemes, the page has the default theme.
  }

  return STARTING_SELECTION;
}

/**
 * Puts the picker's controls in `popover` and recolors the page with the
 * selection. Choosing a seed or a variant recolors every project at once and
 * stores the theme. Choosing the starting selection removes the stored theme,
 * and the page has the export's theme from `theme.css` (`repo:RD-170` property
 * 3).
 */
export function mountPicker(popover: HTMLElement, data: Schemes): void {
  // The styles come with this module, so a page that isn't recolored has
  // none of them (`repo:RD-170` property 4).
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(
    // The projects' shapes, one of which the page's swatches have.
    cookie9CSS +
      squareCSS +
      cookie4CSS +
      circleCSS +
      swatchCSS +
      controlsCSS +
      PICKER_MOTION_CSS +
      pickerCSS,
  );
  document.adoptedStyleSheets.push(sheet);

  const { dataset } = document.documentElement;
  const style = document.getElementById(PICKED_THEME_ID)!;

  // A seed or a variant picked in Home's bar, which loads this module, stands.
  if (isPageSelection(selection.value)) {
    selection.value = readSelection(data);
  }

  popover.append(popover.querySelector('template')!.content.cloneNode(true));
  bindControls(popover);

  effect(() => {
    const current = selection.value;
    const starting = isStarting(current);

    // The root names the theme that it has, so a page restored without storage
    // reads the visit's pick there (#807).
    if (starting) {
      delete dataset['seed'];
      delete dataset['variant'];
    } else {
      Object.assign(dataset, current);
    }

    style.textContent = starting
      ? ''
      : renderColors(
          PROJECTS.map(({ id }) => id),
          data.roles,
          readColors(data, current),
        );

    try {
      if (starting) {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, stringifyTheme(data, current));
      }
    } catch {
      // Without storage the pick recolors the page for the visit.
    }
  });
}
