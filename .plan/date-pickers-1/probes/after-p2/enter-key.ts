// What Firefox tells Android's keyboard about Enter in a text field, for the owner's reading of 2026-12-25: Enter doesn't go
// on to the next field. `maybenext` is the hint that Firefox for Android turns into Tab (GeckoInputConnection.translateKey).
// The hint is made by IMEStateManager, which every platform shares, so desktop Firefox gives it, to privileged code alone.
//
// PORT=6006 node .plan/date-pickers-1/probes/after-p2/enter-key.ts <the path of a Firefox binary>
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = process.env['PORT'] ?? '6006';
const MARIONETTE = 28_281;
const profile = mkdtempSync(join(tmpdir(), 'enter-key-'));
writeFileSync(
  join(profile, 'user.js'),
  `user_pref('marionette.port', ${MARIONETTE});\nuser_pref('datareporting.policy.dataSubmissionEnabled', false);\n`,
);
const firefox = spawn(
  process.argv[2]!,
  [
    '--headless',
    '--no-remote',
    '--profile',
    profile,
    '--marionette',
    '--remote-allow-system-access',
  ],
  {
    stdio: 'ignore',
    env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
  },
);

const wait = async (ms: number) =>
  await new Promise((resolve) => setTimeout(resolve, ms));

async function open() {
  for (let tries = 0; tries < 60; tries++) {
    try {
      return await new Promise<ReturnType<typeof connect>>(
        (resolve, reject) => {
          const socket = connect(MARIONETTE, '127.0.0.1', () =>
            resolve(socket),
          );
          socket.once('error', reject);
        },
      );
    } catch {
      await wait(500);
    }
  }

  throw new Error('no Marionette');
}

const socket = await open();
let buffer = Buffer.alloc(0);
const waiting = new Map<number, (message: any[]) => void>();
socket.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);

  for (;;) {
    const colon = buffer.indexOf(':');
    const length = Number(buffer.subarray(0, colon).toString());

    if (colon < 0 || buffer.length < colon + 1 + length) {
      return;
    }

    const message = JSON.parse(
      buffer.subarray(colon + 1, colon + 1 + length).toString(),
    );
    buffer = buffer.subarray(colon + 1 + length);

    if (Array.isArray(message)) {
      waiting.get(message[1])?.(message);
    }
  }
});
let id = 0;
const send = async (name: string, params: object = {}): Promise<any> => {
  const text = JSON.stringify([0, ++id, name, params]);
  const answer = new Promise<any[]>((resolve) => waiting.set(id, resolve));
  socket.write(`${Buffer.byteLength(text)}:${text}`);
  const [, , error, result] = await answer;

  if (error) {
    throw new Error(`${name}: ${error.message}`);
  }

  return result;
};
const run = async (script: string, context = 'content') => {
  await send('Marionette:SetContext', { value: context });
  const { value } = await send('WebDriver:ExecuteScript', {
    script,
    args: [],
  });
  await send('Marionette:SetContext', { value: 'content' });
  return value;
};
/** The hint of the element that has the focus. */
const hint = async () => {
  await wait(300);
  return JSON.stringify(
    await run('return window.windowUtils.focusedActionHint', 'chrome'),
  );
};

try {
  const { capabilities } = await send('WebDriver:NewSession');
  console.log('# firefox', capabilities.browserVersion);

  const input = '<input class="field">';
  const element = '<x-field class="field"></x-field>';
  const button = '<button>Submit</button>';
  const cases: ReadonlyArray<readonly [name: string, html: string]> = [
    ['two native inputs in a form', `<form>${input}${input}</form>`],
    ['the same with a submit button', `<form>${input}${input}${button}</form>`],
    ['two native inputs with no form', `${input}${input}`],
    [
      'two form-associated elements with an input in the shadow root, in a form',
      `<form>${element}${element}</form>`,
    ],
    [
      'the same with enterkeyhint="next" on the inputs',
      `<form class="next">${element}${element}</form>`,
    ],
  ];

  for (const [name, html] of cases) {
    await send('WebDriver:Navigate', {
      url: `data:text/html,<!doctype html><title>${encodeURIComponent(name)}</title>`,
    });
    await run(`
      customElements.define('x-field', class extends HTMLElement {
        static formAssociated = true;
        constructor() {
          super();
          this.attachInternals();
          this.attachShadow({ mode: 'open', delegatesFocus: true }).innerHTML = '<input>';
        }
        connectedCallback() {
          if (this.closest('.next')) this.shadowRoot.firstChild.enterKeyHint = 'next';
        }
      });
      document.body.innerHTML = ${JSON.stringify(html)};
      document.querySelector('.field').focus();
    `);
    console.log(`${name}: ${await hint()}`);
  }

  await send('WebDriver:Navigate', {
    url: `http://localhost:${PORT}/iframe.html?id=date-picker--three-dates&viewMode=story`,
  });

  for (let tries = 0; tries < 60; tries++) {
    if (await run("return !!document.querySelector('mx-date-picker')")) {
      break;
    }

    await wait(500);
  }

  await run("document.querySelector('mx-text-field').focus()");
  console.log(
    `the story's mx-text-field before the dates: ${await hint()}; focus in ${await run('return document.activeElement.localName')}`,
  );
} finally {
  socket.destroy();
  firefox.kill();
  await new Promise((resolve) => firefox.once('exit', resolve));
  rmSync(profile, { recursive: true, force: true });
}
