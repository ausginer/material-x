// The second recheck of #455 (RD-93's sixth amendment): the implementer's probe
// .plan/switch-1/probes/tree.ts, with the shadow tree's parts wrapped in the
// core's activator, <button class="activator" type="button" tabindex="-1">,
// with aria-hidden="true" (the head, ee92ad12c) or without it (the second
// argument "exposed"). Reads the activator's node beside the others.
//
// node .plan/reviews/switch-1/probes/recheck-2-tree.ts <engine> [exposed], from
// the repository root.
// Probe for the switch plan's stage 1 (RD-93 property 3, SW-D2): a host whose
// ElementInternals carry the role switch and the checked state, with a shadow
// tree of a press target, a handle and the two icon slots, none of which has a
// role. Reads each engine's own accessibility tree, unchecked and checked.
// The harness is .plan/select-1/probes/tree.ts's.
//
// Names: aria = a host aria-label; for = a <label for>; wrap = a wrapping
// <label>; by = a host aria-labelledby. A native <input type=checkbox
// role=switch> named by a <label for> is the comparison, and a required one.
//
// node tree.ts <chromium|firefox|webkit>, from the repository root.
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, webkit, firefox } from 'playwright';

const ENGINE = process.argv[2]!;
const ACTIVATOR_HIDDEN =
  process.argv[3] === 'exposed' ? '' : ' aria-hidden="true"';

const CASES: ReadonlyArray<readonly [string, string]> = [
  ['aria', `<x-sw id="c0" aria-label="N0"></x-sw>`],
  ['for', `<label for="c1">N1</label><x-sw id="c1"></x-sw>`],
  ['wrap', `<label>N2 <x-sw id="c2"></x-sw></label>`],
  ['by', `<span id="l3">N3</span><x-sw id="c3" aria-labelledby="l3"></x-sw>`],
  [
    'by, disabled, invalid, required',
    `<span id="l4">N4</span><x-sw id="c4" aria-labelledby="l4" disabled error required></x-sw>`,
  ],
];

const HTML = `<!doctype html><meta charset="utf-8"><body><form>
${CASES.map(([, html]) => html).join('\n')}
<label for="native">NN</label><input id="native" type="checkbox" role="switch">
<label for="native-required">NR</label><input id="native-required" type="checkbox" role="switch" required>
</form><script>
customElements.define('x-sw', class extends HTMLElement {
  static formAssociated = true;
  constructor() {
    super();
    this.i = this.attachInternals();
    this.i.role = 'switch';
    this.i.ariaChecked = 'false';
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<button class="activator" type="button" tabindex="-1"${ACTIVATOR_HIDDEN}><span class="target"></span><span class="handle"><slot name="selected-icon"></slot><slot name="unselected-icon"></slot></span></button>';
  }
  connectedCallback() {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    if (this.hasAttribute('disabled')) this.i.ariaDisabled = 'true';
    if (this.hasAttribute('error')) this.i.ariaInvalid = 'true';
    if (this.hasAttribute('required')) this.i.ariaRequired = 'true';
  }
  check() { this.i.ariaChecked = 'true'; }
});
window.__check = () => {
  document.querySelectorAll('x-sw').forEach((c) => c.check());
  document.querySelector('#native').checked = true;
};
window.__labelClick = () => {
  const out = [];
  for (const id of ['c1', 'c2']) {
    document.activeElement?.blur?.();
    let clicked = false;
    const el = document.getElementById(id);
    el.addEventListener('click', () => { clicked = true; }, { once: true });
    (document.querySelector('label[for=' + id + ']') ?? el.closest('label')).click();
    out.push(id + ' focused=' + (document.activeElement === el) + ' host click=' + clicked);
  }
  return out.join('; ');
};
</script>`;

const TARGETS: Array<readonly [string, string]> = CASES.flatMap(
  ([label], n) => {
    const host = `document.querySelector('#c${n}')`;
    return [
      [`c${n} ${label} host`, host],
      [`c${n} ${label} handle`, `${host}.shadowRoot.querySelector('.handle')`],
      [`c${n} ${label} target`, `${host}.shadowRoot.querySelector('.target')`],
      [
        `c${n} ${label} activator`,
        `${host}.shadowRoot.querySelector('.activator')`,
      ],
    ] as const;
  },
);
TARGETS.push(['native switch', `document.querySelector('#native')`]);
TARGETS.push([
  'native switch, required',
  `document.querySelector('#native-required')`,
]);

const line = (label: string, o: unknown) =>
  console.log(`  ${label.padEnd(40)} ${JSON.stringify(o)}`);

type Reader = (phase: string) => Promise<void>;

async function run(read: Reader, evaluate: (expr: string) => Promise<unknown>) {
  console.log('  label activation:', await evaluate('window.__labelClick()'));
  await read('unchecked');
  await evaluate('window.__check()');
  await read('checked');
}

const dir = await mkdtemp(join(tmpdir(), 'switch-tree-'));
const file = join(dir, 'index.html');
await writeFile(file, HTML);
const url = pathToFileURL(file).href;

