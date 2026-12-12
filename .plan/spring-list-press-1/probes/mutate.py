"""The witnesses' changes: `mutate.py list` names them, `mutate.py <name>` applies one."""
import sys
from pathlib import Path

ROOT=str(Path(__file__).resolve().parents[3]/'packages/material-x')+'/'
PRESS='src/core/animations/press/press.ts'
LIST='src/list/ListInteractiveItemCore.ts'
CSS='src/list/styles/item/interactive-box.styles.css'
TOK='src/list/styles/item/tokens.ts'
UTIL='src/list/styles/utils.ts'
LRT='src/list/press.runtime.ts'
M={
 'W1-pressed-left-out':[(CSS,"var(--_container-expressive-shape-pressed)","var(--_container-expressive-shape)",2)],
 'W2-border-radius-kept':[(CSS,"    --_pressed-container-shape var(--_corner-duration) var(--_corner-easing);","    --_pressed-container-shape var(--_corner-duration) var(--_corner-easing),\n    border-radius var(--_corner-duration) var(--_corner-easing);",2)],
 'W3-release-by-set':[(PRESS,"      spring.to(0);\n","      spring.set(0);\n",1)],
 'W4-end-at-pointerleave':[(PRESS,"  if (target instanceof HTMLButtonElement) {","  target.addEventListener('pointerleave', () => {\n    end();\n  });\n\n  if (target instanceof HTMLButtonElement) {",1)],
 'W5a-no-key-source':[(PRESS,"  if (target instanceof HTMLButtonElement) {","  if (target instanceof HTMLButtonElement && Math.random() > 2) {",1)],
 'W5b-key-source-on-enter':[(PRESS,"      if (event.key === ' ' && !event.repeat && !isDisabled()) {","      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat && !isDisabled()) {",1)],
 'W6-touch-at-pointerdown':[(PRESS,"    if (event.pointerType === 'touch') {","    if (event.pointerType === 'never') {",1)],
 'W7-ignores-disabled':[(LIST,"usePress(host, target, () => host.disabled)","usePress(host, target, () => false)",1),(LIST,"        press.end();\n","",1)],
 'W8-press-from-host':[(LIST,"usePress(host, target, () => host.disabled)","usePress(host, host, () => host.disabled)",1)],
 'W9-stops-in-forced-colors':[(PRESS,"      pointerId !== undefined ||","      pointerId !== undefined ||\n      matchMedia('(forced-colors: active)').matches ||",1)],
 'W11-other-spring-token':[(TOK,"'md.sys.motion.spring.fast.spatial.stiffness'","'md.sys.motion.spring.default.spatial.stiffness'",1)],
 'W12-pressed-ignores-public':[(CSS,"  --_pressed-container-shape: var(\n    --md-list-item-container-shape,\n    var(--_container-expressive-shape-pressed)\n  );","  --_pressed-container-shape: var(--_container-expressive-shape-pressed);",2)],
 'W13-old-transition':[(CSS,"  transition:\n    --_rest-container-shape var(--_corner-duration) var(--_corner-easing),\n    --_pressed-container-shape var(--_corner-duration) var(--_corner-easing);","  transition: border-radius var(--_corner-duration) var(--_corner-easing);",2)],
 'W15-active-corner-kept':[(UTIL,"if (state === 'pressed' && name === 'container.expressive.shape') {","if (state === 'pressed' && name === 'container.expressive.shape' && selection) {",1)],
 'W16-second-press-registration':[(LRT,"for (const name of ['--_rest-container-shape', '--_pressed-container-shape']) {","CSS.registerProperty({ inherits: true, initialValue: '0', name: '--_press', syntax: '<number>' });\n\nfor (const name of ['--_rest-container-shape', '--_pressed-container-shape']) {",1)],
 'W17a-listener-left':[(PRESS,"    ownerDocument.removeEventListener('pointerup', onPointerEnd, true);\n    ownerDocument.removeEventListener('pointercancel', onPointerEnd, true);\n","",1)],
 'W17b-listener-at-construction':[(PRESS,"  if (target instanceof HTMLButtonElement) {","  host.ownerDocument.addEventListener('pointerup', onPointerEnd, true);\n  host.ownerDocument.addEventListener('pointercancel', onPointerEnd, true);\n\n  if (target instanceof HTMLButtonElement) {",1)],
}
name=sys.argv[1]
if name=='list':
    print(' '.join(M)); sys.exit()
for f,a,b,n in M[name]:
    p=ROOT+f; s=open(p).read()
    c=s.count(a)
    if c!=n: sys.exit(f'{name}: {f} count {c} != {n}')
    open(p,'w').write(s.replace(a,b))
print('applied',name)
