// #664's feature proof: what each engine's own accessibility tree holds for an
// open mx-dialog: the role, the name and the description of its native
// <dialog>, and of the slotted headline. One case per page load, because a
// modal dialog hides the rest of the page from the tree.
//
// node dialog-names.ts <packages> <chromium|firefox|webkit>
// Build the packages first. Derived from split-button-names-1/probes/names.ts:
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

const h2 = '<h2 slot="headline">Discard draft?</h2>';
const text = 'Your changes will be lost.';
const actions =
  '<mx-button slot="actions" color="text">Cancel</mx-button><mx-button slot="actions" color="text">Discard</mx-button>';

// label, markup, a script run after showModal() (`D` is the mx-dialog).
const CASES: ReadonlyArray<readonly [string, string, string]> = [
  ['basic, h2 headline', `<mx-dialog>${h2}${text}${actions}</mx-dialog>`, ''],
  [
    'basic, h2 headline, host aria-label',
    `<mx-dialog aria-label="Other">${h2}${text}${actions}</mx-dialog>`,
    '',
  ],
  [
    'basic, plain span headline',
    `<mx-dialog><span slot="headline">Discard draft?</span>${text}${actions}</mx-dialog>`,
    '',
  ],
  [
    'alert, h2 headline',
    `<mx-dialog alert>${h2}${text}${actions}</mx-dialog>`,
    '',
  ],
  [
    'basic, icon, h2 headline',
    `<mx-dialog><mx-icon slot="icon">delete</mx-icon>${h2}${text}${actions}</mx-dialog>`,
    '',
  ],
  [
    'full-screen, close, h2 headline',
    `<mx-dialog layout="full-screen"><mx-icon-button slot="close" aria-label="Close"><mx-icon>close</mx-icon></mx-icon-button><h2 slot="headline">New event</h2><p>Form</p><mx-button slot="actions" color="text">Save</mx-button></mx-dialog>`,
    '',
  ],
  [
    'basic, no headline, no aria-label',
    `<mx-dialog>${text}${actions}</mx-dialog>`,
    '',
  ],
  [
    'basic, aria-label removed after opening',
    `<mx-dialog aria-label="Other">${h2}${text}${actions}</mx-dialog>`,
    'D.removeAttribute("aria-label");',
  ],
  [
    'basic, headline text changed after opening',
    `<mx-dialog>${h2}${text}${actions}</mx-dialog>`,
    'D.querySelector("h2").textContent = "Delete file?";',
  ],
];

const dir = await mkdtemp(join(tmpdir(), 'dialog-names-'));
const entry = join(dir, 'entry.js');
await writeFile(
  entry,
  `${['dialog/dialog', 'button/button', 'button/icon-button', 'icon/icon']
    .map(
      (f) =>
        `await import(${JSON.stringify(join(PACKAGES, 'material-x', `${f}.js`))});`,
    )
    .join('\n')}
const CASES = ${JSON.stringify(CASES)};
const [, html, after] = CASES[Number(location.hash.slice(1))];
document.body.innerHTML = '<button id="opener">Open</button>' + html;
const D = document.querySelector('mx-dialog');
document.getElementById('opener').focus();
D.showModal();
new Function('D', after)(D);
await new Promise((r) => setTimeout(r, 500));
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
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>dialog names</title></head><body><script type="module">${code.replaceAll('</script', '<\\/script')}</script></body></html>`,
);
const url = pathToFileURL(file).href;
const print = (label: string, reading: unknown) =>
  console.log(`  ${label.padEnd(44)} ${JSON.stringify(reading)}`);
const DIALOG =
  "document.querySelector('mx-dialog').shadowRoot.querySelector('dialog')";
const HEADLINE = "document.querySelector('mx-dialog [slot=headline]')";

if (ENGINE === 'chromium' || ENGINE === 'webkit') {
  const browser = await (ENGINE === 'chromium' ? chromium : webkit).launch();
  console.log(`# ${ENGINE} ${browser.version()}`);
  for (const [n, [label]] of CASES.entries()) {
    const p = await browser.newPage();
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    await p.goto(`${url}#${n}`);
    await p.waitForFunction('window.__done');
    const s: any =
      ENGINE === 'chromium'
        ? await p.context().newCDPSession(p)
        : (p as any)._connection.toImpl(p).delegate._session;
    await (ENGINE === 'chromium'
      ? s.send('Accessibility.enable')
      : s.send('DOM.getDocument'));
    const read = async (expression: string) => {
      const { result } = await s.send('Runtime.evaluate', { expression });
      if (!result.objectId) return null;
      if (ENGINE === 'chromium') {
        const { nodes } = await s.send('Accessibility.getPartialAXTree', {
          objectId: result.objectId,
          fetchRelatives: false,
        });
        const a = nodes[0];
        return a.ignored
          ? { ignored: true }
          : {
              role: a.role?.value,
              name: a.name?.value,
              description: a.description?.value,
            };
      }
      const { nodeId } = await s.send('DOM.requestNode', {
        objectId: result.objectId,
      });
      const { properties: a } = await s.send(
        'DOM.getAccessibilityPropertiesForNode',
        { nodeId },
      );
      return a.ignored || !a.exists
        ? { ignored: true }
        : { role: a.role, name: a.label };
    };
    print(`${label}: dialog`, await read(DIALOG));
    const headline = await read(HEADLINE);
    if (headline) print(`${label}: headline`, headline);
    await p.close();
  }
  await browser.close();
} else {
  const profile = await mkdtemp(join(tmpdir(), 'dialog-names-ff-'));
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
    // The tree from the chrome context: each dialog, alert dialog and heading,
    // with its name and description.
    await send('Marionette:SetContext', { value: 'chrome' });
    const tree = await send('WebDriver:ExecuteScript', {
      script: `const svc = Cc['@mozilla.org/accessibilityService;1'].getService(Ci.nsIAccessibilityService);
        const out = [];
        const walk = (acc) => {
          const role = svc.getStringRole(acc.role);
          if (/dialog|heading/.test(role)) { let xmlRoles = null; try { xmlRoles = acc.attributes.getStringProperty('xml-roles'); } catch {} out.push({ role, xmlRoles, name: acc.name, description: acc.description }); }
          for (let c = acc.firstChild; c; c = c.nextSibling) walk(c);
        };
        walk(svc.getAccessibleFor(gBrowser.selectedBrowser));
        return out;`,
      args: [],
    });
    print(label, tree);
  }
  await send('Marionette:SetContext', { value: 'content' }).catch(() => {});
  await send('WebDriver:DeleteSession').catch(() => {});
  sock.end();
  proc.kill();
  await rm(profile, { recursive: true, force: true });
}
await rm(dir, { recursive: true });
