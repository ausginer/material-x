// Feature-proof probe for RD-98 property 5 (B5): each link's accessible name,
// read from the engine's own accessibility tree, not from page script.
// `toHaveAccessibleName` computes the name with `ivya` in the
// page, so CI's B5 rows in Firefox and WebKit don't read either engine's tree.
//
// node b5-engine-names.ts <packages/material-x, built> <variant> <engine>
//   variant: head     - the built badge as it is
//            contents - each badge's slot gets `display: contents` back, as
//                       if `slot { display: inline; }` were removed
//            unhidden - each badge's slot loses `aria-hidden`
//   engine:  chromium | firefox | webkit
//
// The readers follow `.plan/list-roles-1/probes/list-roles.ts`:
//   chromium - CDP Accessibility.getPartialAXTree
//   webkit   - the inspector's DOM.getAccessibilityPropertiesForNode, through
//              Playwright's in-process server
//   firefox  - Marionette's GetAccessibilityPropertiesForElement, on
//              Playwright's Firefox build started with --marionette
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [MX, VARIANT, ENGINE] = process.argv.slice(2) as [string, string, string];

const CASES: ReadonlyArray<readonly [string, string, string]> = [
  ['l1', '<mx-badge>3</mx-badge>', 'Inbox 3'],
  ['l2', '<mx-badge label="3 unread">3</mx-badge>', 'Inbox 3 unread'],
  [
    'l3',
    '<mx-badge label="New notification"></mx-badge>',
    'Inbox New notification',
  ],
  ['l4', '<mx-badge></mx-badge>', 'Inbox'],
  // `label` removed after the badge is defined.
  ['l5', '<mx-badge label="3 unread" data-remove>3</mx-badge>', 'Inbox 3'],
  // `label` set after the badge is defined.
  ['l6', '<mx-badge data-set="3 unread">3</mx-badge>', 'Inbox 3 unread'],
  // The text in a slotted element.
  [
    'l7',
    '<mx-badge label="3 unread"><span>3</span></mx-badge>',
    'Inbox 3 unread',
  ],
];

const BODY = CASES.map(
  ([id, html]) => `<p><a id="${id}" href="#inbox">Inbox ${html}</a></p>`,
).join('\n');

const AFTER = `
for (const b of document.querySelectorAll('[data-remove]')) b.removeAttribute('label');
for (const b of document.querySelectorAll('[data-set]')) b.label = b.dataset.set;
for (const b of document.querySelectorAll('mx-badge')) {
  if (VARIANT === 'contents') {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('slot { display: contents; }');
    b.shadowRoot.adoptedStyleSheets = [...b.shadowRoot.adoptedStyleSheets, sheet];
  } else if (VARIANT === 'unhidden') {
    b.shadowRoot.querySelector('slot').removeAttribute('aria-hidden');
  }
}
document.body.dataset.ready = getComputedStyle(document.querySelector('#l2 mx-badge').shadowRoot.querySelector('slot')).display
  + ' ' + document.querySelector('#l2 mx-badge').shadowRoot.querySelector('slot').getAttribute('aria-hidden');
`;

async function page(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'b5-'));
  const entry = join(dir, 'entry.js');
  await writeFile(
    entry,
    `import ${JSON.stringify(join(MX, 'badge/badge.js'))};`,
  );
  const build = await rolldown({ input: entry, platform: 'browser' });
  const { output } = await build.generate({ format: 'iife' });
  const code = output
    .filter((c) => c.type === 'chunk')
    .map((c) => (c as { code: string }).code)
    .join('\n');
  const file = join(dir, 'index.html');
  await writeFile(
    file,
    `<!doctype html><html><head><meta charset="utf-8"></head><body>${BODY}
<script>${code}</script>
<script>const VARIANT = ${JSON.stringify(VARIANT)};${AFTER}</script></body></html>`,
  );
  return pathToFileURL(file).href;
}

function report(
  engine: string,
  ready: string,
  names: ReadonlyMap<string, string>,
): void {
  console.log(`# variant ${VARIANT}, engine ${engine}, slot of l2: ${ready}`);
  for (const [id, html, expected] of CASES) {
    // The comparison collapses white space, as AccName's flat string does;
    // the raw name is printed as the engine gave it.
    const raw = names.get(id) ?? '(none)';
    const name = raw.trim().replace(/\s+/gu, ' ');
    console.log(
      `${name === expected ? 'ok  ' : 'DIFF'} ${id} ${html} -> ${JSON.stringify(raw)} (B5: ${JSON.stringify(expected)})`,
    );
  }
}

