// Feature-proof probe for #542, RD-113 properties 2 to 4 (S4, S7): the bar's button, the open view's dialog and its
// field, read from each engine's own accessibility tree, not from page script. The plan asks the feature proof to read
// the dialog's and the field's names in Firefox's and WebKit's trees. Adapted from the navigation rail's
// `../navigation-rail-1/r13-engine-trees.ts` (on `material-x/navigation-rail-1`), whose readers follow
// `../badge-1/b5-engine-names.ts`.
//
// node engine-trees.ts <packages/material-x, built> <variant> <engine> [label | labelledby]
//   variant:    a label for the build, printed with the results
//   engine:     chromium | firefox | webkit
//   label:      the view also has aria-label="Site search", which names the dialog and the field instead
//   labelledby: the view also has aria-labelledby="site-search", the id of a heading "Site search" in the page,
//               which names the dialog and the field instead (RD-113 property 4)
//   closed:     the view stays closed, so that the bar isn't inert; only the bar's reading applies
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [MX, VARIANT, ENGINE, LABELLED] = process.argv.slice(2) as [
  string,
  string,
  string,
  'label' | 'labelledby' | 'closed' | undefined,
];

// [the host's id, the element in its shadow tree, the expected role, the expected name]
const NAME =
  LABELLED === 'label' || LABELLED === 'labelledby'
    ? 'Site search'
    : 'Search the site';
const TARGETS: ReadonlyArray<readonly [string, string, RegExp, string]> = [
  ['bar', 'button', /^(button|pushbutton)$/u, 'Search'],
  ['view', 'dialog', /^dialog$/u, NAME],
  ['view', 'input', /^(searchbox|entry|textfield|search)$/u, NAME],
];

const BODY = `<mx-search-bar id="bar" aria-keyshortcuts="Meta+K"><mx-icon slot="icon">search</mx-icon>Search<kbd slot="trail" aria-hidden="true">⌘K</kbd></mx-search-bar>
${LABELLED === 'labelledby' ? '<h2 id="site-search">Site search</h2>' : ''}<mx-search-view id="view" placeholder="Search the site"${LABELLED === 'label' ? ' aria-label="Site search"' : LABELLED === 'labelledby' ? ' aria-labelledby="site-search"' : ''}><mx-icon slot="lead">search</mx-icon><mx-list><mx-list-link-item href="#r1">Result 1</mx-list-link-item></mx-list></mx-search-view>`;

async function page(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'search-trees-'));
  const entry = join(dir, 'entry.js');
  await writeFile(
    entry,
    [
      'icon/icon.js',
      'list/list.js',
      'list/list-link-item.js',
      'search/search-bar.js',
      'search/search-view.js',
    ]
      .map((m) => `import ${JSON.stringify(join(MX, m))};`)
      .join('\n'),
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
<script>const v = document.querySelector('#view'); if (${JSON.stringify(LABELLED !== 'closed')}) v.showModal(); document.body.dataset.ready = String(v.shadowRoot.querySelector('dialog').matches(':modal'));</script></body></html>`,
  );
  return pathToFileURL(file).href;
}

type Read = Readonly<{ role: string; name: string }>;

function report(engine: string, ready: string, reads: readonly Read[]): void {
  console.log(
    `# variant ${VARIANT}${LABELLED ? `, ${LABELLED}` : ''}, engine ${engine}, dialog modal: ${ready}`,
  );
  TARGETS.forEach(([host, element, role, name], index) => {
    const r = reads[index]!;
    const ok = role.test(r.role) && r.name.trim() === name;
    console.log(
      `${ok ? 'ok  ' : 'DIFF'} #${host} ${element} role ${JSON.stringify(r.role)} name ${JSON.stringify(r.name)} (expected ${role}, ${JSON.stringify(name)})`,
    );
  });
}

async function readChromium(url: string): Promise<void> {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.goto(url);
  await p.waitForTimeout(300);
  const ready = await p.evaluate(() => document.body.dataset['ready'] ?? '');
  const cdp = await p.context().newCDPSession(p);
  const { root } = (await cdp.send('DOM.getDocument', {
    depth: -1,
    pierce: true,
  })) as any;
  // The backend node id of each target: the element of that name in the host's shadow tree.
  const ids = new Map<string, number>();
  const walk = (n: any, host?: string) => {
    const attrs: string[] = n.attributes ?? [];
    const id = attrs.includes('id')
      ? attrs[attrs.indexOf('id') + 1]
      : undefined;
    if (host) {
      const key = `${host} ${String(n.localName)}`;
      if (!ids.has(key)) ids.set(key, n.backendNodeId);
    }
    for (const c of n.children ?? []) walk(c, host);
    for (const s of n.shadowRoots ?? []) walk(s, id ?? host);
  };
  walk(root);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as any;
  const reads = TARGETS.map(([host, element]) => {
    const node = nodes.find(
      (x: any) => x.backendDOMNodeId === ids.get(`${host} ${element}`),
    );
    return {
      role: `${node?.role?.value ?? '(none)'}`,
      name: `${node?.name?.value ?? ''}`,
    };
  });
  report('chromium', ready, reads);
  await browser.close();
}

