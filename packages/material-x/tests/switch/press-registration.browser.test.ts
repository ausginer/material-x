/**
 * `repo:RD-165` properties 2 and 5: the switch, the button family and the list
 * items register each typed name once in a document. The file imports the
 * switch alone, in a document of its own, and the row imports the button
 * family and the list items after it. `CSS.registerProperty` throws for a name
 * that is already registered, so a second registration of a name fails the
 * file's import or the row.
 */
import { expect, it } from 'vitest';
import '../../src/switch/switch.ts';

it('should import the button family and the list items after the switch without a second registration', async () => {
  await import('../../src/button/button.ts');
  await import('../../src/list/list-button-item.ts');

  expect(
    ['mx-switch', 'mx-button', 'mx-list-button-item'].map(
      (name) => customElements.get(name) !== undefined,
    ),
  ).toEqual([true, true, true]);
});
