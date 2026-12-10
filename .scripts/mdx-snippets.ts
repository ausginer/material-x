/**
 * Checks that the formatter keeps every template literal of an MDX file's ESM
 * blocks as written (#678). In an MDX file, `oxfmt` reads the text after a
 * blank line inside a template literal as Markdown, unless it lies in an HTML
 * block: it joins the lines of that text and the statement after it, and
 * rewrites `/* … *\/` as emphasis. The result is valid MDX that the formatter
 * leaves alone on its next run, so formatting the file as it is can't show the
 * damage.
 *
 * So the check parses each ESM block as MDX does, with acorn and its JSX
 * extension, and formats a probe of each top-level statement that holds a
 * template literal, whatever the statement's form: the file with one more
 * `export` on its own line after the statement, and a `;` before it when the
 * statement has none. In a healthy file the formatter keeps the probe as it
 * is. When it reads the statement's tail as Markdown, it joins the added line
 * onto it, or rewrites the literal, and the check refuses the statement. It
 * refuses an ESM block that doesn't parse too, as Storybook's MDX compiler
 * does. The probe is the whole file, so in a file that isn't formatted the
 * check refuses every such statement.
 *
 * `node .scripts/mdx-snippets.ts [<file>…]` checks the files given, or every
 * `.mdx` file of the repository outside `node_modules` and `.scripts/fixtures`.
 * It prints each refused statement with its file and line, and exits non-zero
 * when there is one. The root `lint` recipe runs it.
 */
import { glob, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Parser, type Node } from 'acorn';
import jsx from 'acorn-jsx/index.js';
import { format, type FormatConfig } from 'oxfmt';

const PROBE_LINE = '\nexport const mdxSnippetProbe = 0;';

/**
 * The parser of MDX's ESM: acorn with JSX, as `micromark-extension-mdxjs`
 * extends it for Storybook's MDX compiler.
 */
const EsmParser = Parser.extend(jsx());

/**
 * A statement that the check refuses: its declared names, or `null` for a
 * statement that declares none or a block that doesn't parse, and the line it
 * starts on.
 */
export type SnippetRefusal = Readonly<{ name: string | null; line: number }>;

type Statement = Readonly<{
  name: string | null;
  start: number;
  end: number;
}>;

/** Whether an ESTree node holds a template literal, tagged or not. */
function holdsTemplateLiteral(node: unknown): boolean {
  if (typeof node !== 'object' || node === null) {
    return false;
  }

  if ((node as Node).type === 'TemplateLiteral') {
    return true;
  }

  return Object.values(node).some(holdsTemplateLiteral);
}

/** The names that a top-level statement declares, joined, or `null`. */
function declaredNames(statement: Node): string | null {
  const { declaration } = statement as Node &
    Readonly<{ declaration?: Node | null }>;

  if (statement.type === 'ExportDefaultDeclaration') {
    return 'default';
  }

  if (declaration?.type === 'VariableDeclaration') {
    return (
      declaration as Node & Readonly<{ declarations: readonly Node[] }>
    ).declarations
      .map(({ id }: Node & Readonly<{ id?: Node }>) =>
        id?.type === 'Identifier' ? (id as Node & { name: string }).name : '…',
      )
      .join(', ');
  }

  return null;
}

/**
 * Reads the MDX ESM block that starts at `start`, as MDX does: up to the next
 * blank line, and past it while the block's text ends before its JavaScript
 * does. Returns the block's end and its statements that hold a template
 * literal, or, when the block doesn't parse, one statement with no end.
 */
