// RD-152 property 3 in WebKit: which slotted action, under which status host,
// stays below the `status` node in WebKit's tree after the container opens and
// closes. Read by the architect for #673's feature proof, finding reviewer-2.
// Each variant is read open and closed after open, through Playwright's WebKit
// session (DOM.getAccessibilityPropertiesForNode), as snackbar-status.ts reads
// it.
// node webkit-form-associated.ts <packages> [1|2|3]   (build the packages first)
// With 2, the second set: mx-button without a popover, and with its host's
// display changed by the page. With 3, the third: a host of `display: contents`
// that delegates focus, with internals, form association and a custom state.
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [PACKAGES] = process.argv.slice(2) as [string];

// label, the host's tag, the action's markup.
const SET = Number(process.argv[3] ?? 1);
const VARIANTS: ReadonlyArray<readonly [string, string, string]> =
  SET === 1
    ? [
        [
          'mx-snackbar, mx-button',
          'mx-snackbar',
          '<mx-button slot="action" color="text">Undo</mx-button>',
        ],
        [
          'mx-snackbar, <button>',
          'mx-snackbar',
          '<button slot="action">Undo</button>',
        ],
        [
          'mx-snackbar, x-button',
          'mx-snackbar',
          '<x-button slot="action"></x-button>',
        ],
        [
          'mx-snackbar, x-button internals',
          'mx-snackbar',
          '<x-button-internals slot="action"></x-button-internals>',
        ],
        [
          'mx-snackbar, x-button form-associated',
          'mx-snackbar',
          '<x-button-form slot="action"></x-button-form>',
        ],
        [
          'mx-snackbar, x-button contents',
          'mx-snackbar',
          '<x-button-contents slot="action"></x-button-contents>',
        ],
        [
          'mx-snackbar, mx-icon-button',
          'mx-snackbar',
          '<mx-icon-button slot="close" aria-label="Close">x</mx-icon-button>',
        ],
        [
          'mx-snackbar, <span>',
          'mx-snackbar',
          '<span slot="action">Undo</span>',
        ],
        [
          'mx-snackbar, span with shadow',
          'mx-snackbar',
          '<x-span slot="action"></x-span>',
        ],
        [
          'x-status, mx-button',
          'x-status',
          '<mx-button slot="action" color="text">Undo</mx-button>',
        ],
        [
          'x-status, x-button internals',
          'x-status',
          '<x-button-internals slot="action"></x-button-internals>',
        ],
        [
          'x-status, x-button form-associated',
          'x-status',
          '<x-button-form slot="action"></x-button-form>',
        ],
      ]
    : SET === 3
      ? [
          ['x-status, contents', 'x-status', '<x-c slot="action"></x-c>'],
          [
            'x-status, contents + internals',
            'x-status',
            '<x-ci slot="action"></x-ci>',
          ],
          [
            'x-status, contents + internals + state',
            'x-status',
            '<x-cs slot="action"></x-cs>',
          ],
          [
            'x-status, contents + form-associated',
            'x-status',
            '<x-cf slot="action"></x-cf>',
          ],
          [
            'x-status, contents + form-associated + state',
            'x-status',
            '<x-cfs slot="action"></x-cfs>',
          ],
        ]
      : [
          [
            'x-hide (no popover), mx-button',
            'x-hide',
            '<mx-button slot="action" color="text">Undo</mx-button>',
          ],
          [
            'x-hide (no popover), <button>',
            'x-hide',
            '<button slot="action">Undo</button>',
          ],
          [
            'x-status, mx-button display:contents',
            'x-status',
            '<mx-button slot="action" color="text" style="display: contents">Undo</mx-button>',
          ],
          [
            'x-status, mx-button display:inline-block',
            'x-status',
            '<mx-button slot="action" color="text" style="display: inline-block">Undo</mx-button>',
          ],
          [
            'x-status, mx-button display:block',
            'x-status',
            '<mx-button slot="action" color="text" style="display: block">Undo</mx-button>',
          ],
        ];
const CASES = VARIANTS.flatMap((v) => [
  `${v[0]}: open`,
  `${v[0]}: closed after open`,
]);

