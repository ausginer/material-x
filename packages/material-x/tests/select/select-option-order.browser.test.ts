import { describe, expect, it } from 'vitest';
import '../../src/select/select.ts';
import { nextFrame } from '../browser.ts';

// `select.ts` imports the option's module, so this file can't define the
// select before the option. It defines both, then adds an option of a name
// defined only after the select's last slot change: a custom element that
// extends `mx-option`'s class under a new name.

describe('mx-select with an option defined after its last slot change', () => {
  it('should show the option that its value selects', async () => {
    const select = document.createElement('mx-select');
    select.setAttribute('value', 'b');
    select.innerHTML = `<mx-option value="a">Apple</mx-option>
<late-option value="b">Banana</late-option>`;
    document.body.append(select);
    await nextFrame();
    const before = select.shadowRoot!.querySelector('.input')!.textContent;

    const Option = customElements.get('mx-option')!;
    customElements.define('late-option', class extends Option {});
    await nextFrame();

    expect([
      before,
      select.shadowRoot!.querySelector('.input')!.textContent,
      select.querySelector('late-option')!.matches(':state(selected)'),
    ]).toEqual(['', 'Banana', true]);
  });
});