function readEsmBlock(
  source: string,
  start: number,
): Readonly<{ end: number; statements: readonly Statement[] }> {
  const blankLine = /\n[ \t]*(?=\n|$)/gu;
  blankLine.lastIndex = start;

  for (;;) {
    const end = blankLine.exec(source)?.index ?? source.length;
    const text = source.slice(start, end);

    try {
      const { body } = EsmParser.parse(text, {
        ecmaVersion: 'latest',
        sourceType: 'module',
      });

      return {
        end,
        statements: body.filter(holdsTemplateLiteral).map((statement) => ({
          name: declaredNames(statement),
          start: start + statement.start,
          end: start + statement.end,
        })),
      };
    } catch (error) {
      // acorn's `raisedAt` is where it stopped reading: at the text's end, the
      // block's JavaScript continues past the blank line.
      if (
        end === source.length ||
        (error as Readonly<{ raisedAt: number }>).raisedAt < text.length
      ) {
        return { end, statements: [{ name: null, start, end: -1 }] };
      }
    }
  }
}

/**
 * The top-level statements of an MDX source's ESM blocks that hold a template
 * literal, in whatever form, and the blocks that don't parse. An ESM block
 * starts at a line that opens with `import` or `export` outside a fenced code
 * block.
 */
function findSnippetStatements(source: string): readonly Statement[] {
  const statements: Statement[] = [];
  const line = /^(?:(?:import|export)\s| {0,3}(`{3,}|~{3,}))/gmu;
  let fence: string | null = null;
  let match: RegExpExecArray | null;

  while ((match = line.exec(source)) !== null) {
    const [, marker] = match;

    if (marker) {
      if (fence === null) {
        fence = marker;
      } else if (
        marker.startsWith(fence[0]!) &&
        marker.length >= fence.length
      ) {
        fence = null;
      }
    } else if (fence === null) {
      const block = readEsmBlock(source, match.index);

      statements.push(...block.statements);
      line.lastIndex = block.end;
    }
  }

  return statements;
}

/**
 * The statements of `source` whose probe the formatter changes, and the ESM
 * blocks that don't parse. `path` gives the formatter the file's language.
 */
export async function checkMdxSnippets(
  path: string,
  source: string,
  config: FormatConfig,
): Promise<readonly SnippetRefusal[]> {
  const verdicts = await Promise.all(
    findSnippetStatements(source).map(async ({ name, start, end }) => {
      const refusal = {
        name,
        line: source.slice(0, start).split('\n').length,
      };

      if (end < 0) {
        return refusal;
      }

      // A statement without its `;` gets one, so that the formatter has
      // nothing to add to a statement that it reads whole.
      const probe =
        source.slice(0, end) +
        (source[end - 1] === ';' ? '' : ';') +
        PROBE_LINE +
        source.slice(end);
      const { code, errors } = await format(path, probe, config);

      return errors.length > 0 || code !== probe ? refusal : null;
    }),
  );

  return verdicts.filter((refusal) => refusal !== null);
}

/** The repository's formatter options, without the CLI's file selection. */
export async function readFormatConfig(root: string): Promise<FormatConfig> {
  const {
    $schema: _schema,
    ignorePatterns: _ignorePatterns,
    ...config
  } = JSON.parse(
    await readFile(join(root, '.oxfmtrc.json'), 'utf8'),
  ) as FormatConfig & Readonly<{ $schema?: string; ignorePatterns?: string[] }>;

  return config;
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const paths =
    process.argv.length > 2
      ? process.argv.slice(2)
      : await Array.fromAsync(
          glob('**/*.mdx', {
            cwd: root,
            exclude: ['**/node_modules/**', '.scripts/fixtures/**'],
          }),
          (path) => join(root, path),
        );
  const config = await readFormatConfig(root);
  const refusals = await Promise.all(
    paths.map(async (path) => ({
      path,
      statements: await checkMdxSnippets(
        path,
        await readFile(path, 'utf8'),
        config,
      ),
    })),
  );

  for (const { path, statements } of refusals) {
    for (const { name, line } of statements) {
      console.error(
        name === null
          ? `${relative(root, path)}:${line}: the ESM block doesn't parse, or the formatter changes a template literal of the statement or joins the line after it`
          : `${relative(root, path)}:${line}: the formatter rewrites a template literal of export ${name} or joins the line after it, as it does after a blank line in an export's template literal`,
      );
      process.exitCode = 1;
    }
  }
}
