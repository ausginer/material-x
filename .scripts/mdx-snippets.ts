/**
 * Checks that the formatter keeps every exported template literal of an MDX
 * file as written (#678). In an MDX file, `oxfmt` reads the text after a blank
 * line inside ``export const name = `…`;`` as Markdown, unless it lies in an
 * HTML block: it joins the lines of that text and the statement after it, and
 * rewrites `/* … *\/` as emphasis. The result is valid MDX that the formatter
 * leaves alone on its next run, so formatting the file as it is can't show the
 * damage.
 *
 * So the check formats a probe of each such statement instead: the file with
 * one more `export` on its own line after the statement. In a healthy file the
 * formatter keeps the probe as it is. When it reads the statement's tail as
 * Markdown, it joins the added line onto it, or rewrites the literal, and the
 * check refuses the statement.
 *
 * `node .scripts/mdx-snippets.ts [<file>…]` checks the files given, or every
 * `.mdx` file of the repository outside `node_modules` and `.scripts/fixtures`.
 * It prints each refused statement with its file, and exits non-zero when there
 * is one. The root `lint` recipe runs it.
 */
import { glob, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, type FormatConfig } from 'oxfmt';

const PROBE_LINE = '\nexport const mdxSnippetProbe = 0;';

/**
 * The `export const <name> = `…`;` statements of an MDX source that start a
 * line or follow another statement on its line, each as its name and the
 * offset after its `;`. A substitution in the literal is read up to the first
 * backtick, so one that holds a nested template literal ends the scan early.
 */
function findSnippetExports(
  source: string,
): ReadonlyArray<Readonly<{ name: string; end: number }>> {
  const statements: Array<Readonly<{ name: string; end: number }>> = [];
  const pattern = /(?:^|;[ \t]*)export const (\w+) = `/gmu;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    let index = pattern.lastIndex;

    while (index < source.length && source[index] !== '`') {
      index += source[index] === '\\' ? 2 : 1;
    }

    if (source[index + 1] === ';') {
      statements.push({ name: match[1]!, end: index + 2 });
    }

    // The next statement may follow on the same line, after this `;`.
    pattern.lastIndex = index + 1;
  }

  return statements;
}

/**
 * The names of the statements of `source` whose probe the formatter changes.
 * `path` gives the formatter the file's language.
 */
export async function checkMdxSnippets(
  path: string,
  source: string,
  config: FormatConfig,
): Promise<readonly string[]> {
  const verdicts = await Promise.all(
    findSnippetExports(source).map(async ({ name, end }) => {
      const probe = source.slice(0, end) + PROBE_LINE + source.slice(end);
      const { code, errors } = await format(path, probe, config);

      return errors.length > 0 || code !== probe ? name : null;
    }),
  );

  return verdicts.filter((name) => name !== null);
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
      names: await checkMdxSnippets(path, await readFile(path, 'utf8'), config),
    })),
  );

  for (const { path, names } of refusals) {
    for (const name of names) {
      console.error(
        `${relative(root, path)}: the formatter rewrites export ${name} or joins the line after it, as it does after a blank line in an export's template literal`,
      );
      process.exitCode = 1;
    }
  }
}
