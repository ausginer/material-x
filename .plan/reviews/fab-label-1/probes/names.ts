// What each engine's own accessibility tree names an `mx-fab` and an
// `mx-link-fab` with a label in the default slot, in each form of `extended`.
//
//   built      - the element as it is
//   display    - the label of a FAB that isn't extended has `display: none`
//   visibility - the same, with `visibility: hidden`
//   none       - the label is laid out as at the base, without the rule
//   nowrap     - the rule with `white-space: nowrap`, which shows whether the
//                lines that the label breaks into change its name
//
// Derived from .plan/split-button-names-1/probes/names.ts.
// node names.ts <packages> <chromium|firefox|webkit>
// Build the packages first, and run it from a directory of the repository.
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [PACKAGES, ENGINE] = process.argv.slice(2) as [string, string];

const own = 'S.querySelector(".host")';
const ICON = '<mx-icon slot="icon">add</mx-icon>';
const FORMS = [
  ['none', 'extended="none"', ''],
  ['absent', '', ''],
  ['closed', 'extended="closed"', ''],
  ['open', 'extended="open"', ''],
  ['open, then none', 'extended="open"', 'data-then="none"'],
  ['closed, then absent', 'extended="closed"', 'data-then=""'],
] as const;
const LABELS = [
  ['text', 'Create'],
  ['element', '<span>Create</span>'],
  ['two elements', '<b>Create</b> <span>file</span>'],
  ['two words', 'Get started'],
  ['an element of two words', '<span>Get started</span>'],
  ['text and an element', 'Create <b>file</b>'],
  ['two lines of markup', '\n  Start a new\n  message\n'],
] as const;
const CASES: ReadonlyArray<readonly [string, string, string]> = [
  ...(['mx-fab', 'mx-link-fab'] as const).flatMap((tag) =>
    LABELS.flatMap(([kind, label]) =>
      FORMS.map(
        ([form, attr, then]) =>
          [
            `${tag}, ${kind}, ${form}`,
            `<${tag} ID ${tag === 'mx-link-fab' ? 'href="#x"' : ''} ${attr} ${then}>${ICON}${label}</${tag}>`,
            own,
          ] as const,
      ),
    ),
  ),
  [
    'mx-fab, aria-label and text, none',
    `<mx-fab ID aria-label="Add">${ICON}Create</mx-fab>`,
    own,
  ],
  ['mx-fab, no label (control)', `<mx-fab ID>${ICON}</mx-fab>`, own],
];

const MODES = ['built', 'display', 'visibility', 'none', 'nowrap'] as const;
const body = CASES.map(
  ([, html], n) => `<div>${html.replace('ID', `id="c${n}"`)}</div>`,
).join('\n');

const dir = await mkdtemp(join(tmpdir(), 'names-'));
const entry = join(dir, 'entry.js');
await writeFile(
  entry,
  `const MODE = location.hash.slice(1);
${['fab/fab', 'fab/link-fab', 'icon/icon']
  .map(
    (f) =>
      `await import(${JSON.stringify(join(PACKAGES, 'material-x', `${f}.js`))});`,
  )
  .join('\n')}
const CSS = { display: 'display: none', visibility: 'visibility: hidden', nowrap: 'white-space: nowrap', none: 'display: contents; position: static; overflow: visible; inline-size: auto; block-size: auto' }[MODE];
const fabs = [...document.querySelectorAll('mx-fab, mx-link-fab')];
if (CSS) for (const f of fabs) { const s = new CSSStyleSheet(); s.replaceSync(':host(:not(:state(extended))) .label { ' + CSS + ' }'); f.shadowRoot.adoptedStyleSheets.push(s); }
await new Promise((r) => setTimeout(r, 300));
for (const f of fabs) if (f.dataset.then !== undefined) { if (f.dataset.then) f.setAttribute('extended', f.dataset.then); else f.removeAttribute('extended'); }
await new Promise((r) => setTimeout(r, 500));
window.__icons = fabs.length;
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
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>names</title></head><body>${body}<script type="module">${code.replaceAll('</script', '<\\/script')}</script></body></html>`,
);
const url = pathToFileURL(file).href;
const print = (label: string, reading: unknown) =>
  console.log(`  ${label.padEnd(46)} ${JSON.stringify(reading)}`);
const expr = (n: number) =>
  `((E) => { const S = E.shadowRoot; return ${CASES[n]![2]}; })(document.getElementById('c${n}'))`;

