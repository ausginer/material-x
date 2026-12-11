// #673's feature proof: what each engine's own accessibility tree holds for
// mx-snackbar's status region (RD-152 property 3, the plan's S11 and S14):
// the host's role and live setting, and what is below it, closed, open, open
// after the page changes its text, and open with `hidden`. One case per page.
//
// node snackbar-status.ts <packages> <chromium|firefox|webkit>
// Build the packages first. Derived from dialog-1/probes/dialog-names.ts:
// Chromium through CDP's Accessibility domain, WebKit through Playwright's
// own session (DOM.getAccessibilityPropertiesForNode), Firefox through
// Marionette's chrome context (nsIAccessible).
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [PACKAGES, ENGINE] = process.argv.slice(2) as [string, string];

const SNACKBAR =
  '<mx-snackbar>Photo archived<mx-button slot="action" color="text">Undo</mx-button></mx-snackbar>';

// label, a script run after the page is built (`S` is the mx-snackbar).
const CASES: ReadonlyArray<readonly [string, string]> = [
  ['closed', ''],
  ['open', 'S.show();'],
  [
    'open, text changed',
    'S.show(); await new Promise((r) => setTimeout(r, 300)); S.firstChild.textContent = "Photo deleted";',
  ],
  ['open, hidden', 'S.show(); S.hidden = true;'],
  [
    'closed after open',
    'S.show(); await new Promise((r) => setTimeout(r, 300)); S.close();',
  ],
  [
    'closed after open, 3 s',
    'S.show(); await new Promise((r) => setTimeout(r, 300)); S.close(); await new Promise((r) => setTimeout(r, 3000)); console.log("popover display " + getComputedStyle(S.shadowRoot.querySelector(".host")).display + ", open " + S.open);',
  ],
  [
    'closed after open, no exit transition',
    'S.show(); await new Promise((r) => setTimeout(r, 300)); S.shadowRoot.querySelector(".host").style.transition = "none"; S.close();',
  ],
  [
    'closed after open, then reopened and closed',
    'S.show(); await new Promise((r) => setTimeout(r, 300)); S.close(); await new Promise((r) => setTimeout(r, 600)); S.show(); await new Promise((r) => setTimeout(r, 300)); S.close();',
  ],
];

const dir = await mkdtemp(join(tmpdir(), 'snackbar-status-'));
const entry = join(dir, 'entry.js');
await writeFile(
  entry,
  `${['snackbar/snackbar', 'button/button']
    .map(
      (f) =>
        `await import(${JSON.stringify(join(PACKAGES, 'material-x', `${f}.js`))});`,
    )
    .join('\n')}
const CASES = ${JSON.stringify(CASES)};
const [, after] = CASES[Number(location.hash.slice(1))];
document.body.innerHTML = '<button id="page">Page</button>' + ${JSON.stringify(SNACKBAR)};
const S = document.querySelector('mx-snackbar');
await new (async function () {}).constructor('S', after)(S);
await new Promise((r) => setTimeout(r, 600));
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
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>snackbar status</title></head><body><script type="module">${code.replaceAll('</script', '<\\/script')}</script></body></html>`,
);
const url = pathToFileURL(file).href;
const print = (label: string, reading: unknown) =>
  console.log(`  ${label.padEnd(20)} ${JSON.stringify(reading)}`);
const HOST = "document.querySelector('mx-snackbar')";

