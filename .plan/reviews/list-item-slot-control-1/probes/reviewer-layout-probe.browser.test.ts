// #628's feature proof probe: the widths that the layout rows compare, for each
// item, with the witness's trail text and two icon buttons in a 360 px list.
// mx-icon is left undefined, as in the witness file. Copied into packages/material-x/tests/list/ by probes/probe.sh and removed after.
import { it } from 'vitest';
import '../../src/button/icon-button.ts';
import '../../src/list/list.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-link-item.ts';
import { nextFrame } from '../browser.ts';

it.each(['mx-list-item', 'mx-list-button-item', 'mx-list-link-item'])(
  'probe: %s',
  async (tag) => {
    for (const trailText of [
      'A trailing text long enough to wrap across several lines',
      'Short',
    ]) {
      const list = document.createElement('mx-list');
      list.style.inlineSize = '360px';
      const item = document.createElement(tag);
      const text = document.createElement('span');
      text.slot = 'trail';
      text.textContent = trailText;
      const buttons = ['One', 'Two'].map((label) => {
        const b = document.createElement('mx-icon-button');
        b.slot = 'actions';
        b.setAttribute('aria-label', label);
        b.innerHTML = '<mx-icon aria-hidden="true">more_vert</mx-icon>';
        return b;
      });
      item.append('Label', text, ...buttons);
      list.append(item);
      document.body.append(list);
      // oxlint-disable-next-line no-await-in-loop -- sequential
      await nextFrame();
      const root = item.shadowRoot!;
      const w = (el: Element | null) =>
        el ? Math.round(el.getBoundingClientRect().width * 10) / 10 : null;
      const primary = root.querySelector('.host, .primary');
      console.log(
        `PROBE ${tag} trail="${trailText.slice(0, 12)}": item=${w(item)} primary=${w(primary)} trail=${w(root.querySelector('.trail'))} actions=${w(root.querySelector('.actions'))} bound=(item-actions)/2=${Math.round(((item.getBoundingClientRect().width - root.querySelector('.actions')!.getBoundingClientRect().width) / 2) * 10) / 10} primary/2=${primary ? Math.round((primary.getBoundingClientRect().width / 2) * 10) / 10 : null} trailMaxWidth=${getComputedStyle(root.querySelector('.trail')!).maxInlineSize} primaryDisplay=${primary ? getComputedStyle(primary).display : null}`,
      );
      list.remove();
    }
  },
);
