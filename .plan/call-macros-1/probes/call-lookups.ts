// The architect's probe for `repo:RD-157`: how many lookups a call macro adds
// to a build of this repository's sources, against iteration 1's decorators.
//
// For each `.ts` and `.tsx` module under `packages/*/src`, it parses the
// module and counts the imported bindings that it calls: `f(…)` with
// `import { f }`, and `ns.f(…)` with `import * as ns`. For each distinct
// specifier of a module that has such a call, as for each one that a decorator
// names, it resolves the specifier with rolldown's resolver and `stat`s the
// `.macro` sibling of the file, as `@ydinjs/macros/vite` does for a decorator.
// It times the parse, the resolutions and the `stat`s over 10 rounds, and
// reports the mean of each.
//
// Run from `packages/macros`:
// aube exec node ../../.plan/call-macros-1/probes/call-lookups.ts
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { parseSync } from 'oxc-parser';
import { ResolverFactory } from 'rolldown/experimental';

const ROOT = resolve(import.meta.dirname, '../../..');
const ROUNDS = 10;

type Imported = Readonly<{ specifier: string; namespace: boolean }>;

async function sources(): Promise<string[]> {
  const files: string[] = [];
  const packages = await readdir(join(ROOT, 'packages'));

  for (const name of packages) {
    const src = join(ROOT, 'packages', name, 'src');
    let entries: string[];

    try {
      // oxlint-disable-next-line no-await-in-loop -- one package at a time
      entries = await readdir(src, { recursive: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (
        /\.tsx?$/u.test(entry) &&
        !/\.d\.ts$/u.test(entry) &&
        !/\.macro\.tsx?$/u.test(entry)
      ) {
        files.push(join(src, entry));
      }
    }
  }

  return files.sort();
}

function walk(root: unknown, visit: (node: Record<string, unknown>) => void) {
  const stack: unknown[] = [root];

  while (stack.length > 0) {
    const current = stack.pop();

    if (Array.isArray(current)) {
      stack.push(...current);
    } else if (current && typeof current === 'object') {
      const node = current as Record<string, unknown>;

      if (typeof node['type'] === 'string') {
        visit(node);
      }

      for (const key of Object.keys(node)) {
        if (key !== 'type' && key !== 'start' && key !== 'end') {
          stack.push(node[key]);
        }
      }
    }
  }
}

/** The specifiers whose bindings a module calls, and those a decorator names. */
function uses(file: string, code: string) {
  const { program } = parseSync(file, code, { sourceType: 'module' });
  const imports = new Map<string, Imported>();

  for (const statement of program.body) {
    if (
      statement.type !== 'ImportDeclaration' ||
      statement.importKind === 'type'
    ) {
      continue;
    }

    for (const specifier of statement.specifiers) {
      if (
        specifier.type === 'ImportSpecifier' &&
        specifier.importKind === 'type'
      ) {
        continue;
      }

      imports.set(specifier.local.name, {
        specifier: statement.source.value,
        namespace: specifier.type === 'ImportNamespaceSpecifier',
      });
    }
  }

  const named = (expression: Record<string, unknown>): string | undefined => {
    if (expression['type'] === 'Identifier') {
      const found = imports.get(expression['name'] as string);

      return found && !found.namespace ? found.specifier : undefined;
    }

    const object = expression['object'] as Record<string, unknown> | undefined;

    if (
      expression['type'] === 'MemberExpression' &&
      !expression['computed'] &&
      object?.['type'] === 'Identifier'
    ) {
      const found = imports.get(object['name'] as string);

      return found?.namespace ? found.specifier : undefined;
    }

    return undefined;
  };

  const calls = new Set<string>();
  const decorators = new Set<string>();
  let callCount = 0;

  walk(program, (node) => {
    if (node['type'] === 'CallExpression') {
      const specifier = named(node['callee'] as Record<string, unknown>);

      if (specifier) {
        calls.add(specifier);
        callCount += 1;
      }
    } else if (node['type'] === 'Decorator') {
      let expression = node['expression'] as Record<string, unknown>;

      if (expression['type'] === 'CallExpression') {
        expression = expression['callee'] as Record<string, unknown>;
      }

      const specifier = named(expression);

      if (specifier) {
        decorators.add(specifier);
      }
    }
  });

  return { calls, decorators, callCount, imports: imports.size };
}

function siblingOf(file: string): string {
  const extension = extname(file);

  return `${file.slice(0, -extension.length)}.macro${extension}`;
}

const files = await sources();
const texts = await Promise.all(files.map((file) => readFile(file, 'utf8')));
const resolver = new ResolverFactory({
  conditionNames: ['import', 'node', 'default'],
  extensions: ['.ts', '.tsx', '.js', '.mjs', '.json'],
  extensionAlias: { '.js': ['.ts', '.js'] },
});

let parseTime = 0;
let resolveTime = 0;
const unresolvedSpecifiers = new Set<string>();
let statTime = 0;
let result:
  | Readonly<{
      modulesWithCalls: number;
      modulesWithDecorators: number;
      calls: number;
      callPairs: number;
      decoratorPairs: number;
      unresolved: number;
      siblings: string[];
    }>
  | undefined;

for (let round = 0; round < ROUNDS; round += 1) {
  let modulesWithCalls = 0;
  let modulesWithDecorators = 0;
  let calls = 0;
  let callPairs = 0;
  let decoratorPairs = 0;
  let unresolved = 0;
  const siblings = new Set<string>();

  for (const [index, file] of files.entries()) {
    let start = performance.now();
    const found = uses(file, texts[index]!);
    parseTime += performance.now() - start;

    if (found.calls.size > 0) {
      modulesWithCalls += 1;
    }

    if (found.decorators.size > 0) {
      modulesWithDecorators += 1;
    }

    calls += found.callCount;
    callPairs += found.calls.size;
    decoratorPairs += found.decorators.size;

    for (const specifier of found.calls) {
      start = performance.now();
      const target = resolver.sync(dirname(file), specifier).path;
      resolveTime += performance.now() - start;

      if (!target) {
        unresolved += 1;
        unresolvedSpecifiers.add(specifier);
        continue;
      }

      const sibling = siblingOf(target);
      start = performance.now();

      try {
        // oxlint-disable-next-line no-await-in-loop -- timed one at a time
        await stat(sibling);
        siblings.add(sibling.slice(ROOT.length + 1));
      } catch {
        // No sibling: the binding isn't a macro.
      }

      statTime += performance.now() - start;
    }
  }

  result = {
    modulesWithCalls,
    modulesWithDecorators,
    calls,
    callPairs,
    decoratorPairs,
    unresolved,
    siblings: [...siblings].sort(),
  };
}

const mean = (total: number) => (total / ROUNDS).toFixed(2);

console.log(`modules: ${files.length}`);
console.log(
  `modules that call an imported binding: ${result!.modulesWithCalls}`,
);
console.log(
  `modules whose decorator names an import: ${result!.modulesWithDecorators}`,
);
console.log(`calls of an imported binding: ${result!.calls}`);
console.log(
  `lookups for calls (distinct specifiers per module): ${result!.callPairs}`,
);
console.log(
  `lookups for decorators (distinct specifiers per module): ${result!.decoratorPairs}`,
);
console.log(`call specifiers that don't resolve: ${result!.unresolved}`);
console.log(`  of them: ${[...unresolvedSpecifiers].sort().join(', ')}`);
console.log(
  `siblings found for calls: ${result!.siblings.join(', ') || 'none'}`,
);
console.log(`mean of ${ROUNDS} rounds, all modules:`);
console.log(`  parse and collect: ${mean(parseTime)} ms`);
console.log(`  resolve the call lookups: ${mean(resolveTime)} ms`);
console.log(`  stat their siblings: ${mean(statTime)} ms`);
