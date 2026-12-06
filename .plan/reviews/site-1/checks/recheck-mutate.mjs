// Applies one named mutation to the site's sources in slot f, exactly once per
// replacement, and fails if a replacement's text isn't found.
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = '/workspaces/worktrees/f/packages/site/';
const CSS = 'src/styles/chrome.styles.css';
const M = {
  // Appended rules: the implementer's G5 witnesses (s1-remediation-witnesses.txt).
  'G5-rail-item': [
    [
      CSS,
      null,
      'mx-navigation-rail:not(:defined) > mx-navigation-item:nth-of-type(1) { align-self: center; min-block-size: 0; padding: 0; }',
    ],
  ],
  'G5-bar-item': [
    [
      CSS,
      null,
      'mx-navigation-bar:not(:defined) > mx-navigation-item:nth-of-type(1) { flex: none; min-block-size: 0; padding: 0; }',
    ],
  ],
  'G5-fab': [
    [
      CSS,
      null,
      'mx-navigation-rail:not(:defined) > mx-link-fab { inline-size: auto; block-size: auto; margin: 0; }',
    ],
  ],
  'G5-logo': [[CSS, null, '.logo { display: inline; }']],
  'G5-trail-control': [
    [
      CSS,
      null,
      'mx-top-app-bar:not(:defined) > mx-switch-icon-button { inline-size: auto; block-size: auto; }',
    ],
  ],
  'G5-rail-width': [
    [
      CSS,
      null,
      'mx-navigation-rail:not(:defined), mx-navigation-rail[data-expandable]:not(:defined) { inline-size: auto !important; }',
    ],
  ],
  // The reviewer's: the trailing controls hidden before the upgrade, as at 01e2963e8.
  'G5-trail-none': [
    [
      CSS,
      null,
      'mx-top-app-bar:not(:defined) > [slot="trail"] { display: none !important; }',
    ],
  ],
  // The reviewer's: the expanded rail's FAB not extended before the upgrade.
  'G5-fab-expanded': [
    [
      CSS,
      '      inline-size: auto;\n      margin-block-end: 40px;',
      '      margin-block-end: 40px;',
    ],
  ],
  // The reviewer's: the head's script moved to the end of the body.
  'G6-body-end': [
    [
      'src/layouts/Page.astro',
      '    <script is:inline set:html={schemeScript} />\n',
      '',
    ],
    [
      'src/layouts/Page.astro',
      '  </body>',
      '    <script is:inline set:html={schemeScript} />\n  </body>',
    ],
  ],
  'G8-useragent': [
    [
      'src/search/search-entry.ts',
      'const isApple = /^(Mac|iP)/u.test(navigator.platform);',
      'const isApple = /Mac|iPhone|iPad/u.test(navigator.userAgent);',
    ],
  ],
  'G8-compact': [
    [
      'src/search/search-entry.ts',
      "  compactButton.setAttribute('aria-keyshortcuts', 'Meta+K');\n",
      '',
    ],
  ],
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
  if (from === null) {
    writeFileSync(path, `${text}\n${to}\n`);
    continue;
  }
  const found = text.split(from).length - 1;
  if (found !== count)
    throw new Error(`${name}: ${file}: found ${found}, expected ${count}`);
  writeFileSync(path, text.replaceAll(from, to));
}
console.log(`applied ${name}`);
