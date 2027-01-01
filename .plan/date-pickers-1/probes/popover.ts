// Probe for the date pickers plan (#936): the docked picker's calendar as a popover="auto" of the shadow tree, beside a
// text field, in Playwright's Chromium, Firefox and WebKit, one engine at a time.
//
// node .plan/date-pickers-1/probes/popover.ts [chromium|firefox|webkit ...]
//
// Readings: a press on the field opens the calendar with the field as its source, and keeps focus in the field; typing
// and a second press on the field keep it open; Escape in the field closes it; opened from the button, focus moved to a
// day returns to the button on hidePopover(); a press outside closes it.
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = (
  process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(engines)
) as Array<keyof typeof engines>;

for (const name of names) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  const load = () =>
    page.setContent(`<x-picker id="p"></x-picker><button id="out" style="position:absolute;top:500px">Out</button><script>
    customElements.define('x-picker', class extends HTMLElement {
      constructor() {
        super();
        const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
        root.innerHTML = '<div id="box" style="anchor-name:--f;display:inline-block;padding:10px;border:1px solid"><input id="field"><button id="open">Open</button></div>' +
          '<div id="cal" popover="auto" role="dialog" style="position-anchor:--f;position-area:bottom span-right;margin:0"><button id="day">17</button></div>';
        const $ = (id) => root.getElementById(id);
        $('field').addEventListener('click', () => { if (!$('cal').matches(':popover-open')) $('cal').showPopover({ source: $('box') }); });
        let was = false;
        $('open').addEventListener('pointerdown', () => { was = $('cal').matches(':popover-open'); });
        $('open').addEventListener('click', () => { if (was) $('cal').hidePopover(); else { $('cal').showPopover({ source: $('box') }); $('day').focus(); } });
        $('day').addEventListener('click', () => $('cal').hidePopover());
      }
    });
  </script>`);
  const read = () =>
    page.evaluate(() => {
      const root = document.getElementById('p')!.shadowRoot!;
      return `open=${root.getElementById('cal')!.matches(':popover-open')} focus=${root.activeElement?.id ?? document.activeElement?.id ?? null} text=${(root.getElementById('field') as HTMLInputElement).value}`;
    });
  const step = async (label: string) =>
    console.log(`${name} ${label}: ${await read()}`);
  await load();
  await page.locator('#field').focus();
  await step('focus by script');
  await page.locator('#field').click();
  await step('press on the field');
  await page.keyboard.type('08');
  await step('typing');
  await page.locator('#field').click();
  await step('second press on the field');
  await page.keyboard.press('Escape');
  await step('Escape in the field');
  await page.locator('#open').click();
  await step('press on the button');
  await page.locator('#day').click();
  await step('press on a day');
  await page.locator('#open').click();
  await page.locator('#open').click();
  await step('second press on the button');
  await page.locator('#field').click();
  await page.locator('#out').click();
  await step('press outside');
  await browser.close();
}
