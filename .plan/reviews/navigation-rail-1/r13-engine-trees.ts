// Feature-proof probe for #525, RD-105 property 4 (R13): the rail's role and
// name, and each item's link role and name, read from the engine's own
// accessibility tree, not from page script. Adapted from the bar's
// `../navigation-1/p11-engine-trees.ts`: the page is a rail with a menu button,
// a FAB and four items. Vitest's locators compute roles and names in the page,
// so CI's rows in Firefox and WebKit read neither engine's tree.
//
// node r13-engine-trees.ts <packages/material-x, built> <variant> <engine> [expanded]
//   variant: a label for the build, printed with the results
//   engine:  chromium | firefox | webkit
//
// The readers follow `.plan/reviews/badge-1/b5-engine-names.ts` on main:
//   chromium - CDP Accessibility.getFullAXTree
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

const [MX, VARIANT, ENGINE, EXPANDED] = process.argv.slice(2) as [
  string,
  string,
  string,
  string | undefined,
];

// [id, the item's content, the name RD-99 property 3 gives its link]
const ITEMS: ReadonlyArray<readonly [string, string, string]> = [
  ['i1', '<mx-icon slot="icon">home</mx-icon>Home', 'Home'],
  [
    'i2',
    '<mx-icon slot="icon">search</mx-icon>Search<mx-badge slot="badge">3</mx-badge>',
    'Search 3',
  ],
  [
    'i3',
    '<mx-icon slot="icon">inbox</mx-icon>Inbox<mx-badge slot="badge" label="3 unread">3</mx-badge>',
    'Inbox 3 unread',
  ],
  ['i4', '<mx-icon slot="icon">more</mx-icon>More', 'More'],
];

const BODY = `<mx-navigation-rail id="nav" aria-label="Main"${EXPANDED ? ' expanded' : ''}><mx-icon-button slot="menu" aria-label="Menu"><mx-icon>menu</mx-icon></mx-icon-button><mx-fab slot="fab" aria-label="Compose"><mx-icon slot="icon">edit</mx-icon></mx-fab>${ITEMS.map(
  ([id, html]) =>
    `<mx-navigation-item id="${id}" href="#${id}"${id === 'i1' ? ' selected' : ''}>${html}</mx-navigation-item>`,
).join('')}</mx-navigation-rail>`;

