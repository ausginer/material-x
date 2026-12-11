# The implementer's mutations for `repo:RD-157`'s rows, as the plan lists them.
# Each mutation edits one source file, runs the test files of its row, and
# writes the file's text back. A mutation of the flattener's source rebuilds it before
# the run and after the restore, because the macros tests import its build.
#
# Run from the repository's root: python3 .plan/call-macros-1/probes/mutate.py
# [name…]
import subprocess
import sys

MACROS = 'packages/macros'
EXPAND = f'{MACROS}/src/expand.ts'
VITE = f'{MACROS}/src/vite.ts'
FLATTENER_SRC = 'packages/vite-traits-plugin/src'
FLATTENER = f'{FLATTENER_SRC}/plugin.ts'
PARTS = f'{FLATTENER_SRC}/parts/parts.ts'
ANNOTATION = f'{FLATTENER_SRC}/composition/annotation.ts'


def replace(old, new):
    def edit(text):
        assert text.count(old) == 1, f'not found once: {old[:60]!r}'
        return text.replace(old, new)

    return edit


def move_calls_first(text):
    start = text.index('  for (const use of callUses) {')
    end = text.index('  const assembly: Assembly')
    block = text[start:end]
    text = text[:start] + text[end:]
    at = text.index('  for (const use of decoratorUses) {')
    return text[:at] + block + text[at:]


