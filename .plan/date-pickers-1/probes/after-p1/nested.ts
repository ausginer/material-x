// Whether the field can hold the element mx-modal-date-picker, as repo:RD-90 property 3 asks (#936, after P1): the texts of
// slots that the docked calendar uses too, the value, the bounds, the language, the focus after a close, and the time to make
// the elements. The dialog is put into P1's own field by the probe. No source is changed.
//
// PORT=6038 node .plan/date-pickers-1/probes/after-p1/nested.ts <chromium|firefox|webkit>
import { engine, focus, launch, openStory } from '../p1/shared.ts';

const browser = await launch();
console.log(engine, browser.version());
const page = await openStory(browser, 'docked', 'lang:de', {
  viewport: { width: 412, height: 780 },
  hasTouch: true,
});
const picker = page.locator('mx-docked-date-picker').first();
await page.evaluate(() => customElements.whenDefined('mx-modal-date-picker'));
await picker.evaluate((field: any) => {
  const root = field.shadowRoot;
  const holder = document.createElement('template');
  holder.innerHTML = `<mx-modal-date-picker class="dialog" pickerlabel="Kalender" inputlabel="Tippen">
    <span slot="label">Datum wählen</span>
    <slot name="empty" slot="empty"></slot><slot name="error" slot="error"></slot>
    <slot name="other-cancel" slot="cancel"></slot><slot name="other-confirm" slot="confirm"></slot>
  </mx-modal-date-picker>`;
  root.append(holder.content);
  const dialog = root.querySelector('.dialog');
  const swap = (isModal: boolean) => {
    for (const name of ['cancel', 'confirm']) {
      const [own, other] = [
        root.querySelector(`.popup slot[name$=${name}]`),
        dialog.querySelector(`slot[name$=${name}]`),
      ];
      own.name = isModal ? `other-${name}` : name;
      other.name = isModal ? name : `other-${name}`;
    }
  };
  const input = root.querySelector('.input');
  input.inputMode = 'none';
  (window as any).events = [];
  for (const type of ['input', 'change', 'cancel', 'close'])
    field.addEventListener(type, () => (window as any).events.push(type));
  input.addEventListener(
    'click',
    (event: Event) => {
      event.stopImmediatePropagation();
      swap(true);
      Object.assign(dialog, {
        min: field.min,
        max: field.max,
        isDateDisabled: field.isDateDisabled,
        value: field.value,
      });
      dialog.showModal();
    },
    true,
  );
  dialog.addEventListener('change', () => {
    field.value = dialog.value;
  });
  dialog.addEventListener('close', () => {
    swap(false);
    root.querySelector('.toggle').focus();
  });
});
await picker.evaluate((field: any) => {
  field.value = Temporal.PlainDate.from('2027-01-13');
});
await picker.locator('.input').first().tap();
await page.waitForTimeout(600);
const dialog = picker.locator('.dialog');
console.log(
  'open:',
  await dialog.evaluate((element: any) => {
    const root = element.shadowRoot;
    const text = (name: string) =>
      root
        .querySelector(`slot[name=${name}]`)
        .assignedNodes({ flatten: true })
        .map((node: Node) => node.textContent)
        .join('')
        .trim();
    return {
      open: root.querySelector('dialog').open,
      headline: root.querySelector('.date').textContent,
      month: root.querySelector('.month-label').textContent,
      confirm: text('confirm'),
      cancel: text('cancel'),
      disabledDays: root.querySelectorAll(
        '.month:not([inert]) .day[aria-disabled]',
      ).length,
    };
  }),
);
console.log('focus:', await focus(page));
await dialog.locator('.month:not([inert]) .day', { hasText: /^14$/ }).tap();
await dialog.locator('.confirm button').tap();
await page.waitForTimeout(500);
console.log(
  'after OK:',
  await picker.evaluate((field: any) => ({
    value: String(field.value),
    text: field.text,
    events: (window as any).events,
  })),
  await focus(page),
);

console.log(
  'time to make and connect 20, in ms, three runs:',
  await page.evaluate(() => {
    const time = (names: string[]) =>
      [1, 2, 3]
        .map(() => {
          const box = document.createElement('div');
          const start = performance.now();
          for (let index = 0; index < 20; index += 1)
            for (const name of names) box.append(document.createElement(name));
          document.body.append(box);
          box.getBoundingClientRect();
          const end = performance.now();
          box.remove();
          return Math.round(end - start);
        })
        .join(', ');
    return {
      'text field': time(['mx-text-field']),
      field: time(['mx-docked-date-picker']),
      'field and dialog': time([
        'mx-docked-date-picker',
        'mx-modal-date-picker',
      ]),
    };
  }),
);
await browser.close();
