import { it, onTestFinished } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/text-field/text-field.ts';
import { nextFrame } from '../browser.ts';
import { createPicker, finish } from './modal-date-picker.fixtures.ts';

const LINES: string[] = [];
const out = (n: string, v: unknown) => {
  LINES.push('PROBE ' + server.browser + ' | ' + n + ' | ' + JSON.stringify(v));
};
const hold = async (key: string) => {
  for (let i = 0; i < 6; i++) {
    await commands.keyPress(key as never);
    await nextFrame();
    await nextFrame();
  }
  await commands.keyRelease(key as never);
  await nextFrame();
  await nextFrame();
};
const where = () => {
  let e = document.activeElement;
  while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement;
  return e ? e.tagName + '.' + e.className : null;
};

it('held', { tags: ['playwright'], timeout: 120_000 }, async () => {
  onTestFinished(() => {
    document.body.innerHTML = '';
  });
  for (const key of ['Enter', 'Space']) {
    for (const start of [
      'opener',
      'day',
      'other-day',
      'field',
      'confirm',
      'opener-input',
    ] as const) {
      const picker = await createPicker({
        attributes: {
          value: '2025-08-17',
          ...(start === 'field' || start === 'opener-input'
            ? { mode: 'input' }
            : {}),
        },
      });
      let opens = 0;
      if (start === 'opener-input') {
        picker.opener.focus();
      }

      picker.opener.addEventListener('click', () => {
        opens++;
        picker.host.showModal();
      });
      if (!start.startsWith('opener')) {
        picker.host.showModal();
        await finish(picker);
        if (start === 'confirm')
          picker.host
            .shadowRoot!.querySelector<HTMLElement>('.confirm')!
            .focus();
        if (start === 'other-day') {
          await commands.keyPress('ArrowRight' as never);
          await commands.keyRelease('ArrowRight' as never);
          await nextFrame();
        }
      }
      await hold(key);
      out(key + ' held from ' + start, {
        opensByOpener: opens,
        open: picker.host.open,
        events: picker.events,
        value: String(picker.host.value),
        focus: where(),
      });
      document.body.innerHTML = '';
    }
  }
  for (const tag of ['input', 'mx-text-field']) {
    document.body.innerHTML =
      '<form><' + tag + ' name="a"></' + tag + '><button>go</button></form>';
    let submits = 0;
    document.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      submits++;
    });
    document.querySelector<HTMLElement>(tag)!.focus();
    await hold('Enter');
    out('form, Enter held in ' + tag, { submits });
  }
  throw new Error('\n' + LINES.join('\n'));
});