async function page(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'r13-'));
  const entry = join(dir, 'entry.js');
  await writeFile(
    entry,
    [
      'badge/badge.js',
      'button/icon-button.js',
      'fab/fab.js',
      'icon/icon.js',
      'navigation/navigation-rail.js',
      'navigation/navigation-item.js',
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
<script>document.body.dataset.ready = String(document.querySelector('#nav').getAttribute('role'));</script></body></html>`,
  );
  return pathToFileURL(file).href;
}

type Read = Readonly<{ role: string; name: string }>;

function report(
  engine: string,
  ready: string,
  nav: Read,
  links: ReadonlyMap<string, Read>,
): void {
  console.log(
    `# variant ${VARIANT}${EXPANDED ? ', expanded' : ''}, engine ${engine}, rail's role attribute: ${ready}`,
  );
  const navOk =
    /^(navigation|landmarknavigation|landmark)$/u.test(nav.role) &&
    nav.name === 'Main';
  console.log(
    `${navOk ? 'ok  ' : 'DIFF'} rail role ${JSON.stringify(nav.role)} name ${JSON.stringify(nav.name)} (R13: navigation, "Main")`,
  );
  for (const [id, , expected] of ITEMS) {
    const r = links.get(id) ?? { role: '(none)', name: '(none)' };
    const name = r.name.trim().replace(/\s+/gu, ' ');
    const ok = /link/u.test(r.role) && name === expected;
    console.log(
      `${ok ? 'ok  ' : 'DIFF'} ${id} role ${JSON.stringify(r.role)} name ${JSON.stringify(r.name)} (RD-99 P8: link, ${JSON.stringify(expected)})`,
    );
  }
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
  // Each backend node id: the rail, and each item's shadow anchor.
  const ids = new Map<string, number>();
  const walk = (n: any, host?: string) => {
    const attrs: string[] = n.attributes ?? [];
    const id = attrs[attrs.indexOf('id') + 1];
    if (n.nodeName === 'MX-NAVIGATION-RAIL') ids.set('nav', n.backendNodeId);
    if (n.nodeName === 'A' && host) ids.set(host, n.backendNodeId);
    const nextHost =
      n.nodeName === 'MX-NAVIGATION-ITEM' && attrs.includes('id') ? id : host;
    for (const c of n.children ?? []) walk(c, nextHost);
    for (const s of n.shadowRoots ?? []) walk(s, nextHost);
  };
  walk(root);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as any;
  const read = (key: string): Read => {
    const node = nodes.find((x: any) => x.backendDOMNodeId === ids.get(key));
    return {
      role: `${node?.role?.value ?? '(none)'}`,
      name: `${node?.name?.value ?? ''}`,
    };
  };
  report(
    'chromium',
    ready,
    read('nav'),
    new Map(ITEMS.map(([id]) => [id, read(id)])),
  );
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
  // Nodes arrive through DOM.setChildNodes; each item's node carries its
  // shadow root, whose children are the anchor.
  const pushed: any[] = [];
  s.on('DOM.setChildNodes', (e: any) => pushed.push(...e.nodes));
  const { root } = await s.send('DOM.getDocument');
  const nav = (
    await s.send('DOM.querySelectorAll', {
      nodeId: root.nodeId,
      selector: '#nav',
    })
  ).nodeIds[0];
  await s.send('DOM.requestChildNodes', { nodeId: nav, depth: -1 });
  await new Promise((r) => setTimeout(r, 300));
  if (process.env.R13_DEBUG)
    console.log(
      JSON.stringify(pushed, (k, v) =>
        k === 'attributes' ? undefined : v,
      ).slice(0, 1500),
    );
  const props = async (nodeId: number): Promise<Read> => {
    const { properties } = await s.send(
      'DOM.getAccessibilityPropertiesForNode',
      { nodeId },
    );
    return {
      role: `${properties.role ?? '(none)'}`,
      name: `${properties.label ?? ''}`,
    };
  };
  const anchorOf = (n: any): any => {
    if (n.nodeName === 'A') return n;
    for (const c of [...(n.children ?? []), ...(n.shadowRoots ?? [])]) {
      const f = anchorOf(c);
      if (f) return f;
    }
  };
  const links = new Map<string, Read>();
  for (const [id] of ITEMS) {
    const host = (
      await s.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: `#${id}`,
      })
    ).nodeIds[0];
    await s.send('DOM.requestChildNodes', { nodeId: host, depth: 1 });
    await new Promise((r) => setTimeout(r, 100));
    const byId = (list: any[]): any => {
      for (const n of list) {
        if (n.nodeId === host) return n;
        const f = byId([...(n.children ?? []), ...(n.shadowRoots ?? [])]);
        if (f) return f;
      }
    };
    const hostNode = byId(pushed);
    const shadowId = hostNode?.shadowRoots?.[0]?.nodeId;
    let anchor: number | undefined;
    if (shadowId) {
      anchor = (
        await s.send('DOM.querySelectorAll', {
          nodeId: shadowId,
          selector: 'a',
        })
      ).nodeIds[0];
    }
    links.set(
      id,
      anchor
        ? await props(anchor)
        : { role: `(no anchor; host ${host}, shadow ${shadowId})`, name: '' },
    );
  }
  report('webkit', ready, await props(nav), links);
  await browser.close();
}

// Marionette: 'len:json' frames; [0, id, name, params] -> [1, id, error, result].
async function readFirefox(url: string): Promise<void> {
  const profile = await mkdtemp(join(tmpdir(), 'r13-ff-'));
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
        const s = JSON.stringify([0, id, name, params]);
        sock.write(`${Buffer.byteLength(s)}:${s}`);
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
    const props = async (el: unknown): Promise<Read> => {
      const a = await send('Marionette:GetAccessibilityPropertiesForElement', {
        id: Object.values(el as object)[0] as string,
      });
      return { role: `${a?.role ?? '(none)'}`, name: `${a?.label ?? ''}` };
    };
    const nav = await props(
      await send('WebDriver:FindElement', {
        using: 'css selector',
        value: '#nav',
      }),
    );
    const links = new Map<string, Read>();
    for (const [id] of ITEMS) {
      const host = await send('WebDriver:FindElement', {
        using: 'css selector',
        value: `#${id}`,
      });
      const shadow = await send('WebDriver:GetShadowRoot', {
        id: Object.values(host)[0] as string,
      });
      const anchor = await send('WebDriver:FindElementFromShadowRoot', {
        shadowRoot: Object.values(shadow)[0] as string,
        using: 'css selector',
        value: 'a',
      });
      links.set(id, await props(anchor));
    }
    report('firefox', `${ready}`, nav, links);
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
