/**
 * node check-forms.mjs <worktree>: what checkPack reports for a pack whose one
 * module refers to a missing module in each form.
 */
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const { checkPack } = await import(
  pathToFileURL(join(process.argv[2], '.scripts/checks/release-check.ts')).href
);
const manifest = {
  name: '@ydinjs/p',
  version: '1.0.0',
  files: ['*.js', '*.d.ts', '*.css', '*.json', 'dir', '*.mjs', '*.d.mts'],
  repository: {
    url: 'git+https://github.com/ausginer/material-x.git',
    directory: 'packages/p',
  },
  publishConfig: { access: 'public' },
};
const cases = [
  // path, code, extra held files, is a missing module?
  ['index.js', 'import a from "./a.js";', [], true],
  ['index.js', 'import * as a from "./a.js";', [], true],
  ['index.js', 'import "./a.js";', [], true],
  ['index.js', 'export { a } from "./a.js";', [], true],
  ['index.js', 'export * from "./a.js";', [], true],
  ['index.js', 'export * as a from "./a.js";', [], true],
  ['index.js', 'export const f = () => import("./a.js");', [], true],
  ['index.js', 'export const f = () => import(`./a.js`);', [], true],
  ['index.js', 'import a from "./a.css" with { type: "css" };', [], true],
  [
    'index.js',
    'import a from "./a.css" with { type: "css" };',
    ['a.css'],
    false,
  ],
  ['index.js', 'import a from "./a.json" with { type: "json" };', [], true],
  ['index.js', 'import a from "./dir/../a.js";', ['a.js'], false],
  ['index.js', 'import a from "../a.js";', [], true],
  ['index.js', 'import a from "./a";', ['a.js'], true],
  ['index.js', 'import a from "./dir";', ['dir/index.js'], true],
  ['index.js', 'import a from ".";', [], true],
  ['index.js', 'import a from "./a.js?raw";', ['a.js'], null],
  ['index.js', 'import a from "a";', [], false],
  ['index.js', '// import a from "./a.js"\nexport const a = 1;', [], false],
  ['index.js', 'export const s = "import(\'./a.js\')";', [], false],
  ['dir/index.js', 'import "../a.js";', ['a.js'], false],
  ['dir/index.js', 'import "../a.js";', [], true],
  ['index.d.ts', 'import a from "./a.js"; export { a };', [], true],
  [
    'index.d.ts',
    'import type { A } from "./a.js"; export type B = A;',
    [],
    true,
  ],
  [
    'index.d.ts',
    'import type { A } from "./a.js"; export type B = A;',
    ['a.js'],
    true,
  ],
  [
    'index.d.ts',
    'import type { A } from "./a.js"; export type B = A;',
    ['a.d.ts'],
    false,
  ],
  ['index.d.ts', 'export type { A } from "./a.js";', [], true],
  ['index.d.ts', 'export * from "./a.js";', [], true],
  ['index.d.ts', 'export declare const a: import("./a.js").A;', [], true],
  ['index.d.ts', 'export declare const a: typeof import("./a.js");', [], true],
  [
    'index.d.ts',
    'export declare const a: import("./a.js").A<import("./b.js").B>;',
    ['a.d.ts'],
    true,
  ],
  ['index.d.ts', 'import a = require("./a.js"); export { a };', [], true],
  ['index.d.ts', 'export import a = require("./a.js");', [], true],
  [
    'index.d.ts',
    'declare module "./a.js" { interface A {} } export {};',
    [],
    null,
  ],
  ['index.d.ts', '/// <reference path="./a.d.ts" />\nexport {};', [], null],
  ['index.d.ts', 'export * from "./a.mjs";', ['a.d.mts'], false],
  ['index.d.ts', 'export * from "./a.jsx";', ['a.d.ts'], false],
  ['index.d.ts', 'export * from "./a";', ['a.d.ts'], false],
  ['index.d.ts', 'export * from "./a.d.ts";', ['a.d.ts'], false],
  ['index.mjs', 'export * from "./a.mjs";', [], null],
];
for (const [path, code, held, missing] of cases) {
  let out;
  try {
    const problems = await checkPack(
      {
        files: [
          'package.json',
          'README.md',
          'LICENSE',
          'CHANGELOG.md',
          path,
          ...held,
        ],
        manifest,
        modules: /\.(?:js|d\.ts)$/u.test(path) ? { [path]: code } : {},
        changelog: '# 1.0.0',
      },
      { directory: 'packages/p', version: '1.0.0', registry: async () => null },
    );
    out = problems.length
      ? problems.map((p) => p.check + ': ' + p.message).join(' | ')
      : 'accepted';
  } catch (e) {
    out = 'THROWS ' + e.message;
  }
  const refused = out !== 'accepted';
  console.log(
    (missing === null ? 'info' : missing === refused ? 'ok  ' : 'DIFF') +
      '  ' +
      JSON.stringify(code) +
      ' in ' +
      path +
      (held.length ? ' with ' + held : '') +
      ' -> ' +
      out,
  );
}
