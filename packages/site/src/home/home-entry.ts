/**
 * Home's entry (`repo:RD-173`): the code card, the recolour bar, whose first
 * pick loads the picker, and the material-x elements that the code card and the
 * components' tiles draw, previews included. The chrome's entry defines the
 * chrome's elements, `mx-icon` and the navigation bar's among them.
 */
import { effect } from '@preact/signals-core';
import '@ydinjs/material-x/badge/badge.js';
import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/split-button.js';
import '@ydinjs/material-x/card/link-card.js';
import '@ydinjs/material-x/loading-indicator/loading-indicator.js';
import '@ydinjs/material-x/slider/slider.js';
import '@ydinjs/material-x/switch/switch.js';
import '@ydinjs/material-x/text-field/text-field.js';
import '../code/code-card.ts';
import {
  bindControls,
  initialSelection,
  selection,
} from '../picker/controls.ts';
import { loadPicker } from '../picker/load-picker.ts';

const bar = document.querySelector<HTMLElement>('.recolour')!;
// The seeds are native radios, so they answer a press before this module runs.
// The bar's inline script marks the seed of the page's theme, and the browser
// restores no mark, so another marked seed is the visitor's pick
// (`repo:RD-184`).
const { value: seed } = bar.querySelector<HTMLInputElement>(
  '.seeds input:checked',
)!;

if (seed !== initialSelection.seed) {
  selection.value = { seed, variant: initialSelection.variant };
}

bindControls(bar);

// A pick of a seed or a variant gives the selection a new value, and the bar's
// _Dark_ switch leaves it as it is (`repo:RD-187`).
effect(() => {
  if (selection.value !== initialSelection) {
    void loadPicker();
  }
});