const dir = await mkdtemp(join(tmpdir(), 'webkit-form-associated-'));
const entry = join(dir, 'entry.js');
await writeFile(
  entry,
  `${['snackbar/snackbar', 'button/button', 'button/icon-button']
    .map(
      (f) =>
        `await import(${JSON.stringify(join(PACKAGES, 'material-x', `${f}.js`))});`,
    )
    .join('\n')}
const shadow = (el, html, init = {}) => (el.attachShadow({ mode: 'open', ...init }).innerHTML = html);
customElements.define('x-status', class extends HTMLElement {
  constructor() { super(); this.attachInternals().role = 'status';
    shadow(this, '<style>:host { position: fixed; inline-size: 0; block-size: 0; } div:popover-open { display: flex; }</style><div popover="manual"><slot></slot><slot name="action"></slot></div>'); }
  show() { this.shadowRoot.querySelector('div').showPopover(); }
  close() { this.shadowRoot.querySelector('div').hidePopover(); }
});
customElements.define('x-hide', class extends HTMLElement {
  constructor() { super(); this.attachInternals().role = 'status';
    shadow(this, '<style>div { display: none; } div.on { display: flex; }</style><div><slot></slot><slot name="action"></slot></div>'); }
  show() { this.shadowRoot.querySelector('div').classList.add('on'); }
  close() { this.shadowRoot.querySelector('div').classList.remove('on'); }
});
const BTN = '<button>Undo</button>';
customElements.define('x-button', class extends HTMLElement {
  constructor() { super(); shadow(this, BTN, { delegatesFocus: true }); } });
customElements.define('x-button-internals', class extends HTMLElement {
  constructor() { super(); this.attachInternals(); shadow(this, BTN, { delegatesFocus: true }); } });
customElements.define('x-button-form', class extends HTMLElement {
  static formAssociated = true;
  constructor() { super(); this.attachInternals(); shadow(this, BTN, { delegatesFocus: true }); } });
customElements.define('x-button-contents', class extends HTMLElement {
  constructor() { super(); shadow(this, '<style>:host { display: contents; }</style>' + BTN, { delegatesFocus: true }); } });
const C = '<style>:host { display: contents; }</style>' + BTN;
const def = (name, { form = false, internals = false, state = false } = {}) => customElements.define(name, class extends HTMLElement {
  static formAssociated = form;
  constructor() { super(); const i = internals ? this.attachInternals() : null; if (state) i.states.add('enabled'); this._i = i; shadow(this, C, { delegatesFocus: true }); } });
def('x-c'); def('x-ci', { internals: true }); def('x-cs', { internals: true, state: true });
def('x-cf', { form: true, internals: true }); def('x-cfs', { form: true, internals: true, state: true });
customElements.define('x-span', class extends HTMLElement {
  constructor() { super(); shadow(this, '<span>Undo</span>'); } });
const VARIANTS = ${JSON.stringify(VARIANTS)};
const n = Number(location.hash.slice(1));
const [, tag, action] = VARIANTS[Math.floor(n / 2)];
document.body.innerHTML = '<button id="page">Page</button><' + tag + ' id="s">Photo archived' + action + '</' + tag + '>';
const S = document.getElementById('s');
await customElements.whenDefined(tag);
S.show();
await new Promise((r) => setTimeout(r, 300));
if (n % 2) S.close();
await new Promise((r) => setTimeout(r, 800));
const B = S.querySelector('mx-button');
if (B) console.log('host: display ' + getComputedStyle(B).display + ', attributes ' + [...B.attributes].map((a) => a.name).join(' '));
window.__done = true;`,
);
const build = await rolldown({ input: entry, platform: 'browser' });
const { output } = await build.generate({
  format: 'esm',
  codeSplitting: false,
});
const code = output.map((c) => ('code' in c ? c.code : '')).join('\n');
const file = join(dir, 'index.html');
await writeFile(
  file,
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>isolate</title></head><body><script type="module">${code.replaceAll('</script', '<\\/script')}</script></body></html>`,
);
const url = pathToFileURL(file).href;
const browser = await webkit.launch();
console.log(`# webkit ${browser.version()}`);
for (const [n, label] of CASES.entries()) {
  const p = await browser.newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  p.on('console', (m) => console.log(`  ${label}: ${m.text()}`));
  await p.goto(`${url}#${n}`);
  await p.waitForFunction('window.__done');
  const s: any = (p as any)._connection.toImpl(p).delegate._session;
  await s.send('DOM.getDocument');
  const { result } = await s.send('Runtime.evaluate', {
    expression: "document.getElementById('s')",
  });
  const { nodeId } = await s.send('DOM.requestNode', {
    objectId: result.objectId,
  });
  const props = async (id: number) =>
    (await s.send('DOM.getAccessibilityPropertiesForNode', { nodeId: id }))
      .properties;
  const name = async (id: number) => {
    const { object } = await s
      .send('DOM.resolveNode', { nodeId: id })
      .catch(() => ({ object: null }));
    if (!object) return '?';
    const { result: r } = await s.send('Runtime.callFunctionOn', {
      objectId: object.objectId,
      functionDeclaration:
        'function () { return this.nodeType === 1 ? this.outerHTML.slice(0, this.outerHTML.indexOf(">") + 1) : this.nodeName; }',
      returnByValue: true,
    });
    return r.value;
  };
  const below = async (
    ids: number[] | undefined,
    depth: number,
  ): Promise<unknown[]> => {
    const out: unknown[] = [];
    for (const id of ids ?? []) {
      const q = await props(id);
      if (q.exists && !q.ignored)
        out.push(
          `${q.role || '?'}${q.label ? ` "${q.label}"` : ''} ${await name(id)}`,
        );
      if (depth < 6) out.push(...(await below(q.childNodeIds, depth + 1)));
    }
    return out;
  };
  const a = await props(nodeId);
  const reading =
    a.ignored || !a.exists
      ? { ignored: true }
      : { role: a.role, below: await below(a.childNodeIds, 0) };
  console.log(`  ${label.padEnd(48)} ${JSON.stringify(reading)}`);
  await p.close();
}
await browser.close();
