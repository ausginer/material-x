/**
 * Home's entry (`repo:RD-173`): the code card, the element that it renders, and
 * the recolour bar, whose first change loads the picker.
 */
import '@ydinjs/material-x/button/button.js';
import '../code/code-card.ts';
import { bindControls } from '../picker/controls.ts';
import { loadPicker } from '../picker/load-picker.ts';

const bar = document.querySelector<HTMLElement>('.recolour')!;

bindControls(bar);
bar.addEventListener(
  'change',
  () => {
    void loadPicker();
  },
  { once: true },
);
