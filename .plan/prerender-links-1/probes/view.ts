// Opens the site in a visible browser for the owner's evaluation, with
// scripts off or on, and keeps it open until the window closes.
//
// `node .plan/prerender-links-1/probes/view.ts [--no-scripts] [--engine=chromium|firefox|webkit] [url]`
//
// The url defaults to `astro preview`'s, `http://localhost:4321/material-x/`.
import { ENGINES } from './support.ts';

const args = process.argv.slice(2);
const isScriptless = args.includes('--no-scripts');
const engine =
  args.find((arg) => arg.startsWith('--engine='))?.slice('--engine='.length) ??
  'chromium';
const url =
  args.find((arg) => !arg.startsWith('--')) ??
  'http://localhost:4321/material-x/';
const type = ENGINES[engine];

if (!type) {
  throw new Error(`Unknown engine: ${engine}`);
}

const browser = await type.launch({ headless: false });
const context = await browser.newContext({
  javaScriptEnabled: !isScriptless,
  viewport: null,
});
const page = await context.newPage();
await page.goto(url);
console.log(`${engine}, scripts ${isScriptless ? 'off' : 'on'}: ${url}`);
await page.waitForEvent('close', { timeout: 0 });
await browser.close();
