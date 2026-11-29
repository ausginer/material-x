/**
 * Mutations of `.scripts/entry.ts`'s `--frozen` check and its printing of a
 * frozen entry, for the review of #353 at f89a0e9a6. The rows are
 * `.scripts/entry.node.test.ts`. A node test reads no engine, so the file
 * runs in one.
 */
import type { MutationFile } from '@ydinjs/mutator';

const FILE = '.scripts/entry.ts';
const TESTS = '.scripts/entry.node.test.ts';

export default {
  runs: [{ dir: '.', tests: [TESTS] }],
  engines: ['chromium'],
  mutations: [
    {
      name: 'k1 the check reads the real registers numbers as constants',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "        const last = new Map(\n          [...(frozenParagraph(lines) ?? '').matchAll(LAST_NUMBER)].map(\n            ([, prefix, number]) => [prefix!, Number(number)],\n          ),\n        );",
          replacement:
            "        const last = new Map([\n          ['RF', 160],\n          ['RQ', 3],\n          ['DRF', 58],\n        ]);",
        },
      ],
      expect: {
        fails: [
          { file: TESTS, row: 'should name an entry above the frozen number' },
          {
            file: TESTS,
            row: 'should refuse a register that claims a frozen series with no frozen paragraph',
          },
        ],
      },
    },
    {
      name: 'k2 an entry at the frozen number fails',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: "Number(local.slice(local.lastIndexOf('-') + 1)) > limit",
          replacement:
            "Number(local.slice(local.lastIndexOf('-') + 1)) >= limit",
        },
      ],
      expect: {
        fails: [
          {
            file: TESTS,
            row: 'should pass a register whose entries reach the frozen numbers',
          },
        ],
      },
    },
    {
      name: 'k3 an entry is checked against the highest number of any series',
      group: 'doubted',
      edits: [
        {
          file: FILE,
          text: 'const limit = last.get(family(local));',
          replacement:
            'const limit = last.has(family(local))\n            ? Math.max(...last.values())\n            : undefined;',
        },
      ],
      expect: {
        survives:
          "no row has an entry above its own series' last number and at or below another series' last number",
      },
    },
    {
      name: 'k4 a paragraph that names another series passes the entry',
      group: 'doubted',
      edits: [
        {
          file: FILE,
          text: '          if (limit === undefined) {\n            unnamed.push(report);',
          replacement:
            '          if (limit === undefined && frozenParagraph(lines) === undefined) {\n            unnamed.push(report);',
        },
      ],
      expect: {
        survives:
          'the only row for an unnamed series has no paragraph at all; none has a paragraph that names other series',
      },
    },
    {
      name: 'k5 a frozen entry is printed without the paragraph',
      group: 'mechanism',
      edits: [
        {
          file: FILE,
          text: 'text: paragraph === undefined ? text : `${text}\\n\\n${paragraph}`,',
          replacement: 'text,',
        },
      ],
      expect: {
        fails: [
          {
            file: TESTS,
            row: 'should print a frozen entry with its register’s frozen paragraph after it',
          },
          {
            file: TESTS,
            row: 'should print a frozen entry of the repository record with the paragraph it reads there',
          },
        ],
      },
    },
    {
      name: 'k6 the paragraph is its first line only',
      group: 'other',
      edits: [
        {
          file: FILE,
          text: "  return lines.slice(start, length < 0 ? undefined : start + length).join('\\n');",
          replacement: '  return lines[start];',
        },
      ],
      expect: {
        fails: [
          {
            file: TESTS,
            row: 'should print a frozen entry with its register’s frozen paragraph after it',
          },
        ],
      },
    },
  ],
} satisfies MutationFile;
