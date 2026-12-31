// Probe for the owner's answer to Q4 of the side sheets' plan (repo:RD-159 property 6), in Playwright's Chromium, Firefox
// and WebKit: the two costs of the layer around a dialog.
//
// node .plan/bottom-sheets-1/probes/layer-costs.ts
//
// A dialog of a shadow tree inside a <div popover="manual"> whose ::backdrop is the scrim, beside a dialog alone whose own
// ::backdrop is the scrim, as mx-dialog's is. Both take the scrim's colour as mx-dialog's styles do: a private property of
// the host, declared from mx-dialog's own token package, and mixed with transparent at 32%. Readings:
//   declared: that declaration, as tproc renders it;
//   scrim:    the backdrop's computed colour with no value of the page, with --md-sys-color-scrim on :root, changed there
//             while the dialog is open, and set on the host;
//   part:     the same after the page's rule on ::part(impl)::backdrop;
//   throws:   show() and showModal() in the layer, called in the beforetoggle of a popover that opens and of one that
//             closes, and then in that popover's toggle. "open" is the dialog's state after the call.
import { chromium, firefox, webkit } from 'playwright';
import { dialogTokens } from '../../../packages/material-x/src/dialog/styles/tokens.ts';

const declared = /--_scrim-color:[^;]*;/.exec(
  String(dialogTokens.value.render()),
)![0];
console.log('declared: ' + declared);

const html = `<!doctype html><style id="page"></style>
<x-a id="layer"></x-a><x-a id="plain"></x-a><div id="pop" popover="manual">Popover</div>
<script>
customElements.define('x-a', class extends HTMLElement {
  constructor() {
    super();
    const layer = this.id === 'layer';
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>:host { display: contents; ${declared} } .layer:not(:popover-open) { display: contents; } ' +
      (layer ? '.layer' : 'dialog') + '::backdrop { background-color: color-mix(in srgb, var(--_scrim-color) 32%, transparent); }</style>' +
      (layer ? '<div class="layer" popover="manual"><dialog part="impl"></dialog></div>' : '<dialog part="impl"></dialog>');
    this.dialog = root.querySelector('dialog');
    this.layer = root.querySelector('.layer');
  }
  open(method) { this.layer?.showPopover(); this.dialog[method](); }
  close() { this.dialog.close(); if (this.layer?.matches(':popover-open')) this.layer.hidePopover(); }
  get scrim() { return getComputedStyle(this.layer ?? this.dialog, '::backdrop').backgroundColor; }
});
</script>`;

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  const p = await browser.newPage();
  await p.setContent(html);
  console.log(type.name() + ' ' + browser.version());
  for (const id of ['plain', 'layer']) {
    console.log(
      '  scrim ' +
        id +
        ': ' +
        (await p.evaluate((id) => {
          const e = document.getElementById(id) as any;
          const root = document.documentElement.style;
          const page = document.getElementById('page')!;
          const out: string[] = [];
          e.open('showModal');
          out.push('default ' + e.scrim);
          root.setProperty('--md-sys-color-scrim', 'rgb(255, 0, 0)');
          out.push(':root while open ' + e.scrim);
          e.close();
          root.setProperty('--md-sys-color-scrim', 'rgb(0, 0, 255)');
          e.open('showModal');
          out.push(':root before ' + e.scrim);
          e.style.setProperty('--md-sys-color-scrim', 'rgb(0, 255, 0)');
          out.push('host ' + e.scrim);
          page.textContent =
            '::part(impl)::backdrop { background-color: rgb(9, 9, 9); }';
          out.push('part ' + e.scrim);
          page.textContent = '';
          e.close();
          root.removeProperty('--md-sys-color-scrim');
          return out.join('; ');
        }, id)),
    );
  }
  console.log(
    '  throws: ' +
      (await p.evaluate(async () => {
        const e = document.getElementById('layer') as any;
        const pop = document.getElementById('pop') as any;
        const out: string[] = [];
        const call = (method: string) => {
          let result = 'opens';
          try {
            e.open(method);
          } catch (error) {
            result = 'throws ' + (error as Error).name;
          }
          result += ', open ' + e.dialog.open;
          if (e.dialog.open) e.close();
          return result;
        };
        for (const method of ['show', 'showModal']) {
          for (const change of ['showPopover', 'hidePopover']) {
            for (const event of ['beforetoggle', 'toggle']) {
              if (change === 'hidePopover') {
                pop.showPopover();
                await new Promise((resolve) => setTimeout(resolve, 50));
              }
              const result = new Promise((resolve) =>
                pop.addEventListener(event, () => resolve(call(method)), {
                  once: true,
                }),
              );
              pop[change]();
              out.push(
                method +
                  ' in ' +
                  event +
                  ' of ' +
                  change +
                  ': ' +
                  (await result),
              );
              await new Promise((resolve) => setTimeout(resolve, 50));
              if (pop.matches(':popover-open')) pop.hidePopover();
              await new Promise((resolve) => setTimeout(resolve, 50));
            }
          }
        }
        return out.join('; ');
      })),
  );
  await browser.close();
}