if (ENGINE === 'chromium') {
  const browser = await chromium.launch();
  console.log(`# chromium ${browser.version()}`);
  const p = await browser.newPage();
  await p.goto(url);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Accessibility.enable');
  await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
  const read: Reader = async (phase) => {
    console.log(`  -- ${phase}`);
    for (const [label, expression] of TARGETS) {
      const { result } = (await cdp.send('Runtime.evaluate', {
        expression,
      })) as any;
      const { node: dom } = (await cdp.send('DOM.describeNode', {
        objectId: result.objectId,
      })) as any;
      const { nodes } = (await cdp.send('Accessibility.getPartialAXTree', {
        backendNodeId: dom.backendNodeId,
        fetchRelatives: true,
      })) as any;
      const n = nodes.find(
        (x: any) => x.backendDOMNodeId === dom.backendNodeId,
      );
      if (!n) {
        line(label, { accessible: null });
        continue;
      }
      const parent = nodes.find((x: any) => x.nodeId === n.parentId);
      const prop = (k: string) =>
        (n.properties ?? []).find((x: any) => x.name === k)?.value;
      line(label, {
        role: n.role?.value,
        name: n.name?.value ?? '',
        ignored: n.ignored,
        checked: prop('checked')?.value,
        disabled: prop('disabled')?.value,
        invalid: prop('invalid')?.value,
        required: prop('required')?.value,
        focusable: prop('focusable')?.value,
        parent: parent?.role?.value,
      });
    }
  };
  await run(read, (expression) => p.evaluate(expression));
  await browser.close();
} else if (ENGINE === 'webkit') {
  const browser = await webkit.launch();
  console.log(`# webkit ${browser.version()}`);
  const p = await browser.newPage();
  await p.goto(url);
  const impl = (p as any)._connection.toImpl(p);
  const s = impl.delegate._session;
  await s.send('DOM.getDocument');
  const props = async (nodeId: number) =>
    (await s.send('DOM.getAccessibilityPropertiesForNode', { nodeId }))
      .properties;
  const read: Reader = async (phase) => {
    console.log(`  -- ${phase}`);
    for (const [label, expression] of TARGETS) {
      const { result } = await s.send('Runtime.evaluate', { expression });
      const { nodeId } = await s.send('DOM.requestNode', {
        objectId: result.objectId,
      });
      const a = await props(nodeId);
      const parent = a.parentNodeId ? await props(a.parentNodeId) : undefined;
      line(label, {
        exists: a.exists,
        role: a.role,
        name: a.label ?? '',
        ignored: a.ignored,
        checked: a.checked,
        disabled: a.disabled,
        invalid: a.invalid,
        required: a.required,
        focused: a.focused,
        parent: parent?.role,
      });
    }
  };
  await run(read, (expression) => p.evaluate(expression));
  await browser.close();
} else {
  const exe = firefox.executablePath();
  const profile = await mkdtemp(join(tmpdir(), 'switch-ff-'));
  await writeFile(
    join(profile, 'user.js'),
    'user_pref("marionette.port", 2832);\nuser_pref("browser.shell.checkDefaultBrowser", false);\n',
  );
  const proc = spawn(
    exe,
    ['--marionette', '-headless', '-no-remote', '-profile', profile],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  await new Promise<void>((resolve) => {
    const on = (d: Buffer) => {
      if (d.toString().includes('Listening on port')) resolve();
    };
    proc.stdout.on('data', on);
    proc.stderr.on('data', on);
  });
  const sock = createConnection(2832, '127.0.0.1');
  let buf = Buffer.alloc(0);
  const pending = new Map<number, (v: [unknown, any]) => void>();
  sock.on('data', (d: Buffer) => {
    buf = Buffer.concat([buf, d]);
    for (;;) {
      const colon = buf.indexOf(':');
      if (colon < 0) return;
      const len = Number(buf.subarray(0, colon).toString());
      if (buf.length < colon + 1 + len) return;
      const msg = JSON.parse(
        buf.subarray(colon + 1, colon + 1 + len).toString(),
      );
      buf = buf.subarray(colon + 1 + len);
      if (Array.isArray(msg)) pending.get(msg[1])?.([msg[2], msg[3]]);
    }
  });
  let seq = 0;
  const send = (name: string, params: object = {}) =>
    new Promise<any>((resolve, reject) => {
      const id = ++seq;
      pending.set(id, ([err, res]) =>
        err
          ? reject(new Error(JSON.stringify(err)))
          : resolve(
              res && typeof res === 'object' && 'value' in res
                ? res.value
                : res,
            ),
      );
      const m = JSON.stringify([0, id, name, params]);
      sock.write(`${Buffer.byteLength(m)}:${m}`);
    });
  await new Promise((r) => setTimeout(r, 300));
  const session = await send('WebDriver:NewSession', { capabilities: {} });
  console.log(`# firefox ${session.capabilities?.browserVersion}`);
  await send('WebDriver:Navigate', { url });
  const evaluate = (expr: string) =>
    send('WebDriver:ExecuteScript', { script: `return ${expr};`, args: [] });
  const read: Reader = async (phase) => {
    console.log(`  -- ${phase}`);
    for (const [label, expr] of TARGETS) {
      const ref = await evaluate(expr);
      const a = await send('Marionette:GetAccessibilityPropertiesForElement', {
        id: Object.values(ref)[0],
      }).catch((e) => ({ error: String(e).slice(0, 80) }));
      line(label, a ?? { accessible: null });
    }
  };
  await run(read, evaluate);
  await send('WebDriver:DeleteSession');
  sock.end();
  proc.kill();
  await rm(profile, { recursive: true, force: true });
}
await rm(dir, { recursive: true });
