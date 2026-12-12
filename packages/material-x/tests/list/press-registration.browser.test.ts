/**
 * `repo:RD-164` property 8: the list items and the button family register
 * each typed name once in a document. The file imports the list items alone,
 * in a document of its own, and the row imports the button family after them.
 * `CSS.registerProperty` throws for a name that is already registered, so a
 * second registration of a name fails the file's import or the row.
 */
import { expect, it } from 'vitest';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-link-item.ts';

it('should import the button family after the list items without a second registration', async () => {
  await import('../../src/button/button.ts');
  await import('../../src/button-group/button-group.ts');

  expect(
    ['mx-list-button-item', 'mx-list-link-item', 'mx-button'].map(
      (name) => customElements.get(name) !== undefined,
    ),
  ).toEqual([true, true, true]);
});
