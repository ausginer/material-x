#!/usr/bin/env python3
"""Probe mutations, applied to packages/material-x/src in slot g and restored
with `git checkout -- src` after each run. Never committed.

  none     main as it is (#401's insertion and deletion in useCore).
  r7       useCore.ts as at #660's head 52a12aae5 (change sheet + #401).
  doc      the multiplier moves to a document sheet: the host sheet loses its
           @layer declaration and its @media rule, useCore loses #401's
           listener and pushes one sheet into document.adoptedStyleSheets:
           @media (prefers-reduced-motion: reduce) { :root { --_motion: 0 } }
           The visitor's var(--_motion, 1) is unchanged.
  docsq    as doc, and the three component rules under
           @media (prefers-reduced-motion: reduce) (loading indicator,
           circular and linear progress) move under
           @container style(--_motion: 0).
  docprop  as doc, with the sheet the owner brought:
           @property --_motion { syntax: "<number>"; inherits: true;
           initial-value: 0 } and
           @media (prefers-reduced-motion: no-preference) { :root { --_motion: 1 } }
"""
import re, subprocess, sys

name = sys.argv[1]
USE = 'src/core/utils/useCore.ts'
HOST = 'src/core/styles/host/host.styles.css'

if name == 'none':
    sys.exit(0)
if name == 'r7':
    text = subprocess.run(['git', 'show', '52a12aae5:packages/material-x/' + USE],
                          check=True, capture_output=True, text=True).stdout
    open(USE, 'w').write(text)
    sys.exit(0)

SHEETS = {
    'doc': '@media (prefers-reduced-motion: reduce){:root{--_motion:0}}',
    'docprop': '@property --_motion{syntax:"<number>";inherits:true;initial-value:0}'
               '@media (prefers-reduced-motion: no-preference){:root{--_motion:1}}',
}
sheet = SHEETS['doc' if name == 'docsq' else name]

if name == 'docsq':
    for f in ['src/loading-indicator/styles/default/main.styles.css',
              'src/progress-indicator/styles/circular/main.styles.css',
              'src/progress-indicator/styles/linear/main.styles.css']:
        text = open(f).read()
        assert '@media (prefers-reduced-motion: reduce)' in text, f
        open(f, 'w').write(text.replace('@media (prefers-reduced-motion: reduce)',
                                        '@container style(--_motion: 0)'))

host = open(HOST).read()
cut = host.index('/*\n * The reduced-motion multiplier')
open(HOST, 'w').write(host[:cut].rstrip() + '\n')

use = open(USE).read()
start = use.index('/*\n * WebKit keeps')
end = use.index('export function useCore')
use = use[:start] + (
    "const documentSheet = new CSSStyleSheet();\n"
    f"documentSheet.replaceSync({sheet!r});\n"
    "document.adoptedStyleSheets.push(documentSheet);\n\n"
) + use[end:]
open(USE, 'w').write(use)
