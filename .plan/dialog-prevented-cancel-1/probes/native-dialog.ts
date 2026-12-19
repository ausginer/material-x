// Probe: on which close requests a native modal <dialog> stays open when the page prevents `cancel`, in Playwright's
// Chromium, Firefox and WebKit, and whether handling Escape in `keydown` changes it.
//
// node .plan/dialog-prevented-cancel-1/probes/native-dialog.ts
//
// `form` is a dialog whose `cancel` the page always prevents. In the cases with a question, that listener also opens a
// second dialog, `question`, over it. Each line has the state of both after each input, and then the events.
import { chromium, firefox, webkit, type Page } from 'playwright';

const PAGE = `<button id="opener">Open</button>
<dialog id="form"><input id="field"><button id="request">Close</button></dialog>
<dialog id="question"><button id="keep">Keep</button></dialog>`;

type Case = Readonly<{
  name: string;
  isAsking?: boolean;
  isHandlingEscape?: boolean;
  inputs: readonly ('a' | 'Escape' | 'outside' | 'request' | 'keep')[];
}>;

const CASES: readonly Case[] = [
  { name: 'Escape', inputs: ['Escape', 'Escape', 'Escape'] },
  {
    name: 'type, Escape',
    inputs: ['a', 'Escape', 'a', 'Escape', 'a', 'Escape'],
  },
  {
    name: 'question, answered by Escape',
    isAsking: true,
    inputs: ['a', 'Escape', 'Escape', 'Escape', 'Escape', 'Escape'],
  },
  {
    name: 'question, answered by a click',
    isAsking: true,
    inputs: [
      'a',
      'Escape',
      'keep',
      'a',
      'Escape',
      'keep',
      'a',
      'Escape',
      'keep',
      'a',
      'Escape',
    ],
  },
  {
    name: 'requestClose() from a button',
    inputs: ['request', 'request', 'request', 'request', 'request'],
  },
  {
    name: 'closedby="any", a click outside',
    inputs: ['outside', 'outside', 'outside', 'outside', 'outside'],
  },
  {
    name: 'Escape handled in keydown',
    isHandlingEscape: true,
    inputs: ['Escape', 'Escape', 'Escape', 'Escape', 'Escape'],
  },
  {
    name: 'Escape handled in keydown, question',
    isAsking: true,
    isHandlingEscape: true,
    inputs: [
      'Escape',
      'Escape',
      'Escape',
      'Escape',
      'Escape',
      'Escape',
      'Escape',
    ],
  },
];

async function setUp(page: Page, isAsking: boolean, isHandlingEscape: boolean) {
  await page.setContent(PAGE);
  await page.evaluate(
    ([asks, handles]) => {
      const get = (id: string) =>
        document.getElementById(id) as HTMLDialogElement;
      const log: string[] = [];
      (window as any).log = log;
      for (const id of ['form', 'question']) {
        const dialog = get(id);
        dialog.addEventListener('cancel', (event) => {
          log.push(`${id} cancel${event.cancelable ? '' : ' NOT cancelable'}`);
          if (id === 'form') {
            event.preventDefault();
            if (asks) {
              get('question').showModal();
            }
          }
        });
        dialog.addEventListener('close', () => log.push(`${id} close`));
        if (handles) {
          dialog.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              dialog.requestClose();
            }
          });
        }
      }
      get('opener').addEventListener('click', () => get('form').showModal());
      get('request').addEventListener('click', () =>
        get('form').requestClose(),
      );
      get('keep').addEventListener('click', () => get('question').close());
    },
    [isAsking, isHandlingEscape] as const,
  );
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`== ${type.name()} ${browser.version()}`);
  for (const {
    name,
    isAsking = false,
    isHandlingEscape = false,
    inputs,
  } of CASES) {
    const page = await browser.newPage();
    await setUp(page, isAsking, isHandlingEscape);
    if (inputs.includes('outside')) {
      await page.evaluate(() =>
        document.getElementById('form')!.setAttribute('closedby', 'any'),
      );
    }
    await page.click('#opener');
    const states: string[] = [];
    for (const input of inputs) {
      if (input === 'outside') {
        await page.mouse.click(5, 5);
      } else if (input === 'request' || input === 'keep') {
        await page.click(`#${input}`);
      } else {
        await page.keyboard.press(input);
      }
      await page.waitForTimeout(60);
      const open = await page.evaluate(() =>
        ['form', 'question'].filter(
          (id) => (document.getElementById(id) as HTMLDialogElement).open,
        ),
      );
      states.push(`${input}: ${open.join('+') || 'none'}`);
    }
    const log = await page.evaluate(() => (window as any).log as string[]);
    console.log(
      `${name}\n  open after  ${states.join(', ')}\n  events      ${log.join(', ')}`,
    );
    await page.close();
  }
  await browser.close();
}