async function readWebKit(url: string): Promise<void> {
  const browser = await webkit.launch();
  const p = await browser.newPage();
  await p.goto(url);
  await p.waitForTimeout(300);
  const ready = await p.evaluate(() => document.body.dataset['ready'] ?? '');
  const conn = (
    p as unknown as { _connection: { toImpl(x: unknown): unknown } }
  )._connection;
  const impl = conn.toImpl(p) as {
    delegate: {
      _session: {
        send(m: string, a?: object): Promise<any>;
        on(e: string, f: (x: any) => void): void;
      };
    };
  };
  const s = impl.delegate._session;
  const pushed: any[] = [];
  s.on('DOM.setChildNodes', (e: any) => pushed.push(...e.nodes));
  const { root } = await s.send('DOM.getDocument');
  const shadowOf = async (host: string): Promise<number | undefined> => {
    const hostId = (
      await s.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: `#${host}`,
      })
    ).nodeIds[0];
    await s.send('DOM.requestChildNodes', { nodeId: hostId, depth: 1 });
    await new Promise((r) => setTimeout(r, 100));
    const byId = (list: any[]): any => {
      for (const n of list) {
        if (n.nodeId === hostId) return n;
        const f = byId([...(n.children ?? []), ...(n.shadowRoots ?? [])]);
        if (f) return f;
      }
    };
    return byId(pushed)?.shadowRoots?.[0]?.nodeId;
  };
  const reads: Read[] = [];
  for (const [host, element] of TARGETS) {
    const shadow = await shadowOf(host);
    const nodeId = shadow
      ? (
          await s.send('DOM.querySelectorAll', {
            nodeId: shadow,
            selector: element,
          })
        ).nodeIds[0]
      : undefined;
    if (!nodeId) {
      reads.push({ role: `(no node; shadow ${shadow})`, name: '' });
      continue;
    }
    const { properties } = await s.send(
      'DOM.getAccessibilityPropertiesForNode',
      { nodeId },
    );
    reads.push({
      role: `${properties.role ?? '(none)'}`,
      name: `${properties.label ?? ''}`,
    });
  }
  report('webkit', ready, reads);
  await browser.close();
}

// Marionette: 'len:json' frames; [0, id, name, params] -> [1, id, error, result].
async function readFirefox(url: string): Promise<void> {
  const profile = await mkdtemp(join(tmpdir(), 'search-trees-ff-'));
  await writeFile(
    join(profile, 'user.js'),
    'user_pref("marionette.port", 2830);\nuser_pref("browser.shell.checkDefaultBrowser", false);\n',
  );
  const proc = spawn(
    firefox.executablePath(),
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
  try {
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
        const msg = JSON.stringify([0, id, name, params]);
        sock.write(`${Buffer.byteLength(msg)}:${msg}`);
      });
    await new Promise((r) => setTimeout(r, 300));
    await send('WebDriver:NewSession', { capabilities: {} });
    await send('WebDriver:Navigate', { url });
    await send('WebDriver:ExecuteAsyncScript', {
      script: 'const done = arguments[0]; setTimeout(done, 300);',
      args: [],
    });
    const ready = await send('WebDriver:ExecuteScript', {
      script: 'return document.body.dataset.ready;',
      args: [],
    });
    const reads: Read[] = [];
    for (const [host, element] of TARGETS) {
      const hostEl = await send('WebDriver:FindElement', {
        using: 'css selector',
        value: `#${host}`,
      });
      const shadow = await send('WebDriver:GetShadowRoot', {
        id: Object.values(hostEl)[0] as string,
      });
      const el = await send('WebDriver:FindElementFromShadowRoot', {
        shadowRoot: Object.values(shadow)[0] as string,
        using: 'css selector',
        value: element,
      });
      const a = await send('Marionette:GetAccessibilityPropertiesForElement', {
        id: Object.values(el as object)[0] as string,
      });
      reads.push({ role: `${a?.role ?? '(none)'}`, name: `${a?.label ?? ''}` });
    }
    report('firefox', `${ready}`, reads);
    await send('WebDriver:DeleteSession');
    sock.end();
  } catch (error) {
    console.log('firefox error', error);
  } finally {
    proc.kill();
    await rm(profile, { recursive: true, force: true });
  }
}

const url = await page();
if (ENGINE === 'chromium') await readChromium(url);
else if (ENGINE === 'webkit') await readWebKit(url);
else if (ENGINE === 'firefox') await readFirefox(url);
else throw new Error('engine?');
