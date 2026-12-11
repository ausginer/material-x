// Feature-proof probe for #701 (#417): the README's three groups of form-associated components, read in a page.
// Copied to packages/material-x/tests/ to run, and deleted after: MX_TEST_ENGINES=<engine> aube exec just test
// tests/zz-readme-forms.browser.test.ts. Each row fails on purpose, so that its reading prints.
import { expect, it } from 'vitest';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/split-button.ts';
import '../src/button/switch-button.ts';
import '../src/button/switch-icon-button.ts';
import '../src/checkbox/checkbox.ts';
import '../src/fab/fab.ts';
import '../src/radio/radio.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/slider/slider.ts';
import '../src/switch/switch.ts';
import '../src/text-field/multiline-text-field.ts';
import '../src/text-field/text-field.ts';
import { nextFrame } from './browser.ts';

const VALUES = `
  <mx-checkbox name="checkbox" checked></mx-checkbox>
  <mx-radio name="radio" value="r" checked></mx-radio>
  <mx-switch name="switch" checked></mx-switch>
  <mx-switch-button name="switch-button" checked>S</mx-switch-button>
  <mx-switch-icon-button name="switch-icon-button" checked>s</mx-switch-icon-button>
  <mx-select name="select" value="a"><mx-option value="a">A</mx-option></mx-select>
  <mx-slider name="slider" value="30"></mx-slider>
  <mx-text-field name="text-field" value="t"></mx-text-field>
  <mx-multiline-text-field name="multiline-text-field" value="m"></mx-multiline-text-field>`;
const OTHERS = `
  <mx-button name="button" value="b" type="button">B</mx-button>
  <mx-icon-button name="icon-button" value="i" type="button">i</mx-icon-button>
  <mx-fab name="fab" value="f">f</mx-fab>
  <mx-split-button name="split-button" value="p">P</mx-split-button>`;

async function form(html: string): Promise<HTMLFormElement> {
  const element = document.createElement('form');
  element.innerHTML = html;
  document.body.append(element);
  await nextFrame();
  await nextFrame();
  return element;
}

it('reading: FormData of the 13 form-associated components', async () => {
  const element = await form(`<fieldset>${VALUES}${OTHERS}</fieldset>`);
  const entries = [...new FormData(element)].map(
    ([k, v]) => `${k}=${String(v)}`,
  );
  element.remove();
  expect({ entries }).toEqual('READING');
});

it('reading: a click on each button-like component, by type', async () => {
  const reads: string[] = [];
  for (const tag of [
    'mx-button',
    'mx-icon-button',
    'mx-fab',
    'mx-split-button',
  ]) {
    for (const type of ['', 'submit', 'reset', 'button']) {
      const element = await form(
        `<input name="field" value="changed"><${tag}${type ? ` type="${type}"` : ''}>x</${tag}>`,
      );
      const log: string[] = [];
      element.addEventListener('submit', (event) => {
        event.preventDefault();
        log.push(`submit by ${(event as SubmitEvent).submitter?.localName}`);
      });
      element.addEventListener('reset', () => log.push('reset'));
      const host = element.querySelector(tag)!;
      // The split button's leading action is an mx-button in its shadow tree.
      const inner = host.shadowRoot!.querySelector('mx-button');
      const control = (inner ?? host).shadowRoot!.querySelector('button')!;
      control.click();
      await nextFrame();
      reads.push(`${tag} type=${type || '(none)'}: ${JSON.stringify(log)}`);
      element.remove();
    }
  }
  expect(reads).toEqual('READING');
});

it('reading: each component inside a disabled fieldset', async () => {
  const element = await form(
    `<fieldset disabled>${VALUES}${OTHERS}</fieldset>`,
  );
  await nextFrame();
  const reads = [...element.querySelectorAll('fieldset > *')].map((host) => {
    const own = host.matches(':state(disabled)');
    const inner = host.shadowRoot!.querySelectorAll(
      ':disabled, [disabled]',
    ).length;
    (host as HTMLElement).focus();
    const focused =
      host.contains(document.activeElement) ||
      host.shadowRoot!.activeElement !== null ||
      document.activeElement === host;
    return `${host.localName}: :disabled ${host.matches(':disabled')}, :state(disabled) ${own}, disabled elements in its shadow tree ${inner}, takes focus ${focused}`;
  });
  element.remove();
  expect(reads).toEqual('READING');
});
