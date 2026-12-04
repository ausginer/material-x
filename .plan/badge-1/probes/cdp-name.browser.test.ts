// Chromium's own accessibility tree for B5's four fixtures, read through CDP.
// Copy into packages/material-x/tests/badge/ and run with the browser project.
import { expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/badge/badge.ts';
import { nextFrame } from '../browser.ts';

it.each([
  ['<mx-badge>3</mx-badge>', 'Inbox 3'],
  ['<mx-badge label="3 unread">3</mx-badge>', 'Inbox 3 unread'],
  ['<mx-badge label="New notification"></mx-badge>', 'Inbox New notification'],
  ['<mx-badge></mx-badge>', 'Inbox'],
])('should name %s %s in Chromium', async (html, name) => {
  const link = document.createElement('a');
  link.id = 'link';
  link.href = '#inbox';
  link.innerHTML = `Inbox ${html}`;
  document.body.append(link);
  await nextFrame();
  await nextFrame();
  const tree = await commands.readAccessibilityTree('#link');

  console.info(JSON.stringify({ html, role: tree.role, name: tree.name }));
  // CDP keeps the space before an empty badge, which the name trims.
  expect(tree.name.trim()).toBe(name);
});
