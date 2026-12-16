/**
 * Home's entry (`repo:RD-173`): the code card, the element that it renders, and
 * the recolour bar, whose first pick loads the picker.
 */
import { effect } from '@preact/signals-core';
import '@ydinjs/material-x/button/button.js';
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
