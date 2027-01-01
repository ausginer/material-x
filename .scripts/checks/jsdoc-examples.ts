/**
 * Type-checks the examples in the JSDoc of the packages' sources
 * (`repo:RD-286`). An example is a fenced block whose language is `ts`, `tsx` or
 * `js`. A block in another language, such as `text`, isn't checked.
 *
 * Each example is a module of its own beside its source. A `ts` or `tsx` example
 * has the exports of its source in scope. A `js` example is a script of a page,
 * so the exports are in scope only for the types on its fence's line, and it is
 * checked without TypeScript's strict settings. A name that an example uses and
 * doesn't declare has its type on that line, after the language, as
 * `ts given button: HTMLElement, label: string`.
 *
 * `node .scripts/checks/jsdoc-examples.ts [<root>]` prints each error with its
 * source and its line there, and exits non-zero when there is one. It reads the
 * builds of the packages that a source imports. Without them the imports have no
 * type, and a wrong example can pass.
 */
import { glob, readFile } from 'node:fs/promises';
import { basename, extname, join, relative, resolve } from 'node:path';
import ts from 'typescript';

export type ExampleError = Readonly<{
  /** The source's path, relative to the root. */
  path: string;
  line: number;
  message: string;
}>;

type Example = Readonly<{
  /** The absolute path of the source that has the example. */
  source: string;
  /** The absolute path of the module that stands for the example. */
  module: string;
  /** The line of the opening fence in the source. */
  line: number;
  isScript: boolean;
  /** The names with their types on the fence's line, if any. */
  given: string | undefined;
  code: string;
}>;

const REPOSITORY = resolve(import.meta.dirname, '../..');

/** A fenced block of any language. One that isn't closed ends with its JSDoc. */
const BLOCK =
  /^[ \t]*```(?<language>\w*)(?:[ \t]+given[ \t]+(?<given>.+))?.*\n(?<code>[^]*?)(?:^[ \t]*```|(?![^]))/gmu;

const LANGUAGES = new Set(['ts', 'tsx', 'js']);

/** The settings that a `js` example is checked with, over the common ones. */
const SCRIPT_OPTIONS: ts.CompilerOptions = {
  strict: false,
  strictBindCallApply: false,
  noImplicitAny: false,
  useUnknownInCatchVariables: false,
  noImplicitOverride: false,
  noPropertyAccessFromIndexSignature: false,
  noUncheckedIndexedAccess: false,
};

/** The settings that the packages' sources are checked with, for an example. */
async function readOptions(): Promise<ts.CompilerOptions> {
  const path = join(REPOSITORY, 'tsconfig.base.json');
  const { config } = ts.parseConfigFileTextToJson(
    path,
    await readFile(path, 'utf8'),
  ) as { config: { compilerOptions: object } };

  return {
    ...ts.convertCompilerOptionsFromJson(
      config.compilerOptions,
      REPOSITORY,
      path,
    ).options,
    allowJs: true,
    checkJs: true,
    // An example has no declaration of its own, and the import that brings the
    // exports into its scope doesn't tell a type from a value.
    declaration: false,
    isolatedDeclarations: false,
    isolatedModules: false,
    verbatimModuleSyntax: false,
  };
}

function readJSDocs(node: ts.Node): readonly ts.JSDoc[] {
  return node
    .getChildren()
    .flatMap((child) => (ts.isJSDoc(child) ? [child] : readJSDocs(child)));
}

function readExamples(path: string, text: string): readonly Example[] {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);

  return readJSDocs(source).flatMap((doc) => {
    const start = source.getLineAndCharacterOfPosition(doc.pos).line + 1;
    const content = doc.getText().replaceAll(/^[ \t]*\*(?!\/) ?/gmu, '');

    return [...content.matchAll(BLOCK)].flatMap(({ index, groups }) => {
      const { language, given, code } = groups as {
        language: string;
        given?: string;
        code: string;
      };

      if (!LANGUAGES.has(language)) {
        return [];
      }

      const line = start + content.slice(0, index).split('\n').length - 1;

      return [
        {
          source: path,
          module: `${path.slice(0, -extname(path).length)}.example-${line}.${language}`,
          line,
          isScript: language === 'js',
          given,
          code,
        },
      ];
    });
  });
}

/** The name that a module's default export was declared with, if any. */
function readDefaultName(
  symbol: ts.Symbol,
  checker: ts.TypeChecker,
): string | undefined {
  const name = ts.getNameOfDeclaration(symbol.declarations?.[0])?.getText();

  // The declaration of `export { Spring as default }` is named `default`, and
  // the one that it points to has the name.
  return name === 'default'
    ? ts
        .getNameOfDeclaration(
          checker.getAliasedSymbol(symbol).declarations?.[0],
        )
        ?.getText()
    : name;
}

/**
 * What an example has in scope besides its own names. It is one line, which takes
 * the place of the fence's line, so each line of the module is a line of the
 * source.
 */
