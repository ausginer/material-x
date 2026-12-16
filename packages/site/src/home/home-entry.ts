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
// The page's HTML and its inline script check a radio by its `checked`
// attribute alone, and the browser restores none, so a radio that is checked
// without the attribute is the visitor's pick (`repo:RD-184`).
const picked = bar.querySelector<HTMLInputElement>(
  '.seeds input:checked:not([checked])',
);

if (picked) {
  selection.value = { seed: picked.value, variant: selection.value.variant };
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
