// Run from packages/material-x/tests/button-group/ by probe.sh; the imports are relative to there.
// Reviewer's probe for #538: the group's value set while focus is outside
// (RD-111 property 7, its signal on value; plan R4). Not kept in the package.
import { expect, it } from 'vitest';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/switch-button.ts';
import { contextResolved } from '../browser.ts';

it('probe: the tab stop moves to the button of a value set while focus is outside', async () => {
  const group = document.createElement('mx-connected-button-group');
  for (const value of ['one', 'two', 'three']) {
    const b = document.createElement('mx-switch-button');
    b.setAttribute('value', value);
    b.textContent = value;
    group.append(b);
  }
  group.setAttribute('value', 'one');
  document.body.append(group);
  await contextResolved();
  const members = [...group.children] as HTMLElement[];
  const before = members.map((m) => m.tabIndex);
  group.setAttribute('value', 'three');
  const after = members.map((m) => m.tabIndex);
  group.remove();
  expect([before, after]).toEqual([
    [0, -1, -1],
    [-1, -1, 0],
  ]);
});
