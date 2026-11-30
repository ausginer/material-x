# RD-78's witnesses: each mutation edits one file, runs one test file and reverts it with git checkout.
# Run from packages/material-x: python3 <this file> [names].
import re, subprocess, sys
DIV='src/divider/styles/default/main.styles.css'
CARD='src/card/styles/default/main.styles.css'
OUT='src/card/styles/outlined/main.styles.css'
RES='preflight-restore.css'
DSPEC='tests/divider/divider.spec.browser.test.ts'
CSPEC='tests/card/card.spec.browser.test.ts'
RB='tests/preflight-restore.browser.test.ts'
RN='tests/preflight-restore.node.test.ts'
def sub(a,b,count=None):
    def f(s):
        assert a in s,(a,)
        return s.replace(a,b) if count is None else s.replace(a,b,count)
    return f
def rx(p,b):
    def f(s):
        n=re.sub(p,b,s,flags=re.S); assert n!=s,p; return n
    return f
W={
 'D1':(DIV,rx(r'(padding-inline(?:-start)?: 16px);',r'\1 !important;'),DSPEC),
 'D2':(DIV,sub('  display: block;\n','  display: block;\n  box-sizing: content-box !important;\n',1),DSPEC),
 'D3-D6':(RES,sub('  mx-divider,\n',''),DSPEC),
 'D5':(CARD,sub('16px));\n}','16px)) !important;\n}'),DSPEC),
 'C1':(CARD,rx(r'(padding-(inline|block): var\(--md-card-padding-\w+, 16px\));',r'\1 !important;'),CSPEC),
 'C2-C3':(RES,sub('  mx-card,\n',''),CSPEC),
 'C4':(OUT,sub('outline-offset: calc(-1 * var(--_outline-width));','outline-offset: calc(-1 * var(--_outline-width)) !important;'),CSPEC),
 'C5':(OUT,sub('var(--md-card-outline-color, var(--_outline-color));','var(--md-card-outline-color, var(--_outline-color)) !important;'),CSPEC),
 'C6':(CARD,sub('box-sizing: border-box;','box-sizing: border-box !important;'),CSPEC),
 'R1-removed':(RES,sub('  mx-slider,\n','',1),RN),
 'R1-added':(RES,sub('  mx-top-app-bar\n','  mx-top-app-bar,\n  mx-nothing\n'),RN),
 'R1-before':(RES,rx(r'\)::before,',r'),'),RN),
 'R2':(RES,rx(r',\n:where\([^)]*\)::after',''),RB),
 'R3':(RES,None,RB),
}
names=sys.argv[1:] or list(W)
for n in names:
    path,f,test=W[n]
    if n=='R3':
        body=open(path).read(); head,tail=body.split('*/',1)
        groups=re.findall(r':where\(([^)]*)\)(::before|::after)?',tail)
        sels=[t.strip()+(pe or '') for lst,pe in groups for t in lst.split(',')]
        open(path,'w').write(head+'*/\n'+',\n'.join(sels)+' {\n  all: revert-layer;\n}\n')
    else:
        src=open(path).read(); open(path,'w').write(f(src))
    r=subprocess.run(['aube','exec','just','test',test],capture_output=True,text=True)
    subprocess.run(['git','checkout','--',path],check=True)
    out=r.stdout+r.stderr
    fails=sorted(set(l.split(' > ',1)[1].strip() for l in out.splitlines() if l.startswith(' FAIL ') and ' > ' in l))
    tot=[l.strip() for l in out.splitlines() if l.strip().startswith('Tests ')]
    print(f'== {n}: mutated {path}; ran {test} ({'node' if test.endswith('.node.test.ts') else 'chromium'}): {tot}')
    for x in fails: print('   failed:',x)
    sys.stdout.flush()
