/**
 * The rows of the playground's code in a narrow window, NC1 to NC5
 * (`repo:RD-255`, `.plan/site-narrow-code-1/site-narrow-code-plan.md`), read
 * from the characters' boxes in the engine of the project.
 */
import { resolve } from 'node:path';
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readContentEntries } from '../../src/components/content.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  waitForChrome,
  waitForFonts,
} from '../support/site.ts';

/** The text of a line or of a drawn row, with its column in characters. */
type Line = Readonly<{ column: number; text: string }>;

/** The code of a page as the engine draws it. */
type DrawnCode = Readonly<{
  text: string;
  /** What a selection of the whole code copies. */
  selected: string;
  height: number;
  /** The characters that fit in a row of the block. */
  columns: number;
  rows: readonly Line[];
  /** The rows that reach past the block's edge. */
  past: readonly string[];
}>;

const NARROW = [360, 412, 599] as const;
const WIDE = [600, 1280] as const;
const PHONE = 412;

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

const content = await readContentEntries(
  resolve(import.meta.dirname, '../../src/components/content'),
);

async function open(
  name: string,
  width: number,
  javaScriptEnabled = true,
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    javaScriptEnabled,
  });

  await page.goto(`${server.url}material-x/components/${name}/`);
  await (javaScriptEnabled ? waitForChrome(page) : waitForFonts(page));
  return page;
}

/** The lines that property 1 of the decision gives for `markup`. */
function linesOf(markup: string): Line[] {
  const read = (
    node: DefaultTreeAdapterMap['parentNode'],
    column: number,
  ): Line[] =>
    node.childNodes.flatMap((child): Line[] => {
      const { startOffset, endOffset } = child.sourceCodeLocation!;

      if (!('tagName' in child)) {
        const text = markup
          .slice(startOffset, endOffset)
          .replaceAll(/\s+/gu, ' ')
          .trim();

        return text === '' ? [] : [{ column, text }];
      }

      const { attrs = {}, endTag } = child.sourceCodeLocation!;
      const attributes = Object.values(attrs).map((attribute) => ({
        column: column + 2,
        text: markup.slice(attribute.startOffset, attribute.endOffset),
      }));

      return [
        ...(attributes.length === 0
          ? [{ column, text: `<${child.tagName}>` }]
          : [
              { column, text: `<${child.tagName}` },
              ...attributes,
              { column, text: '>' },
            ]),
        ...read(child, column + 2),
        ...(endTag ? [{ column, text: `</${child.tagName}>` }] : []),
      ];
    });

  return read(parseFragment(markup, { sourceCodeLocationInfo: true }), 0);
}

/** Reads the drawn code, or the same text drawn as one plain text. */
function readCode(page: Page, isPlain = false): Promise<DrawnCode> {
  return page.locator('.code-block code').evaluate((code, plain) => {
    if (plain) {
      code.replaceChildren(code.textContent);
    }

    const block = code.closest('pre')!;
    const probe = document.createElement('span');
    probe.style.cssText = 'position: absolute; white-space: pre';
    probe.textContent = '0'.repeat(100);
    code.append(probe);
    const advance = probe.getBoundingClientRect().width / 100;
    probe.remove();

    const { left, right, height } = block.getBoundingClientRect();
    const rows: Array<{
      top: number;
      start: number;
      end: number;
      text: string;
    }> = [];
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const range = document.createRange();

    while (walker.nextNode()) {
      const node = walker.currentNode as Text;

      for (let index = 0; index < node.length; index++) {
        range.setStart(node, index);
        range.setEnd(node, index + 1);
        // A collapsed character has no box, or an empty one.
        const box = [...range.getClientRects()].find(({ width }) => width > 0);

        if (box) {
          const last = rows.at(-1);

          if (last && Math.abs(last.top - box.top) < 4) {
            last.text += node.data[index]!;
            last.end = Math.max(last.end, box.right);
          } else {
            rows.push({
              top: box.top,
              start: box.left,
              end: box.right,
              text: node.data[index]!,
            });
          }
        }
      }
    }

    const selection = getSelection()!;
    selection.selectAllChildren(code);
    const selected = selection.toString();
    selection.removeAllRanges();

    return {
      text: code.textContent,
      selected,
      height,
      columns: Math.floor((right - left) / advance),
      rows: rows.map(({ start, text }) => ({
        column: Math.round(((start - left) / advance) * 100) / 100,
        text: text.trim(),
      })),
      past: rows.filter(({ end }) => end > right + 0.5).map(({ text }) => text),
    };
  }, isPlain);
}

const withoutSpaces = (text: string) => text.replaceAll(/\s/gu, '');

/**
 * What differs between the drawn rows and the lines of `markup`. A line that
 * fits is one row. A longer one wraps into several, each of which starts at the
 * line's column.
 */
