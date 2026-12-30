/**
 * The mutations of the three checks of unit 2 (`repo:RD-286` properties 3 to 5),
 * each predicted to fail the rows that hold the property that it breaks.
 */
import type { MutationFile } from '@ydinjs/mutator';

const EXAMPLES = '.scripts/checks/jsdoc-examples.node.test.ts';
const DECLARATIONS = '.scripts/checks/declaration-comments.node.test.ts';
const RULES = 'packages/oxlint-plugin/tests/rules.node.test.ts';
const CONFIGURATION = 'packages/oxlint-plugin/tests/configuration.node.test.ts';

export default {
  runs: [{ dir: '.', tests: [EXAMPLES, DECLARATIONS, RULES, CONFIGURATION] }],
  engines: ['chromium'],
  mutations: [
    {
      name: 'typed loose: ts blocks are checked without the strict settings',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: '[typed, createProgram(typed)] as const',
          replacement: '[typed, createProgram(typed, SCRIPT_OPTIONS)] as const',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should check a ts block with the strict settings',
          },
        ],
      },
    },
    {
      name: 'scripts strict: js blocks are checked with the strict settings',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'createProgram(scripts, SCRIPT_OPTIONS)',
          replacement: 'createProgram(scripts)',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should accept a js block that uses the result of getElementById',
          },
        ],
      },
    },
    {
      name: 'syntax only: only the syntax of a block is checked',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: '          ...program.getSemanticDiagnostics(file),\n',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should report a misspelled member at its line',
          },
          { file: EXAMPLES, row: 'should report a misspelled name' },
          {
            file: EXAMPLES,
            row: 'should report a name with no declaration and no type',
          },
          {
            file: EXAMPLES,
            row: 'should report a misspelled member in a js block',
          },
          {
            file: EXAMPLES,
            row: 'should report an example in a source that a changed export of another breaks',
          },
        ],
      },
    },
    {
      name: "no given: a ts block doesn't get the names of the fence's line",
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: "${given ? `declare const ${given};` : ''}",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: "should accept names whose types are on the fence's line",
          },
        ],
      },
    },
    {
      name: 'own names: a block gets a name that it already has',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'local && !ownNames.has(local)',
          replacement: 'local',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should accept an example that imports a name which its module exports',
          },
        ],
      },
    },
    {
      name: 'script values: a js block gets the exports as values',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: "return `/** @${imports} */ ${names.join(' ')}`;",
          replacement: "return `${imports}; ${names.join(' ')}`;",
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: "should give a js block the default export for the fence's line alone",
          },
        ],
      },
    },
    {
      name: 'no default: the default export is left out',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'ts.getNameOfDeclaration(declarations[0])?.getText()',
          replacement: 'undefined',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: "should give a js block the default export for the fence's line alone",
          },
        ],
      },
    },
    {
      name: "untyped given: a js block's name without a type is any",
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: "type?.getText() ?? ''",
          replacement: "type?.getText() ?? 'any'",
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: "should report a js block's name without a type",
          },
        ],
      },
    },
    {
      name: 'line: an error is reported one line later',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'line: line + file',
          replacement: 'line: line + 1 + file',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should report a misspelled member at its line',
          },
          {
            file: EXAMPLES,
            row: "should report a wrong type on the fence's line at that line",
          },
        ],
      },
    },
    {
      name: 'unclosed: a block with no closing fence is left out',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: '|(?![^]))',
          replacement: '|$^)',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should report a block that has no closing fence',
          },
        ],
      },
    },
    {
      name: "no tsx: a tsx block isn't read",
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: "new Set(['ts', 'tsx', 'js'])",
          replacement: "new Set(['ts', 'js'])",
        },
      ],
      expect: { fails: [{ file: EXAMPLES, row: 'should check a tsx block' }] },
    },
    {
      name: 'every language: a block of any language is read as ts',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'if (!LANGUAGES.has(language)) {\n        return [];\n      }\n\n',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: 'should not read a block of the language "text"',
          },
        ],
      },
    },
    {
      name: "top level only: the JSDoc of a member isn't read",
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'ts.isJSDoc(child) ? [child] : readJSDocs(child)',
          replacement:
            'ts.isJSDoc(child) ? [child] : ts.isClassElement(child) ? [] : readJSDocs(child)',
        },
      ],
      expect: {
        fails: [
          {
            file: EXAMPLES,
            row: "should read the JSDoc of a class's member and of a function's body",
          },
        ],
      },
    },
    {
      name: 'examples exit code: the examples check exits with 0',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/jsdoc-examples.ts',
          text: 'process.exitCode = 1',
          replacement: 'process.exitCode = 0',
        },
      ],
      expect: {
        fails: [{ file: EXAMPLES, row: 'the command should print an error' }],
      },
    },
    {
      name: 'no address: an address of a scope is no pointer',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: '\\\\d+\\\\b`,\n    `\\\\b(?:${[...FAMILIES]',
          replacement: '\\\\d+NEVER`,\n    `\\\\b(?:${[...FAMILIES]',
        },
      ],
      expect: {
        fails: [
          {
            file: DECLARATIONS,
            row: 'should report an address of a retired scope',
          },
        ],
      },
    },
    {
      name: 'no family: a bare identifier is no pointer',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: "[...FAMILIES].join('|')",
          replacement: "'NEVER'",
        },
      ],
      expect: {
        fails: [
          { file: DECLARATIONS, row: 'should report a decision in a JSDoc' },
          {
            file: DECLARATIONS,
            row: 'should report a frozen finding in a JSDoc',
          },
        ],
      },
    },
    {
      name: 'no issue: an issue is no pointer',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: '#[1-9]\\\\d*\\\\b',
          replacement: '#NEVER',
        },
      ],
      expect: {
        fails: [
          { file: DECLARATIONS, row: 'should report an issue in a JSDoc' },
        ],
      },
    },
    {
      name: 'reads code: the code is read too',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: "groups?.['comment'] ?? ''",
          replacement: "groups?.['comment'] ?? code.slice(index)",
        },
      ],
      expect: {
        fails: [
          { file: DECLARATIONS, row: 'should accept "#111111" in the code' },
        ],
      },
    },
    {
      name: 'strings: a string is read as code',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: "|'(?:\\\\.|[^'\\\\])*'",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: DECLARATIONS,
            row: "should accept '/* RD-94 */' in the code",
          },
          {
            file: DECLARATIONS,
            row: 'should report a comment after a string that looks like the start of one',
          },
        ],
      },
    },
    {
      name: "other issues: another repository's issue is a pointer",
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: '(?<![\\\\w&/])',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: DECLARATIONS,
            row: 'should accept whatwg/html#1234 in a comment',
          },
        ],
      },
    },
    {
      name: 'reads sources: a source is read',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: "        'packages/*/src',\n",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: DECLARATIONS,
            row: 'should not read a source, a test or a dependency',
          },
        ],
      },
    },
    {
      name: 'declarations exit code: the declarations check exits with 0',
      group: 'mechanism',
      edits: [
        {
          file: '.scripts/checks/declaration-comments.ts',
          text: 'process.exitCode = 1',
          replacement: 'process.exitCode = 0',
        },
      ],
      expect: {
        fails: [
          { file: DECLARATIONS, row: 'the command should print an error' },
        ],
      },
    },
    {
      name: 'no example tag: an `@example` tag passes',
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: 'const EXAMPLE = /(?:^|\\s)@example\\b/u',
          replacement: 'const EXAMPLE = /$^/u',
        },
      ],
      expect: {
        fails: [
          { file: RULES, row: 'should report an `@example` tag at its line' },
          {
            file: CONFIGURATION,
            row: 'should be on in packages/core, and off in a declaration file',
          },
        ],
      },
    },
    {
      name: 'tag at the start only: an `@example` in the middle of a line passes',
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: 'const EXAMPLE = /(?:^|\\s)@example\\b/u',
          replacement: 'const EXAMPLE = /^@example\\b/u',
        },
      ],
      expect: {
        fails: [
          { file: RULES, row: 'should report an `@example` tag at its line' },
        ],
      },
    },
    {
      name: 'at at the start only: an `@` after a space passes',
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: 'const AT_SIGN = /(?:^|\\s)@/u',
          replacement: 'const AT_SIGN = /^@/u',
        },
      ],
      expect: {
        fails: [
          {
            file: RULES,
            row: "should report an `@` at a line's start and after a space",
          },
        ],
      },
    },
    {
      name: 'every at: an `@` anywhere in the code is reported',
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: 'const AT_SIGN = /(?:^|\\s)@/u',
          replacement: 'const AT_SIGN = /@/u',
        },
      ],
      expect: {
        fails: [
          {
            file: RULES,
            row: 'should accept a fenced example, and another tag outside it',
          },
        ],
      },
    },
    {
      name: 'outside the code: an `@` outside an example is reported',
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: 'isCode ? AT_SIGN : EXAMPLE',
          replacement: 'AT_SIGN',
        },
      ],
      expect: {
        fails: [
          {
            file: RULES,
            row: 'should accept a fenced example, and another tag outside it',
          },
        ],
      },
    },
    {
      name: "constructor passes: a constructor's JSDoc with tags alone passes",
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: "?.startsWith('@')",
          replacement: "?.startsWith('@never')",
        },
      ],
      expect: {
        fails: [
          {
            file: RULES,
            row: "should report a constructor's JSDoc that starts with a tag",
          },
        ],
      },
    },
    {
      name: "any constructor: every constructor's JSDoc is reported",
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: " && readLines(doc).find(Boolean)?.startsWith('@')",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: RULES,
            row: 'should accept a constructor with a sentence first or with no JSDoc',
          },
        ],
      },
    },
    {
      name: "every comment: a comment that isn't a JSDoc is read",
      group: 'mechanism',
      edits: [
        {
          file: 'packages/oxlint-plugin/src/rules/jsdoc-form.ts',
          text: "type === 'Block' && value.startsWith('*')",
          replacement: "type === 'Block'",
        },
      ],
      expect: {
        fails: [
          { file: RULES, row: "should accept a comment that isn't a JSDoc" },
        ],
      },
    },
    {
      name: 'rule off: the rule is off',
      group: 'mechanism',
      edits: [
        {
          file: '.oxlintrc.json',
          text: '"ydin/jsdoc-form": "error"',
          replacement: '"ydin/jsdoc-form": "off"',
        },
      ],
      expect: {
        fails: [
          {
            file: CONFIGURATION,
            row: 'should be on in packages/core, and off in a declaration file',
          },
          {
            file: CONFIGURATION,
            row: 'should be on in packages/tproc, and off in a declaration file',
          },
        ],
      },
    },
    {
      name: 'declarations too: the rule reads declarations',
      group: 'mechanism',
      edits: [
        {
          file: '.oxlintrc.json',
          text: '"excludeFiles": ["**/*.d.ts"],',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          {
            file: CONFIGURATION,
            row: 'should be on in packages/core, and off in a declaration file',
          },
        ],
      },
    },
  ],
} satisfies MutationFile;
