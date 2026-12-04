# Applies each witness mutation to packages/material-x, runs the rail's three row files in Chromium (or the files a mutation names), restores the file, and writes witness-<name>.txt beside this script.
# Run: python3 witness-run.py [name ...]
import subprocess, os, re, sys
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../packages/material-x')
OUT=os.path.dirname(os.path.abspath(__file__))
FILES='tests/navigation/navigation-rail.spec.browser.test.ts tests/navigation/navigation-rail.browser.test.ts tests/navigation/navigation-rail-reduced-motion.browser.test.ts'.split()
M=[
 ('rail-values-removed','src/navigation/styles/rail/main.css.ts',
  ".map((pack) => pack.value.render())\n  .join('\\n\\n');", ".map((pack) => pack.value.render())\n  .join('\\n\\n')\n  .slice(0, 0);"),
 ('context-delivers-attribute','src/navigation/NavigationCore.ts',
  "callback(horizontal);", "callback(this.getAttribute('layout') === 'horizontal');"),
 ('expanded-box-ends-with-indicator','src/navigation/styles/rail/main.styles.css',
  ":host([expanded]) slot:not([name]) {\n  row-gap: 0;\n}", ":host([expanded]) slot:not([name]) {\n  row-gap: 0;\n  align-items: start;\n}"),
 ('inset-16px','src/navigation/styles/rail/main.styles.css',
  "  --_inset: calc(\n    (var(--_container-width) - var(--_item-vertical-active-indicator-width)) / 2\n  );", "  --_inset: 16px;"),
 ('transition-removed','src/navigation/styles/rail/main.styles.css',
  "  transition: inline-size var(--_width-duration) var(--_width-easing);\n}", "}"),
 ('pair-fast-spatial','src/navigation/styles/rail/tokens.ts',
  "  'width.duration': motionEffects['expressive.default-spatial.duration'],\n  'width.easing': motionEffects['expressive.default-spatial'],",
  "  'width.duration': motionEffects['expressive.fast-spatial.duration'],\n  'width.easing': motionEffects['expressive.fast-spatial'],"),
 ('role-not-given','src/navigation/NavigationCore.ts',
  "{ role: 'navigation' },", "{},"),
 ('fab-level-not-set','src/navigation/styles/rail/main.styles.css',
  "::slotted(mx-fab) {\n  --md-fab-level: var(--_fab-level);\n}", ""),
 ('expanded-badge-on-icon','src/navigation/styles/rail/main.styles.css',
  "  --_badge-area: badge;\n  --_badge-slot-position: relative;\n  --_badge-align: center;\n  --_badge-position: static;\n  --_badge-space: var(--_active-indicator-icon-label-space);\n", ""),
 ('expanded-badge-on-bar','src/navigation/styles/item/main.styles.css',
  "  padding-inline: var(--_padding-inline);\n}",
  "  padding-inline: var(--_padding-inline);\n  --_badge-area: badge;\n  --_badge-slot-position: relative;\n  --_badge-align: center;\n  --_badge-position: static;\n  --_badge-space: var(--_active-indicator-icon-label-space);\n}",
  'tests/navigation/navigation-bar.spec.browser.test.ts tests/navigation/navigation-bar.browser.test.ts'.split()),
 ('maximum-expanded-only','src/navigation/styles/rail/main.styles.css',
  ("  max-inline-size: var(--_container-width-maximum);\n  padding-block-start", "  inline-size: var(--_container-width-minimum);\n}"),
  ("  padding-block-start", "  inline-size: var(--_container-width-minimum);\n  max-inline-size: var(--_container-width-maximum);\n}")),
 ('reduced-motion-rule-removed','src/navigation/styles/rail/main.styles.css',
  "@media (prefers-reduced-motion: reduce) {\n  :host {\n    transition: none;\n  }\n}", ""),
 ('overflow-y-hidden','src/navigation/styles/rail/main.styles.css',
  "  overflow-y: auto;", "  overflow-y: hidden;"),
]
only=sys.argv[1:]
for name,f,a,b,*files in M:
  if only and name not in only: continue
  p=os.path.join(ROOT,f); orig=open(p).read()
  pairs=list(zip(a,b)) if isinstance(a,tuple) else [(a,b)]
  mutated=orig
  for x,y in pairs:
    assert mutated.count(x)==1,(name,x)
    mutated=mutated.replace(x,y)
  try:
    open(p,'w').write(mutated)
    r=subprocess.run(['aube','exec','just','test',*(files[0] if files else FILES)],cwd=ROOT,env={**os.environ,'MX_TEST_ENGINES':'chromium','NO_COLOR':'1','FORCE_COLOR':'0'},capture_output=True,text=True,timeout=900)
  finally:
    open(p,'w').write(orig)
  out=r.stdout+r.stderr
  fails=sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+(.+)',out)))
  summary=[l.strip() for l in out.splitlines() if re.match(r'\s+Tests\s',l)]
  with open(os.path.join(OUT,'witness-'+name+'.txt'),'w') as fh:
    fh.write('\n'.join(summary+fails)+'\n')
  print('==',name,summary)
