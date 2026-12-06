// Applies one named mutation to the site's sources in slot f, exactly once per
// replacement, and fails if a replacement's text isn't found.
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = '/workspaces/worktrees/f/packages/site/';
const M = {
  'G3-media': [
    [
      'src/styles/chrome.styles.css',
      '@media (width < 600px) {',
      '@media (width < 1px) {',
    ],
  ],
  'G5-boxes': [
    [
      'src/styles/chrome.styles.css',
      '  inline-size: 96px;\n  overflow: hidden;',
      '  overflow: hidden;',
    ],
    ['src/styles/chrome.styles.css', '    inline-size: 220px;\n', ''],
  ],
  'G6-inline': [
    [
      'src/layouts/Page.astro',
      '<script is:inline set:html={schemeScript} />',
      '',
    ],
  ],
  'G6-deferred': [
    [
      'src/layouts/Page.astro',
      '<script is:inline set:html={schemeScript} />',
      '<script is:inline type="module" set:html={schemeScript} />',
    ],
  ],
  'G7-removal': [
    [
      'src/theme/scheme-switch.ts',
      'const stored = next === system.value ? undefined : next;',
      'const stored: Scheme | undefined = next;',
    ],
  ],
  'G2-pagefind': [
    [
      'src/search/search-entry.ts',
      'let results: Promise<void> | undefined;',
      "let results: Promise<void> | undefined = import('./search-results.ts').then(({ connectResults }) => connectResults(view));",
    ],
  ],
  'G9-body': [
    ['src/layouts/Page.astro', '<body>', '<body data-pagefind-body>'],
    [
      'src/layouts/Page.astro',
      "data-pagefind-body={section ? '' : undefined}",
      '',
    ],
  ],
  'G12-decoded': [
    [
      'src/search/search-results.ts',
      'support.append(...renderExcerpt(excerpt));',
      'support.innerHTML = decodeEntities(excerpt);',
    ],
  ],
  'G4-selected': [
    [
      'src/layouts/Page.astro',
      "selected={destination.section === section ? '' : undefined}",
      'selected={undefined}',
      2,
    ],
  ],
  'G8-focus': [
    [
      'src/search/search-entry.ts',
      '(dockedWindow.matches ? bar : compactButton).focus();',
      '',
    ],
  ],
  'G8-shortcut': [
    [
      'src/search/search-entry.ts',
      "document.addEventListener('keydown', (event) => {",
      "document.addEventListener('x-never', (event: any) => {",
    ],
  ],
  'G10-enter': [
    [
      'src/search/search-results.ts',
      'location.assign(firstURL);',
      'void firstURL;',
    ],
  ],
  'G11-anchor': [
    [
      'src/styles/chrome.styles.css',
      '    position-anchor: --site-search;\n',
      '',
    ],
  ],
};

const name = process.argv[2];
for (const [file, from, to, count = 1] of M[name] ??
  (() => {
    throw new Error(`unknown ${name}`);
  })()) {
  const path = SITE + file;
  const text = readFileSync(path, 'utf8');
  const found = text.split(from).length - 1;
  if (found !== count)
    throw new Error(`${name}: ${file}: found ${found}, expected ${count}`);
  writeFileSync(path, text.replaceAll(from, to));
}
console.log(`applied ${name}`);