function findFaults(
  markup: string,
  { text, columns, rows, past }: DrawnCode,
): string[] {
  const faults = past.map((row) => `"${row}" is past the edge`);
  let at = 0;

  if (text !== markup) {
    faults.push(`the text is "${text}"`);
  }

  for (const line of linesOf(markup)) {
    const wanted = withoutSpaces(line.text);
    const first = at;
    let drawn = '';

    while (at < rows.length && drawn.length < wanted.length) {
      const row = rows[at]!;

      if (Math.abs(row.column - line.column) > 0.25) {
        faults.push(`"${row.text}" is at ${row.column}, not ${line.column}`);
      }

      drawn += withoutSpaces(row.text);
      at += 1;
    }

    const isWhole =
      line.column + line.text.length > columns ||
      (at - first === 1 && rows[first]!.text === line.text);

    if (drawn !== wanted || !isWhole) {
      const shown = rows.slice(first, at).map((row) => row.text);

      return [...faults, `"${shown.join('|')}" is drawn, not "${line.text}"`];
    }
  }

  return [...faults, ...rows.slice(at).map((row) => `"${row.text}" is left`)];
}

describe('NC1: the lines in a narrow window', () => {
  for (const [name, { entry }] of content) {
    it(`should draw the code of /material-x/components/${name}/ in its lines at ${NARROW.join(', ')}px`, async () => {
      const page = await open(name, NARROW[0]);

      try {
        for (const width of NARROW) {
          // oxlint-disable-next-line no-await-in-loop -- one width at a time
          await page.setViewportSize({ width, height: 900 });
          expect(
            // oxlint-disable-next-line no-await-in-loop -- read at this width
            findFaults(entry.playground.markup, await readCode(page)),
            `${width}px`,
          ).toEqual([]);
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('NC1: a word without a break', () => {
  // Each long word of today's entries has a hyphen, where it breaks anyway.
  it(`should wrap a word that is longer than a line at ${NARROW[0]}px`, async () => {
    const word = 'word'.repeat(20);
    const { markup } = content.get('cards')!.entry.playground;
    const page = await open('cards', NARROW[0]);

    try {
      await page
        .locator('.code-block')
        .getByText('Heading', { exact: true })
        .evaluate((text, value) => {
          text.textContent = value;
        }, word);
      expect(
        findFaults(markup.replace('Heading', word), await readCode(page)),
      ).toEqual([]);
    } finally {
      await page.context().close();
    }
  });
});

describe('NC2: the code from 600px up', () => {
  for (const [name, { entry }] of content) {
    it(`should draw the code of /material-x/components/${name}/ as one plain text and copy the markup at ${WIDE.join(' and ')}px`, async () => {
      for (const width of WIDE) {
        // oxlint-disable-next-line no-await-in-loop -- one width at a time
        const page = await open(name, width);

        try {
          // oxlint-disable-next-line no-await-in-loop -- read before the change
          const drawn = await readCode(page);

          expect(drawn.selected, `${width}px`).toBe(entry.playground.markup);
          // oxlint-disable-next-line no-await-in-loop -- read after the change
          expect(drawn, `${width}px`).toEqual(await readCode(page, true));
        } finally {
          // oxlint-disable-next-line no-await-in-loop -- closed before the next
          await page.context().close();
        }
      }
    });
  }
});

/** Presses the choice `label` of the control of `attribute`. */
async function choose(
  page: Page,
  attribute: string,
  label: string,
): Promise<void> {
  await page
    .locator(`.control [data-attribute="${attribute}"] mx-switch-button`)
    .filter({ hasText: label })
    .click();
}

describe('NC3: a start tag that the script writes', () => {
  for (const [name, attribute, label, before, after] of [
    ['cards', 'variant', 'Filled', '<mx-card variant="outlined">', '<mx-card>'],
    ['divider', 'inset', 'Start', '<mx-divider>', '<mx-divider inset="start">'],
  ] as const) {
    it(`should draw the changed code of /material-x/components/${name}/ in its lines after ${label} gives it ${after}`, async () => {
      const { markup } = content.get(name)!.entry.playground;
      const changed = markup.replace(before, () => after);
      const page = await open(name, PHONE);

      try {
        await choose(page, attribute, label);
        expect(changed).not.toBe(markup);
        expect(findFaults(changed, await readCode(page))).toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('NC4: the copy button in a narrow window', () => {
  it("should copy the code with the markup's line breaks and spaces after a change", async () => {
    const page = await open('buttons', PHONE);

    try {
      await page.evaluate(() => {
        const copied: string[] = [];
        Object.defineProperty(window, '__copied', { value: copied });
        navigator.clipboard.writeText = (value: string) => {
          copied.push(value);
          return Promise.resolve();
        };
      });
      await choose(page, 'color', 'Tonal');
      await page.getByRole('button', { name: 'Copy the code' }).click();

      await expect(
        page.evaluate(
          () => (window as unknown as { __copied: string[] }).__copied,
        ),
      ).resolves.toEqual([
        '<mx-button size="medium" color="tonal">\n  <mx-icon slot="icon">send</mx-icon>\n  Send\n</mx-button>',
      ]);
    } finally {
      await page.context().close();
    }
  });
});

describe('NC5: the lines without scripts', () => {
  it('should draw the code in its lines with scripts disabled', async () => {
    const page = await open('navigation-rail', PHONE, false);

    try {
      expect(
        findFaults(
          content.get('navigation-rail')!.entry.playground.markup,
          await readCode(page),
        ),
      ).toEqual([]);
    } finally {
      await page.context().close();
    }
  });
});