if (ENGINE === 'chromium' || ENGINE === 'webkit') {
  const browser = await (ENGINE === 'chromium' ? chromium : webkit).launch();
  console.log(`# ${ENGINE} ${browser.version()}`);
  for (const [n, [label]] of CASES.entries()) {
    const p = await browser.newPage();
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    p.on('console', (m) => console.log(`  ${label}: ${m.text()}`));
    await p.goto(`${url}#${n}`);
    await p.waitForFunction('window.__done');
    const s: any =
      ENGINE === 'chromium'
        ? await p.context().newCDPSession(p)
        : (p as any)._connection.toImpl(p).delegate._session;
    await (ENGINE === 'chromium'
      ? s.send('Accessibility.enable')
      : s.send('DOM.getDocument'));
    const { result } = await s.send('Runtime.evaluate', { expression: HOST });
    let reading: unknown;
    if (ENGINE === 'chromium') {
      const { nodes } = await s.send('Accessibility.getPartialAXTree', {
        objectId: result.objectId,
        fetchRelatives: false,
      });
      const below = async (id: string, depth: number): Promise<unknown[]> => {
        const { nodes: kids } = await s.send('Accessibility.getChildAXNodes', {
          id,
        });
        const out: unknown[] = [];
        for (const k of kids) {
          const role = k.role?.value;
          if (!k.ignored && role !== 'generic' && role !== 'none')
            out.push(`${role}${k.name?.value ? ` "${k.name.value}"` : ''}`);
          if (depth < 6) out.push(...(await below(k.nodeId, depth + 1)));
        }
        return out;
      };
      const a = nodes[0];
      reading = a.ignored
        ? { ignored: true }
        : {
            role: a.role?.value,
            live: a.properties?.find((q: any) => q.name === 'live')?.value
              ?.value,
            below: await below(a.nodeId, 0),
          };
    } else {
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
      reading =
        a.ignored || !a.exists
          ? { ignored: true }
          : {
              role: a.role,
              live: a.liveRegionStatus,
              below: await below(a.childNodeIds, 0),
            };
    }
    print(label, reading);
    await p.close();
  }
  await browser.close();
} else {
  const profile = await mkdtemp(join(tmpdir(), 'snackbar-status-ff-'));
  await writeFile(
    join(profile, 'user.js'),
    'user_pref("marionette.port", 2843);\nuser_pref("browser.shell.checkDefaultBrowser", false);\n',
  );
  const proc = spawn(
    firefox.executablePath(),
    [
      '--marionette',
      '-headless',
      '-no-remote',
      '-remote-allow-system-access',
      '-profile',
      profile,
    ],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
    },
  );
  await new Promise<void>((resolve) => {
    const on = (d: Buffer) => {
      if (d.toString().includes('Listening on port')) resolve();
    };
    proc.stdout.on('data', on);
    proc.stderr.on('data', on);
  });
  const sock = createConnection(2843, '127.0.0.1');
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
  const session = await send('WebDriver:NewSession', { capabilities: {} });
  console.log(`# firefox ${session.capabilities?.browserVersion}`);
  // Starts the accessibility service before any page loads.
  await send('Marionette:SetContext', { value: 'chrome' });
  await send('WebDriver:ExecuteScript', {
    script: `globalThis.__acc = Cc['@mozilla.org/accessibilityService;1'].getService(Ci.nsIAccessibilityService);`,
    args: [],
  });
  for (const [n, [label]] of CASES.entries()) {
    await send('Marionette:SetContext', { value: 'content' });
    await send('WebDriver:Navigate', { url: 'about:blank' });
    await send('WebDriver:Navigate', { url: `${url}#${n}` });
    await send('WebDriver:ExecuteAsyncScript', {
      script:
        'const done = arguments[0]; const t = setInterval(() => { const w = window.wrappedJSObject ?? window; if (w.__done) { clearInterval(t); done(); } }, 50);',
      args: [],
    });
    // The status node from the chrome context, its live setting, and the
    // role and name of each accessible below it.
    await send('Marionette:SetContext', { value: 'chrome' });
    const reading = await send('WebDriver:ExecuteScript', {
      script: `const svc = Cc['@mozilla.org/accessibilityService;1'].getService(Ci.nsIAccessibilityService);
        const attr = (acc, k) => { try { return acc.attributes.getStringProperty(k); } catch { return null; } };
        const below = (acc, out) => { for (let c = acc.firstChild; c; c = c.nextSibling) { const r = svc.getStringRole(c.role); if (!['section', 'text container'].includes(r)) out.push(r + (c.name ? ' "' + c.name + '"' : '')); below(c, out); } return out; };
        const found = [];
        const walk = (acc) => { const r = svc.getStringRole(acc.role); if (r === 'status' || attr(acc, 'xml-roles') === 'status') found.push({ role: r, xmlRoles: attr(acc, 'xml-roles'), live: attr(acc, 'live'), below: below(acc, []) }); for (let c = acc.firstChild; c; c = c.nextSibling) walk(c); };
        walk(svc.getAccessibleFor(gBrowser.selectedBrowser));
        return found.length ? found : { status: 'none' };`,
      args: [],
    });
    print(label, reading);
  }
  await send('Marionette:SetContext', { value: 'content' }).catch(() => {});
  await send('WebDriver:DeleteSession').catch(() => {});
  sock.end();
  proc.kill();
  await rm(profile, { recursive: true, force: true });
}
await rm(dir, { recursive: true });
