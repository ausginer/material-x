// The feature proof's probe of which Playwright engine hyphenates (#590,
// RD-142 property 2). For each engine and language, a box of the label's
// type, with `hyphens: auto` and `overflow-wrap: normal`, holds a word wider
// than the box. It prints the word's lines, read from its characters' boxes,
// and the box's scroll width. `hyphens: manual` is the control.
// Run from the repository: `node .plan/reviews/rail-label-wrap-1/probes/hyphenation.ts`.
const ROOT = new URL('../../../../', import.meta.url);
const { chromium, firefox, webkit } = (await import(
  new URL('node_modules/playwright/index.mjs', ROOT).href
)) as typeof import('playwright');

const CASES = [
  ['en', 'Internationalization', 64, 'auto'],
  ['en', 'Internationalization', 96, 'auto'],
  ['en-US', 'Internationalization', 64, 'auto'],
  ['de', 'Donaudampfschifffahrtsgesellschaft', 96, 'auto'],
  ['de', 'Donaudampfschifffahrtsgesellschaft', 96, 'manual'],
  ['de', 'Internationalisierung', 64, 'auto'],
] as const;

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  for (const [lang, word, width, hyphens] of CASES) {
    const result = await page.evaluate(
      ([lang, word, width, hyphens]) => {
        document.body.innerHTML = '';
        const box = document.createElement('div');
        box.lang = lang;
        box.textContent = word;
        Object.assign(box.style, {
          inlineSize: `${width}px`,
          font: '500 12px/16px sans-serif',
          letterSpacing: '0.5px',
          hyphens,
          overflowWrap: 'normal',
        });
        document.body.append(box);
        // A drawn hyphen widens the line past its characters' boxes: read the
        // text of each line, and whether a line ends inside the word.
        const text = box.firstChild as Text;
        const range = document.createRange();
        const tops: number[] = [];
        for (let offset = 0; offset < text.length; offset += 1) {
          range.setStart(text, offset);
          range.setEnd(text, offset + 1);
          tops.push(Math.round(range.getClientRects()[0]!.top));
        }
        const lines: string[] = [];
        tops.forEach((top, offset) => {
          if (offset === 0 || top !== tops[offset - 1]) lines.push('');
          lines[lines.length - 1] += text.data[offset];
        });
        return { lines, scrollWidth: box.scrollWidth };
      },
      [lang, word, width, hyphens] as const,
    );
    console.log(
      `${name} ${lang} hyphens: ${hyphens}, ${word} in ${width}px: ${result.lines.join(' / ')}, scrollWidth ${result.scrollWidth}`,
    );
  }
  await browser.close();
}
