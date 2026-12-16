/**
 * Home's entry (`repo:RD-173`): the code card, the element that it renders, and
 * the recolour bar, whose first change loads the picker.
 */
import '@ydinjs/material-x/button/button.js';
import '../code/code-card.ts';
import { bindControls, selection } from '../picker/controls.ts';
import { loadPicker } from '../picker/load-picker.ts';

const bar = document.querySelector<HTMLElement>('.recolour')!;
// The seeds are native radios, so they answer a press before this module runs.
// The bar's inline script marks the seed of the page's theme, and the browser
// restores no mark, so another marked seed is the visitor's pick
// (`repo:RD-184`).
const { value: seed } = bar.querySelector<HTMLInputElement>(
  '.seeds input:checked',
)!;
const { seed: pageSeed, variant } = selection.value;

if (seed !== pageSeed) {
  selection.value = { seed, variant };
  void loadPicker();
}

bindControls(bar);
bar.addEventListener(
  'change',
  () => {
    void loadPicker();
  },
  { once: true },
);
