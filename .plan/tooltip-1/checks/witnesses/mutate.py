import sys, json, subprocess, re, shutil, os
ROOT='/workspaces/worktrees/c/packages/material-x'
U='src/tooltip/useTooltipBehavior.ts'
M={
 'inline-flex': ('src/tooltip/styles/main.styles.css','display: inline-grid;','display: inline-flex;'),
 'inline-block': ('src/tooltip/styles/main.styles.css','display: inline-grid;','display: inline-block;'),
 'anchor-pointer-only': (U,"pointerover: ({ pointerType }) => {\n      if (pointerType === 'touch' || hovering || !isTransient()) {","pointerover: ({ pointerType, target }) => {\n      if (pointerType === 'touch' || hovering || !isTransient() || !isInAnchor(target)) {"),
 'anchor-pointer-only-out': (U,'if (hovering && !host.contains(relatedTarget as Node | null)) {','if (hovering && !isInAnchor(relatedTarget)) {'),
 'no-focus-visible': (U,"(nativeElements.get(anchor!) ?? anchor!).matches(':focus-visible')",'true'),
 'focus-visible-on-anchor': (U,"(nativeElements.get(anchor!) ?? anchor!).matches(':focus-visible')","anchor!.matches(':focus-visible')"),
 'auto-transient': (U,"} else if (popover.popover === 'auto') {\n      popover.popover = 'hint';","} else {\n      popover.popover = 'auto';"),
 'no-second-click-toggle': (U,"if (wasOpen) {\n          close();\n        } else {\n          show();\n        }","show();"),
 'close-on-closed': (U,"if (isOpen()) {\n      popover.hidePopover();\n    }","if (isOpen()) {\n      popover.hidePopover();\n    } else {\n      host.dispatchEvent(new Event('close'));\n    }"),
 'list-whatever': (U,"if (next && (!next.hasAttribute('aria-describedby') || isGiven(next))) {","if (next) {"),
 'list-not-cleared': (U,"if (anchor && anchor !== next && isGiven(anchor)) {\n      anchor.ariaDescribedByElements = null;\n    }",""),
 'no-hover-delay': (U,"showTimer = setTimeout(show, HOVER_DELAY);","show();"),
 'delay-on-focus': (U,"if (focused) {\n        show();\n      }","if (focused) {\n        showTimer = setTimeout(show, HOVER_DELAY);\n      }"),
 'source-host': (U,"popover.showPopover();","popover.showPopover({ source: host });"),
 'no-focus-return': (U,"anchor?.focus();",""),
 'focus-return-always': (U,".some((element) => element.matches(':focus-within')),",".some(() => true),"),
 'no-button-registration': ('src/button/ButtonCore.ts',"  nativeElements.set(host, target);\n",""),
}
name=sys.argv[1]
parts=[M[n] for n in name.split('+')]
f=parts[0][0]
p=os.path.join(ROOT,f)
orig=open(p).read()
cur=orig
for (_,old,new) in parts:
  assert cur.count(old)==1, (name, old)
  cur=cur.replace(old,new)
open(p,'w').write(cur)
try:
  r=subprocess.run(['timeout','600','aube','exec','vitest','run','-c','vitest.config.ts','--project','browser','tests/tooltip/tooltip.browser.test.ts','tests/tooltip/rich-tooltip.browser.test.ts'],cwd=ROOT,capture_output=True,text=True)
finally:
  open(p,'w').write(orig)
out=r.stdout+r.stderr
fails=sorted(set(re.findall(r'FAIL\s+\|browser \(chromium\)\| (tests/tooltip/\S+) > (.*)', out)))
tot=re.findall(r'^\s+Tests\s+(.*)', out, re.M)
print('==', name, '|', tot[-1] if tot else 'NO TOTAL')
for fl in fails: print('   ', fl[0].split('/')[-1], '>', fl[1])