async function readChromium(url: string): Promise<void> {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.goto(url);
  await p.waitForTimeout(200);
  const ready = await p.evaluate(() => document.body.dataset['ready'] ?? '');
  const cdp = await p.context().newCDPSession(p);
  const { root } = (await cdp.send('DOM.getDocument', { depth: -1 })) as {
    root: { nodeId: number };
  };
  const names = new Map<string, string>();
  for (const [id] of CASES) {
    const { nodeId } = (await cdp.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: `#${id}`,
    })) as { nodeId: number };
    const { nodes } = (await cdp.send('Accessibility.getPartialAXTree', {
      nodeId,
      fetchRelatives: false,
    })) as { nodes: Array<{ name?: { value: string } }> };
    names.set(id, nodes[0]?.name?.value ?? '');
  }
  report('chromium', ready, names);
  await browser.close();
}

async function readWebKit(url: string): Promise<void> {
  const browser = await webkit.launch();
  const p = await browser.newPage();
  await p.goto(url);
  await p.waitForTimeout(200);
  const ready = await p.evaluate(() => document.body.dataset['ready'] ?? '');
  const conn = (
    p as unknown as { _connection: { toImpl(x: unknown): unknown } }
  )._connection;
  const impl = conn.toImpl(p) as {
    delegate: { _session: { send(m: string, a?: object): Promise<any> } };
  };
  const s = impl.delegate._session;
  const { root } = await s.send('DOM.getDocument');
  const names = new Map<string, string>();
  for (const [id] of CASES) {
    const {
      nodeIds: [nodeId],
    } = await s.send('DOM.querySelectorAll', {
      nodeId: root.nodeId,
      selector: `#${id}`,
    });
    const { properties } = await s.send(
      'DOM.getAccessibilityPropertiesForNode',
      { nodeId },
    );
    names.set(id, `${properties.label ?? ''}`);
  }
  report('webkit', ready, names);
  await browser.close();
}

// Marionette: 'len:json' frames; [0, id, name, params] -> [1, id, error, result].
async function readFirefox(url: string): Promise<void> {
  const profile = await mkdtemp(join(tmpdir(), 'b5-ff-'));
  await writeFile(
    join(profile, 'user.js'),
    'user_pref("marionette.port", 2830);\nuser_pref("browser.shell.checkDefaultBrowser", false);\n',
  );
  const proc = spawn(
    firefox.executablePath(),
    ['--marionette', '-headless', '-no-remote', '-profile', profile],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  await new Promise<void>((resolve) => {
    const on = (d: Buffer) => {
      if (d.toString().includes('Listening on port')) resolve();
    };
    proc.stdout.on('data', on);
    proc.stderr.on('data', on);
  });
  const sock = createConnection(2830, '127.0.0.1');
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
      const s = JSON.stringify([0, id, name, params]);
      sock.write(`${Buffer.byteLength(s)}:${s}`);
    });
  await new Promise((r) => setTimeout(r, 300));
  await send('WebDriver:NewSession', { capabilities: {} });
  await send('WebDriver:Navigate', { url });
  await send('WebDriver:ExecuteAsyncScript', {
    script: 'const done = arguments[0]; setTimeout(done, 200);',
    args: [],
  });
  const ready = await send('WebDriver:ExecuteScript', {
    script: 'return document.body.dataset.ready;',
    args: [],
  });
  const names = new Map<string, string>();
  for (const [id] of CASES) {
    const r = await send('WebDriver:FindElement', {
      using: 'css selector',
      value: `#${id}`,
    });
    const a = await send('Marionette:GetAccessibilityPropertiesForElement', {
      id: Object.values(r)[0] as string,
    });
    names.set(id, `${a?.label ?? ''}`);
  }
  report('firefox', `${ready}`, names);
  await send('WebDriver:DeleteSession');
  sock.end();
  proc.kill();
  await rm(profile, { recursive: true, force: true });
}

const url = await page();
if (ENGINE === 'chromium') await readChromium(url);
else if (ENGINE === 'webkit') await readWebKit(url);
else if (ENGINE === 'firefox') await readFirefox(url);
else throw new Error('engine?');
