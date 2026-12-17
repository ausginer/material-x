// Probe: what raises the number of Escapes that a page can refuse on a native modal <dialog>, in Playwright's
// Chromium, Firefox and WebKit.
//
// node .plan/dialog-prevented-cancel-1/probes/earlier-dialogs.ts
//
// Each case does something a number of times in a new document. It then opens a dialog by a click, prevents each
// `cancel`, and presses Escape until the dialog closes. Each line has the number of presses that were refused.
import { chromium, firefox, webkit, type Page } from 'playwright';

const PAGE = `<button id="plain">Plain</button>
<button id="open-earlier">Open earlier</button>
<button id="open">Open</button>
<dialog id="earlier"><button id="shut">Shut</button></dialog>
<dialog id="form"><input></dialog>
<script>
  const get = (id) => document.getElementById(id);
  get('open-earlier').onclick = () => get('earlier').showModal();
  get('shut').onclick = () => get('earlier').close();
  get('open').onclick = () => get('form').showModal();
  get('form').oncancel = (event) => event.preventDefault();
</script>`;

const EARLIER: Readonly<Record<string, (page: Page) => Promise<void>>> = {
  'a click on a plain button': (page) => page.click('#plain'),
  'a dialog opened by a click, closed by its button': async (page) => {
    await page.click('#open-earlier');
    await page.click('#shut');
  },
  'a dialog opened by a click, closed by Escape': async (page) => {
    await page.click('#open-earlier');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(60);
  },
  'a dialog opened by a click, whose page refuses Escape until it closes':
    async (page) => {
      await countRefused(page);
    },
};

const LIMIT = 40;

async function countRefused(page: Page): Promise<string> {
  await page.click('#open');

  for (let refused = 0; refused < LIMIT; refused += 1) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(60);

    if (
      !(await page.evaluate(
        () => (document.getElementById('form') as HTMLDialogElement).open,
      ))
    ) {
      return String(refused);
    }
  }

  return `${LIMIT} or more`;
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`== ${type.name()} ${browser.version()}`);

  for (const [name, act] of Object.entries(EARLIER)) {
    const counts: string[] = [];

    for (const times of [0, 1, 2, 5, 10]) {
      const page = await browser.newPage();
      await page.setContent(PAGE);

      for (let time = 0; time < times; time += 1) {
        await act(page);
      }

      counts.push(`${times} times: ${await countRefused(page)}`);
      await page.close();
    }

    console.log(`${name}\n  refused after it  ${counts.join(', ')}`);
  }

  await browser.close();
}
