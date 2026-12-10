// #673's feature proof: the control for snackbar-status.ts in WebKit. A plain
// element without material-x, whose internals carry the role `status` and whose
// shadow root holds a <div popover="manual"> with a default and an `action`
// slot, read the same way: opened, then closed, through Playwright's WebKit
// session (DOM.getAccessibilityPropertiesForNode).
// node webkit-status-control.ts
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { webkit } from 'playwright';

// label, the container's extra declarations, and whether it is closed after opening.
const VARIANTS: ReadonlyArray<readonly [string, string]> = [
  ['plain', ''],
  ['background', 'background-color: #333;'],
  ['opacity', 'opacity: 0; transition: opacity 150ms;'],
  ['shadow and radius', 'box-shadow: 0 2px 4px black; border-radius: 4px;'],
  [
    'display transition',
    'transition: display 150ms allow-discrete, overlay 150ms allow-discrete;',
  ],
  [
    'slots with boxes',
    '} slot { display: block; } slot[name] { display: flex; ',
  ],
  ['action delegates focus', ''],
];
const CASES = VARIANTS.flatMap(([v]) => [
  `${v}: open`,
  `${v}: closed after open`,
]);
const dir = await mkdtemp(join(tmpdir(), 'webkit-status-control-'));
const file = join(dir, 'index.html');
await writeFile(
  file,
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>control</title></head><body><button>Page</button><x-status>Photo archived<button slot="action">Undo</button></x-status><x-status id="d">Photo archived<x-button slot="action"></x-button></x-status>
<script type="module">
const VARIANTS = ${JSON.stringify(VARIANTS)};
const n = Number(location.hash.slice(1));
const VARIANT = VARIANTS[Math.floor(n / 2)][1];
customElements.define('x-status', class extends HTMLElement {
  constructor() {
    super();
    this.attachInternals().role = 'status';
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<style>:host { position: fixed; inline-size: 0; block-size: 0; } div { ' + VARIANT + ' } div:popover-open { display: flex; opacity: 1; }</style><div popover="manual"><slot></slot><slot name="action"></slot></div>';
  }
});
customElements.define('x-button', class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true }).innerHTML = '<button>Undo</button>';
  }
});
const DELEGATES = VARIANTS[Math.floor(n / 2)][0] === 'action delegates focus';
(DELEGATES ? document.querySelector('x-status:not(#d)') : document.getElementById('d')).remove();
const P = document.querySelector('x-status').shadowRoot.querySelector('div');
P.showPopover();
await new Promise((r) => setTimeout(r, 300));
if (n % 2) P.hidePopover();
await new Promise((r) => setTimeout(r, 600));
window.__done = true;
</script></body></html>`,
);
const browser = await webkit.launch();
console.log(`# webkit ${browser.version()}, control`);
for (const [n, label] of CASES.entries()) {
  const p = await browser.newPage();
  await p.goto(`${pathToFileURL(file).href}#${n}`);
  await p.waitForFunction('window.__done');
  const s: any = (p as any)._connection.toImpl(p).delegate._session;
  await s.send('DOM.getDocument');
  const props = async (id: number) =>
    (await s.send('DOM.getAccessibilityPropertiesForNode', { nodeId: id }))
      .properties;
  const below = async (
    ids: number[] | undefined,
    depth: number,
  ): Promise<unknown[]> => {
    const out: unknown[] = [];
    for (const id of ids ?? []) {
      const q = await props(id);
      if (q.exists && !q.ignored)
        out.push(`${q.role}${q.label ? ` "${q.label}"` : ''}`);
      if (depth < 6) out.push(...(await below(q.childNodeIds, depth + 1)));
    }
    return out;
  };
  const { result } = await s.send('Runtime.evaluate', {
    expression: "document.querySelector('x-status')",
  });
  const { nodeId } = await s.send('DOM.requestNode', {
    objectId: result.objectId,
  });
  const a = await props(nodeId);
  console.log(
    `  ${label.padEnd(20)} ${JSON.stringify({ role: a.role, live: a.liveRegionStatus, below: await below(a.childNodeIds, 0) })}`,
  );
  await p.close();
}
await browser.close();
await rm(dir, { recursive: true });
