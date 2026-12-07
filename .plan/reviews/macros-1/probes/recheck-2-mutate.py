# The second recheck's mutations of #579's fixes at d6d7305dc: each removes one
# mechanism of the scope check or of the value read from src/expand.ts, runs
# the package's tests, and restores the file.
# Run from a clean `src`: `python3 .plan/reviews/macros-1/probes/recheck-2-mutate.py`.
import os, re, subprocess
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[4] / 'packages/macros')
E = 'src/expand.ts'
M = [
    ("recheck-1: a static block not a var scope of its own in varsOf",
     "      node.type === 'ArrowFunctionExpression' ||\n      node.type === 'StaticBlock'\n    ) {\n      return false;",
     "      node.type === 'ArrowFunctionExpression'\n    ) {\n      return false;"),
    ("recheck-1: a namespace's body not read by isShadowed",
     "if (node.type === 'BlockStatement' || node.type === 'TSModuleBlock') {",
     "if (node.type === 'BlockStatement') {"),
    ("recheck-1: a static block's vars not read",
     "      declaredIn(node.body, names);\n      varsOf(node.body, names);\n",
     "      declaredIn(node.body, names);\n"),
    ("recheck-1: a static block's lexical declarations not read",
     "    } else if (node.type === 'StaticBlock') {\n      declaredIn(node.body, names);\n",
     "    } else if (node.type === 'StaticBlock') {\n"),
    ("recheck-1: a namespace's body skipped by the value read",
     "  'TSModuleDeclaration',\n  'TSModuleBlock',\n",
     "  'TSModuleDeclaration',\n"),
    ("recheck-2: a switch case not read",
     "        declaredIn(switchCase.consequent, names);\n",
     ""),
    ("recheck-2: a function expression's name not read",
     "        names.add(node.id.name);\n      }\n      varsOf(node.body, names);",
     "      }\n      varsOf(node.body, names);"),
    ("recheck-2: a for's init not read",
     "      declaredIn([node.init], names);\n",
     ""),
    ("recheck-2: a for-in or for-of's left side not read",
     "      declaredIn([node.left], names);\n",
     ""),
    ("recheck-2: an enclosing class's name not read",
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
        summary = re.findall(r'^\s*Tests\s+\d.*', out, re.M)
        print(f"M{i}. {name} -> {summary[-1] if summary else 'no summary'}")
        for t in failed:
            print('   ', t)
    finally:
        Path(E).write_text(original)
