# The recheck's mutations of #579's fixes at 91009f48c: each removes one fix's
# mechanism from src/expand.ts, runs the package's tests, and restores the file.
# Run from a clean `src`: `python3 .plan/reviews/macros-1/probes/recheck-mutate.py`.
import os, re, subprocess
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[4] / 'packages/macros')
E = 'src/expand.ts'
M = [
    ("reviewer-2: each specifier removed alone, not each declaration's together",
     "    removeImports(magic, source, declaration, nodes);\n",
     "    for (const node of nodes) {\n      removeImports(magic, source, declaration, new Set([node]));\n    }\n"),
    ("reviewer-3: a literal key refused by the wrap",
     "    (key.type === 'Literal' &&",
     "    (false &&"),
    ("reviewer-4: no scope check",
     "if (!found || isShadowed(located, found.local, target !== cls)) {",
     "if (!found) {"),
    ("reviewer-4: a block's declarations not read",
     "    if (node.type === 'BlockStatement' || node.type === 'StaticBlock') {\n      declaredIn(node.body, names);",
     "    if (node.type === 'BlockStatement' || node.type === 'StaticBlock') {"),
    ("reviewer-4: a function's vars not read",
     "      varsOf(node.body, names);\n",
     ""),
    ("reviewer-4: a catch parameter not read",
     "    } else if (node.type === 'CatchClause') {\n      patternNames(node.param, names);",
     "    } else if (node.type === 'CatchClause') {"),
    ("reviewer-4: the class's own name not read for a member",
     "if (onMember && cls.id) {",
     "if (false && cls.id) {"),
    ("reviewer-4: an enclosing class's name not read",
     "      (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') &&\n      node.id\n    ) {\n      names.add(node.id.name);",
     "      (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') &&\n      node.id\n    ) {"),
]
original = Path(E).read_text()
for i, (name, old, new) in enumerate(M, 1):
    try:
        assert original.count(old) == 1, name
        Path(E).write_text(original.replace(old, new))
        r = subprocess.run(['timeout', '600', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts'],
                           capture_output=True, text=True)
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        failed = sorted(set(re.findall(r'FAIL\s+\|node\|\s+(\S+ > .*?)(?:\s+\d+ms)?$', out, re.M)))
        summary = re.findall(r'Tests\s+.*', out)
        print(f"R{i}. {name} -> {summary[-1] if summary else 'no summary'}")
        for t in failed:
            print('   ', t)
    finally:
        Path(E).write_text(original)