if (ENGINE === 'chromium' || ENGINE === 'webkit') {
  const browser = await (ENGINE === 'chromium' ? chromium : webkit).launch();
  console.log(`# ${ENGINE} ${browser.version()}`);
  for (const mode of MODES) {
    const p = await browser.newPage();
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    await p.goto(`${url}#${mode}`);
    await p.waitForFunction('window.__done');
    console.log(`\n## ${mode}, ${await p.evaluate('window.__icons')} FABs`);
    const s: any =
      ENGINE === 'chromium'
        ? await p.context().newCDPSession(p)
        : (p as any)._connection.toImpl(p).delegate._session;
    await (ENGINE === 'chromium'
      ? s.send('Accessibility.enable')
      : s.send('DOM.getDocument'));
    for (const [n, [label]] of CASES.entries()) {
      const { result } = await s.send('Runtime.evaluate', {
        expression: expr(n),
      });
      if (ENGINE === 'chromium') {
        const { nodes } = await s.send('Accessibility.getPartialAXTree', {
          objectId: result.objectId,
          fetchRelatives: false,
        });
        const a = nodes[0];
        const prop = (k: string) =>
          (a.properties ?? []).find((x: any) => x.name === k)?.value.value;
        print(
          label,
          a.ignored
            ? { ignored: true }
            : {
                role: a.role?.value,
                name: a.name?.value,
                disabled: prop('disabled'),
                expanded: prop('expanded'),
                hasPopup: prop('hasPopup'),
              },
        );
      } else {
        const { nodeId } = await s.send('DOM.requestNode', {
          objectId: result.objectId,
        });
        const { properties: a } = await s.send(
          'DOM.getAccessibilityPropertiesForNode',
          { nodeId },
        );
        print(
          label,
          a.ignored || !a.exists
            ? { ignored: true }
            : {
                role: a.role,
                name: a.label,
                disabled: a.disabled,
                expanded: a.expanded,
                isPopUpButton: a.isPopUpButton,
              },
        );
      }
    }
    await p.close();
  }
  await browser.close();
} else {
  const profile = await mkdtemp(join(tmpdir(), 'names-ff-'));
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
  await send('Marionette:SetContext', { value: 'chrome' });
  await send('WebDriver:ExecuteScript', {
    script: `globalThis.__acc = Cc['@mozilla.org/accessibilityService;1'].getService(Ci.nsIAccessibilityService); window.__acc = globalThis.__acc;`,
    args: [],
  });
  for (const mode of MODES) {
    await send('Marionette:SetContext', { value: 'content' });
    await send('WebDriver:Navigate', { url: 'about:blank' });
    await send('WebDriver:Navigate', { url: `${url}#${mode}` });
    await send('WebDriver:ExecuteAsyncScript', {
      script:
        'const done = arguments[0]; const t = setInterval(() => { const w = window.wrappedJSObject ?? window; if (w.__done) { clearInterval(t); done(); } }, 50);',
      args: [],
    });
    console.log(`\n## ${mode}`);
    for (const [n, [label]] of CASES.entries()) {
      const ref = await send('WebDriver:ExecuteScript', {
        script: `return ${expr(n)};`,
        args: [],
      });
      const a = await send('Marionette:GetAccessibilityPropertiesForElement', {
        id: Object.values(ref)[0],
      });
      print(label, a ? { role: a.role, name: a.label } : { ignored: true });
    }
    await send('Marionette:SetContext', { value: 'chrome' });
    const tree = await send('WebDriver:ExecuteScript', {
      script: `const svc = Cc['@mozilla.org/accessibilityService;1'].getService(Ci.nsIAccessibilityService);
        const out = [];
        const walk = (acc) => {
          const role = svc.getStringRole(acc.role);
          const state = {}, ext = {};
          acc.getState(state, ext);
          const list = svc.getStringStates(state.value, ext.value); const names = Array.from({ length: list.length }, (_, k) => list.item(k)).filter((s) => /unavailable|expanded|collapsed|has ?popup|expandable/i.test(s));
          if (/button|link|graphic|entry|text leaf|listitem/.test(role)) out.push([role, JSON.stringify(acc.name), names.join(' ')].join(' | '));
          for (let c = acc.firstChild; c; c = c.nextSibling) walk(c);
        };
        walk(svc.getAccessibleFor(gBrowser.selectedBrowser));
        return out;`,
      args: [],
    });
    console.log('  the tree in document order: role | name | states');
    for (const t of tree) console.log(`    ${t}`);
  }
  await send('Marionette:SetContext', { value: 'content' }).catch(() => {});
  await send('WebDriver:DeleteSession').catch(() => {});
  sock.end();
  proc.kill();
  await rm(profile, { recursive: true, force: true });
}
await rm(dir, { recursive: true });
