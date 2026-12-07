# The mutations that the plan owes for Stage B: each edits the source, runs the
# test files of its rows, and restores the source. Run it from a clean `src`:
# `python3 .plan/macros-1/probes/stage-b-mutate.py [number…]`.
import json, subprocess, sys, re, os
# Runs from any checkout: the repository is three directories above this file.
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[3] / 'packages/macros')
V='src/vite.ts'; E='src/expand.ts'; B='src/bind.macro.ts'
M=[
 ("the plugin's own package refused with allow empty", [(V,"name !== OWN_PACKAGE && ","")], ['tests/plugin.node.test.ts'], 4),
 ("the binding field placed after the class's other fields", [(E,"magic.appendLeft(cls.body.start + 1, text + inserts.join(''));","magic.appendLeft(cls.body.end - 1, text + inserts.join('') + '\\n');")], ['tests/expand.node.test.ts'], '5, 6'),
 ("no bind call in the field", [(B,"`${method}.bind(this)`","method")], ['tests/expand.node.test.ts'], '5, 6'),
 ("the allowlist ignored", [(V,"(!name || !allow.has(name))","!name")], ['tests/plugin.node.test.ts'], 4),
 ("a store path treated as the own project", [(V,"if (real.split('/').includes('node_modules')) {","if (real.split('/').includes('node_modules') && !real.includes('/node_modules/.')) {")], ['tests/plugin.node.test.ts'], 4),
 ("the decorator left in the output", [(E,"    magic.remove(use.decorator.start, decoratorEnd(source, use.decorator));\n","")], ['tests/expand.node.test.ts','tests/builds.node.test.ts'], '3, 13'),
 ("the macros transform placed after the flattener's", [(V,"    enforce: 'pre',\n",""),(V,"      order: 'pre',\n","")], ['tests/builds.node.test.ts'], 12),
 ("declarations read from the expansion", [(V,"        expanded.delete(id);\n","        if (mayHaveDecorator(code)) expanded.delete(id);\n"),(V,"    transform: {\n      order: 'pre',","    async load(id) {\n      if (!/\\.ts$/u.test(id) || id.includes('node_modules')) return null;\n      return (this as any).transform_?.(id) ?? (expansion.transform.handler as any).call(this, await readFile(id, 'utf8'), id);\n    },\n    transform: {\n      order: 'pre',")], ['tests/builds.node.test.ts'], 13),
 ("a member's wraps composed the farthest first", [(E,".reduce((expression, wrap) => wrap(expression), read)",".reduceRight((expression, wrap) => wrap(expression), read)")], ['tests/expand.node.test.ts'], 15),
 ("the require condition used to resolve an external import", [(V,"conditionNames: ['node', 'import']","conditionNames: ['node', 'require']")], ['tests/plugin.node.test.ts'], 2),
 ("addImport at offset 0", [(E,"const offset = importOffset(assembly.program);","const offset = 0;")], ['tests/expand.node.test.ts'], 11),
 ("the strip left out of macros()", [(V,"return [expansion, strip];","return [expansion];")], ['tests/builds.node.test.ts'], '5, 13'),
 ("the strip run on every TypeScript module", [(V,"          !expanded.has(id) ||\n","")], ['tests/builds.node.test.ts'], 18),
 ("the strip run on a module that the host already stripped", [(V,"(moduleType !== 'ts' && moduleType !== 'tsx')","false")], ['tests/builds.node.test.ts'], '18, in Vite'),
 ("the strip without the build's tsconfig", [(V,"          tsconfig,\n","          tsconfig: true,\n")], ['tests/builds.node.test.ts'], 18),
 ("the strip placed before the flattener's transform", [(V,"      order: 'post',","      order: 'pre',")], ['tests/builds.node.test.ts'], 12),
 # Not in the plan's list: the implementer's fix of a relative tsconfig.
 ("a relative tsconfig given to the strip as written", [(V,"resolve(input.cwd ?? process.cwd(), input.tsconfig)","input.tsconfig")], ['tests/builds.node.test.ts'], 18),
]
only = set(map(int, sys.argv[1:]))
for i,(name,edits,tests,rows) in enumerate(M,1):
  if only and i not in only: continue
  saved={}
  try:
    for f,old,new in edits:
      saved.setdefault(f, open(f).read())
      s=open(f).read()
      assert s.count(old)==1, (name, f, old)
      open(f,'w').write(s.replace(old,new))
    r=subprocess.run(['timeout','900','aube','exec','vitest','run','-c','vitest.config.ts',*tests],capture_output=True,text=True)
    out=r.stdout+r.stderr
    failed=sorted(set(re.findall(r'FAIL\s+\|node\|\s+(\S+ > .*?)(?:\s+\d+ms)?$',out,re.M)))
    summary=re.findall(r'Tests\s+.*',out)
    print(f"M{i}. {name} (owed: row {rows}) -> {summary[-1] if summary else 'no summary'}")
    for t in failed: print('   ', t)
  finally:
    for f,s in saved.items(): open(f,'w').write(s)
