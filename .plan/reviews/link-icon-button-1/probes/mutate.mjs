// Applies one mutation to the slot's tree. Restore with `git checkout -- packages`.
import { readFileSync, writeFileSync } from 'node:fs';
const root = '/workspaces/worktrees/f/';
const id = process.argv[2];
function edit(file, from, to) {
  const path = root + file;
  const text = readFileSync(path, 'utf8');
  if (!text.includes(from))
    throw new Error(`${id}: not found in ${file}: ${from}`);
  writeFileSync(path, text.replace(from, to));
}
const LIB = 'packages/material-x/src/button/link-icon-button.ts';
const LFAB = 'packages/material-x/src/fab/link-fab.ts';
const CORE = 'packages/core/src/traits/linkable.ts';
const M = {
  // LF-2: the icon sheet left out of the link icon button.
  M1: () => edit(LIB, '        mainIconStyles,\n', ''),
  // LF-2: the size sheet left out of the link icon button only.
  M2: () =>
    edit(
      'packages/material-x/src/button/ButtonCore.ts',
      '      sizeStyles,\n',
      "      ...(host.localName === 'mx-link-icon-button' ? [] : [sizeStyles]),\n",
    ),
  // LF-2: the link FAB's cursor rule left out.
  M3: () => edit(LFAB, '[linkStyles]', '[]'),
  // LF-2: text-decoration: underline on both anchors.
  M4: () => {
    edit(
      LIB,
      '        mainIconStyles,\n',
      "        mainIconStyles,\n        '.host { text-decoration: underline; }',\n",
    );
    edit(
      LFAB,
      '[linkStyles]',
      "[linkStyles, '.host { text-decoration: underline; }']",
    );
  },
  // LF-2: the press target left out of the link icon button's template.
  M5: () =>
    edit(
      'packages/material-x/src/button/link-icon-button.tpl.html',
      '  <span class="press-target"></span>\n',
      '',
    ),
  // LF-1: href and target not mirrored to the link FAB's anchor.
  M6: () =>
    edit(
      LFAB,
      "    useLinkable(\n      this,\n      useFABCore(this, template, [linkStyles]).querySelector('a')!,\n    );",
      '    useFABCore(this, template, [linkStyles]);',
    ),
  // LF-1: download not mirrored.
  M7: () => edit(LIB, '        useDownloadable(this, anchor);\n', ''),
  // LF-1: the link icon button's shadow root doesn't delegate focus.
  M8: () =>
    edit(
      LIB,
      '      { delegatesFocus: true },',
      '      { delegatesFocus: false },',
    ),
  // LF-3 / RD-124 p1: no role="link" while disabled.
  M9: () => edit(CORE, "      setAttribute(target, 'role', 'link');\n", ''),
  // LF-3: a disabled anchor's click isn't stopped.
  M10: () =>
    edit(
      CORE,
      'function stopClick(event: Event): void {\n  event.preventDefault();\n  event.stopPropagation();\n}',
      'function stopClick(_event: Event): void {}',
    ),
  // LF-3: the disabled anchor keeps href.
  M11: () =>
    edit(
      CORE,
      "      target.tabIndex = -1;\n      setAttribute(target, 'href', null);",
      '      target.tabIndex = -1;',
    ),
  // RD-124 p2: the click listener attached while enabled too.
  M12: () =>
    edit(
      CORE,
      '  return (disabled) => {',
      "  target.addEventListener('click', () => {});\n\n  return (disabled) => {",
    ),
  // LF-3: the role not removed on re-enable.
  M13: () => edit(CORE, "      setAttribute(target, 'role', null);\n", ''),
  // LF-3: the disabled anchor stays in the tab order (tabIndex not set).
  M14: () => edit(CORE, '      target.tabIndex = -1;\n', ''),
};
M[id]();
console.log(`applied ${id}`);
