// Feature-proof probe for #690, RD-154 properties 2, 6, 7, 5 and 15 (C6, C11, C12, C20): the chips' buttons and the
// set's host, read from each engine's own accessibility tree, not from page script. The plan's _Engines_ asks the
// feature proof to read Firefox's and WebKit's trees for C6, C11 and C12. Its readers follow
// `../search-1/engine-trees.ts`. Each engine's reading is printed whole, and the review reads it.
//
// node engine-trees.ts <packages/material-x, built> <engine>
//   engine: chromium | firefox | webkit
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [MX, ENGINE] = process.argv.slice(2) as [string, string];

// [the host's id, a selector in its shadow tree or '' for the host, what the plan expects]
const TARGETS: ReadonlyArray<readonly [string, string, string]> = [
  ['f1', 'button', 'C6: toggle button, not pressed, named "Images"'],
  ['f2', 'button', 'C6: toggle button, pressed, named "Videos"'],
  ['f2', 'svg.check', 'C6: no node'],
  ['set', '', 'C12: toolbar named "Recipients"'],
  ['i1', 'button.primary', 'C11: button named "Ping Qiang"'],
  ['i1', 'button.remove', 'C11: button named "Remove Ping Qiang"'],
  ['r1', 'button.primary', 'C20: no node (inert)'],
  ['r1', 'button.remove', 'C20: button named "Remove Travel"'],
];

const BODY = `<mx-chip-set id="set" aria-label="Recipients">
<mx-filter-chip id="f1">Images</mx-filter-chip>
<mx-filter-chip id="f2" selected>Videos</mx-filter-chip>
<mx-input-chip id="i1" removelabel="Remove Ping Qiang">Ping Qiang</mx-input-chip>
<mx-input-chip id="r1" removeonly removelabel="Remove Travel">Travel</mx-input-chip>
</mx-chip-set>`;

async function page(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'chip-trees-'));
  const entry = join(dir, 'entry.js');
  await writeFile(
    entry,
    ['chip/chip-set.js', 'chip/filter-chip.js', 'chip/input-chip.js']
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
<script>${code}</script></body></html>`,
  );
  return pathToFileURL(file).href;
}

function report(engine: string, reads: readonly unknown[]): void {
  console.log(`# engine ${engine}`);
  TARGETS.forEach(([host, selector, expected], index) => {
    console.log(
      `#${host} ${selector || '(host)'} — expected ${expected}\n  ${JSON.stringify(reads[index])}`,
    );
  });
}

async function readChromium(url: string): Promise<void> {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.goto(url);
  await p.waitForTimeout(300);
  const cdp = await p.context().newCDPSession(p);
  const { root } = (await cdp.send('DOM.getDocument', {
    depth: -1,
    pierce: true,
  })) as any;
  const find = (n: any, id: string): any => {
    const attrs: string[] = n.attributes ?? [];
    if (attrs.includes('id') && attrs[attrs.indexOf('id') + 1] === id) {
      return n;
    }
    for (const c of [...(n.children ?? []), ...(n.shadowRoots ?? [])]) {
      const f = find(c, id);
      if (f) return f;
    }
  };
  const reads: unknown[] = [];
  for (const [host, selector] of TARGETS) {
    const hostNode = find(root, host);
    let backendNodeId = hostNode.backendNodeId;
    if (selector) {
      const { nodeId } = (await cdp.send('DOM.querySelector', {
        nodeId: hostNode.shadowRoots[0].nodeId,
        selector,
      })) as any;
      backendNodeId = ((await cdp.send('DOM.describeNode', { nodeId })) as any)
        .node.backendNodeId;
    }
    const { nodes } = (await cdp.send('Accessibility.getPartialAXTree', {
      backendNodeId,
      fetchRelatives: false,
    })) as any;
    const n = nodes[0];
    reads.push({
      ignored: n?.ignored,
      role: n?.role?.value,
      name: n?.name?.value,
      pressed: n?.properties?.find((x: any) => x.name === 'pressed')?.value
        ?.value,
    });
  }
  report('chromium', reads);
  await browser.close();
}

async function readWebKit(url: string): Promise<void> {
  const browser = await webkit.launch();
  const p = await browser.newPage();
  await p.goto(url);
  await p.waitForTimeout(300);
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
  const hostOf = async (host: string): Promise<number> =>
    (
      await s.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: `#${host}`,
      })
    ).nodeIds[0];
  const shadowOf = async (hostId: number): Promise<number | undefined> => {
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
  const reads: unknown[] = [];
  for (const [host, selector] of TARGETS) {
    const hostId = await hostOf(host);
    let nodeId: number | undefined = hostId;
    if (selector) {
      const shadow = await shadowOf(hostId);
      nodeId = shadow
        ? (await s.send('DOM.querySelectorAll', { nodeId: shadow, selector }))
            .nodeIds[0]
        : undefined;
    }
    if (!nodeId) {
      reads.push('(no DOM node)');
      continue;
    }
    const { properties } = await s.send(
      'DOM.getAccessibilityPropertiesForNode',
      { nodeId },
    );
    const { exists, ignored, role, label, pressed, hidden } = properties;
    reads.push({ exists, ignored, hidden, role, label, pressed });
  }
  report('webkit', reads);
  await browser.close();
}

// Marionette: 'len:json' frames; [0, id, name, params] -> [1, id, error, result].
async function readFirefox(url: string): Promise<void> {
  const profile = await mkdtemp(join(tmpdir(), 'chip-trees-ff-'));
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
    const reads: unknown[] = [];
    for (const [host, selector] of TARGETS) {
      try {
        const hostEl = await send('WebDriver:FindElement', {
          using: 'css selector',
          value: `#${host}`,
        });
        let el = hostEl;
        if (selector) {
          const shadow = await send('WebDriver:GetShadowRoot', {
            id: Object.values(hostEl)[0] as string,
          });
          el = await send('WebDriver:FindElementFromShadowRoot', {
            shadowRoot: Object.values(shadow)[0] as string,
            using: 'css selector',
            value: selector,
          });
        }
        reads.push(
          await send('Marionette:GetAccessibilityPropertiesForElement', {
            id: Object.values(el as object)[0] as string,
          }),
        );
      } catch (error) {
        reads.push(`(error ${String(error)})`);
      }
    }
    report('firefox', reads);
    await send('WebDriver:DeleteSession');
    sock.end();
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