function writeScope(
  { source, module, isScript, given }: Example,
  program: ts.Program,
): string {
  if (isScript && !given) {
    return '';
  }

  const checker = program.getTypeChecker();
  const file = program.getSourceFile(module)!;
  // An example can declare or import a name that its source exports too.
  const ownNames = new Set(
    checker
      .getSymbolsInScope(
        file.endOfFileToken,
        // oxlint-disable-next-line no-bitwise -- TypeScript's flags are bits
        ts.SymbolFlags.Value | ts.SymbolFlags.Type | ts.SymbolFlags.Alias,
      )
      .filter(({ declarations }) =>
        declarations?.some((node) => node.getSourceFile() === file),
      )
      .map(({ name }) => name),
  );
  const symbol = checker.getSymbolAtLocation(program.getSourceFile(source)!);
  const exported = symbol ? checker.getExportsOfModule(symbol) : [];
  const bindings = exported.flatMap((item) => {
    if (item.name !== 'default') {
      return ownNames.has(item.name) ? [] : [item.name];
    }

    const local = readDefaultName(item, checker);

    // A module can export its default under its own name too.
    return local &&
      !ownNames.has(local) &&
      !exported.some(({ name }) => name === local)
      ? [`default as ${local}`]
      : [];
  });
  const imports = `import { ${bindings.join(', ')} } from './${basename(source)}'`;

  if (!isScript) {
    return `${imports}; ${given ? `declare const ${given};` : ''}`;
  }

  // JavaScript has the types in JSDoc, and the names with their types are the
  // same list as in a declaration. They stay one statement, because TypeScript
  // ignores the JSDoc of a statement that follows another one on its line.
  const [statement] = ts.createSourceFile(
    module,
    `declare const ${given};`,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  ).statements as unknown as readonly [ts.VariableStatement];
  const names = statement.declarationList.declarations.map(
    ({ name, type }) =>
      `/** @type {${type?.getText() ?? ''}} */ ${name.getText()} = /** @type {any} */ (null)`,
  );

  return `/** @${imports} */ const ${names.join(', ')};`;
}

/** The errors of every example in the sources of `packages/` under `root`. */
export async function checkJSDocExamples(
  root: string,
): Promise<readonly ExampleError[]> {
  const [options, paths] = await Promise.all([
    readOptions(),
    Array.fromAsync(
      glob('packages/*/src/**/*.{ts,tsx}', {
        cwd: root,
        exclude: ['**/*.d.ts'],
      }),
    ),
  ]);
  const examples = (
    await Promise.all(
      paths.toSorted().map(async (path) => {
        const source = resolve(root, path);

        return readExamples(source, await readFile(source, 'utf8'));
      }),
    )
  ).flat();
  const modules = new Map(examples.map(({ module, code }) => [module, code]));

  const diskHost = ts.createCompilerHost(options);
  // The programs below read the same sources and declarations.
  const files = new Map<string, ts.SourceFile | undefined>();

  const host: ts.CompilerHost = {
    ...diskHost,
    fileExists: (path) => modules.has(path) || diskHost.fileExists(path),
    getSourceFile: (path, languageVersion) => {
      const code = modules.get(path);

      if (code !== undefined) {
        return ts.createSourceFile(path, code, languageVersion, true);
      }

      if (!files.has(path)) {
        files.set(path, diskHost.getSourceFile(path, languageVersion));
      }

      return files.get(path);
    },
  };

  const createProgram = (
    checked: readonly Example[],
    extraOptions?: ts.CompilerOptions,
  ): ts.Program =>
    ts.createProgram(
      [
        join(REPOSITORY, 'types.d.ts'),
        ...checked.flatMap(({ source, module }) => [source, module]),
      ],
      { ...options, ...extraOptions },
      host,
    );

  const names = createProgram(examples);

  for (const example of examples) {
    modules.set(
      example.module,
      `${writeScope(example, names)}\n${example.code}`,
    );
  }

  const { scripts = [], typed = [] } = Object.groupBy(
    examples,
    ({ isScript }) => (isScript ? 'scripts' : 'typed'),
  );

  return [
    [typed, createProgram(typed)] as const,
    [scripts, createProgram(scripts, SCRIPT_OPTIONS)] as const,
  ]
    .flatMap(([checked, program]) =>
      checked.flatMap(({ source, module, line }) => {
        const file = program.getSourceFile(module)!;

        return [
          ...program.getSyntacticDiagnostics(file),
          ...program.getSemanticDiagnostics(file),
        ].map(({ start = 0, messageText }) => ({
          path: relative(root, source),
          line: line + file.getLineAndCharacterOfPosition(start).line,
          message: ts.flattenDiagnosticMessageText(messageText, '\n'),
        }));
      }),
    )
    .toSorted((a, b) => a.path.localeCompare(b.path) || a.line - b.line);
}

if (import.meta.main) {
  const errors = await checkJSDocExamples(
    resolve(process.argv[2] ?? REPOSITORY),
  );

  for (const { path, line, message } of errors) {
    console.error(`${path}:${line}: ${message}`);
  }

  if (errors.length > 0) {
    process.exitCode = 1;
  }
}