# name: (file, edit, row, test files)
MUTATIONS = {
    'decorator-call-is-use': (
        EXPAND,
        replace(
            "      !node.optional &&\n      steps.at(-1)?.node.type !== 'Decorator'",
            '      !node.optional',
        ),
        1,
        ['tests/call.node.test.ts'],
    ),
    'shadowed-callee-is-use': (
        EXPAND,
        replace(
            '      if (isShadowed(ancestors, found.local)) {\n        continue;\n      }\n',
            '',
        ),
        1,
        ['tests/call.node.test.ts'],
    ),
    'unexported-name-is-missing': (
        EXPAND,
        replace(
            '      if (\n        !module ||\n        !(await placed(module.exports(found.imported), call.start))\n      ) {\n        continue;\n      }',
            "      if (!module) {\n        continue;\n      }\n\n      if (!(await placed(module.exports(found.imported), call.start))) {\n        throw new MacroError('macro-missing', 'mutated', call.start);\n      }",
        ),
        2,
        ['tests/plugin.node.test.ts', 'tests/call.node.test.ts'],
    ),
    'run-before-allow': (
        VITE,
        replace(
            '      const run = async () => {\n        const real = await realpath(target);\n',
            '      const run = async () => {\n        const ran = await import(\n          `${pathToFileURL(await realpath(sibling)).href}?t=${modified}`\n        );\n        const real = await realpath(target);\n\n        void ran;\n',
        ),
        2,
        ['tests/plugin.node.test.ts'],
    ),
    'lookup-per-call': (
        EXPAND,
        replace(
            '    let pending = modules.get(specifier);\n',
            '    let pending: Promise<MacroModule | undefined> | undefined;\n\n    void modules;\n',
        ),
        3,
        ['tests/plugin.node.test.ts'],
    ),
    'builtin-is-unresolved': (
        VITE,
        replace(
            '      } else if (isBuiltin(specifier)) {',
            '      } else if (isBuiltin(specifier) && false) {',
        ),
        3,
        ['tests/plugin.node.test.ts'],
    ),
    'replacement-as-is': (
        EXPAND,
        replace('  return `(${text})`;\n}', '  return text;\n}'),
        4,
        ['tests/call.node.test.ts'],
    ),
    'replacement-in-parentheses': (
        EXPAND,
        replace(
            '  const trimmed = text.trim();\n',
            '  const trimmed = text.trim();\n\n  if (trimmed) {\n    return `(${text})`;\n  }\n',
        ),
        4,
        ['tests/call.node.test.ts'],
    ),
    'nested-expands': (
        EXPAND,
        replace('  for (const inner of spans) {', '  for (const inner of []) {'),
        6,
        ['tests/call.node.test.ts'],
    ),
    'calls-before-decorators': (EXPAND, move_calls_first, 7, ['tests/call.node.test.ts']),
    'argument-import-removed': (
        EXPAND,
        replace(
            '      removed.add(record.use.call.callee);',
            # The names that the arguments read go with the call, as the
            # macro's own name does.
            '      removed.add(record.use.call);\n      walk(record.use.call.arguments, (node) => {\n        if (node.type === \'Identifier\') {\n          expanded.add(node.name);\n        }\n\n        return undefined;\n      });',
        ),
        8,
        ['tests/call.node.test.ts'],
    ),
    'loader-without-expansion': (
        FLATTENER,
        replace(
            '      const expansion = await macros?.expand(context, code, id);',
            '      const expansion = await (undefined as typeof macros)?.expand(\n        context,\n        code,\n        id,\n      );',
        ),
        10,
        ['tests/builds.node.test.ts'],
    ),
    'expansion-in-own-context': (
        VITE,
        replace(
            '      const result = await expandWith(context, code, id, (diagnostic, file) => {',
            '      const own = {\n        resolve: context.resolve.bind(context),\n        error: context.error.bind(context),\n        addWatchFile: () => undefined,\n      } as ExpansionContext;\n      const result = await expandWith(own, code, id, (diagnostic, file) => {',
        ),
        10,
        ['tests/builds.node.test.ts'],
    ),
    'place-not-through-expansion': (
        FLATTENER,
        replace(
            '        [line, column] = originalPlace(expansion.map.mappings, line, column);\n',
            '',
        ),
        10,
        ['tests/builds.node.test.ts'],
    ),
    # The replacement's places (`RD-157` property 4's items, B7), each alone.
    'places-no-semicolon': (
        EXPAND,
        replace("before.end - 1] !== ';' ? `;${result}` : result;",
                "before.end - 1] !== ';' ? result : result;"),
        4,
        ['tests/call.node.test.ts'],
    ),
    'places-semicolon-always': (
        EXPAND,
        replace("before && source[before.end - 1] !== ';' ?",
                'before ?'),
        4,
        ['tests/call.node.test.ts'],
    ),
    'places-no-join-parentheses': (
        EXPAND,
        replace('if (joins || directive) {', 'if (directive) {'),
        4,
        ['tests/call.node.test.ts'],
    ),
    'places-no-directive-parentheses': (
        EXPAND,
        replace('if (joins || directive) {', 'if (joins) {'),
        4,
        ['tests/call.node.test.ts'],
    ),
    'places-every-statement-start-string': (
        EXPAND,
        replace(
            "parent?.type === 'ExpressionStatement' &&",
            "ancestors.some(({ node }) => node.type === 'ExpressionStatement' && node.start === call.start) &&",
        ),
        4,
        ['tests/call.node.test.ts'],
    ),
    # `addImport` giving an existing import's name where a scope at the use
    # binds it (the feature proof's `reviewer-2`).
    'add-import-ignores-scope': (
        EXPAND,
        replace(
            '        if (!isShadowed(steps, local)) {',
            '        if (steps) {',
        ),
        'reviewer-2',
        ['tests/call.node.test.ts', 'tests/expand.node.test.ts'],
    ),
    # A module read only for what it declares, expanded (`RD-157` B6): each
    # fails the rows of its own fixture.
    'descriptor-read-expanded': (
        PARTS,
        replace(
            '    entry = loader.loadDeclared(id).then(',
            '    entry = loader.load(id).then(',
        ),
        10,
        ['tests/builds.node.test.ts'],
    ),
    'alias-read-expanded': (
        ANNOTATION,
        replace(
            '  if (await declaresClass(x.r, scope.moduleId, name)) {\n'
            '    ctx = await loadCtx(x.r, scope.moduleId);',
            '  ctx = await loadCtx(x.r, scope.moduleId);\n'
            '  if (ctx.classes.has(name)) {',
        ),
        10,
        ['tests/builds.node.test.ts'],
    ),
    'api-map-native': (
        EXPAND,
        replace(
            '      return {\n        version: map.version,',
            '      return map;\n\n      return {\n        version: map.version,',
        ),
        11,
        ['tests/plugin.node.test.ts'],
    ),
}


def sh(command, cwd='.'):
    return subprocess.run(
        command, cwd=cwd, shell=True, capture_output=True, text=True
    )


def build_flattener():
    result = sh('aube exec just build', 'packages/vite-traits-plugin')
    assert result.returncode == 0, result.stdout + result.stderr


for name in sys.argv[1:] or MUTATIONS:
    file, edit, row, tests = MUTATIONS[name]
    with open(file) as handle:
        original = handle.read()
    with open(file, 'w') as handle:
        handle.write(edit(original))
    try:
        if file.startswith(FLATTENER_SRC):
            build_flattener()
        result = sh(f"aube exec just test {' '.join(tests)}", MACROS)
        lines = [
            line.rstrip()
            for line in (result.stdout + result.stderr).splitlines()
            if line.lstrip().startswith('×') or 'Tests ' in line or 'Error:' in line[:20]
        ]
        print(f'## {name} (row {row}): {" ".join(tests)}')
        print('\n'.join(lines) or '(no output)')
    finally:
        with open(file, 'w') as handle:
            handle.write(original)
        if file.startswith(FLATTENER_SRC):
            build_flattener()
