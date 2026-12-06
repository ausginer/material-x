import { describe, expect, it } from 'vitest';
import '../../src/list/sortable-list.ts';
import { nextFrame } from '../browser.ts';

// This file imports no list item module statically: the items are defined
// only after the list's last slot change.

describe('mx-sortable-list with items defined after its last slot change', () => {
  it('should give the items its semantics', async () => {
    const undefinedBefore = customElements.get('mx-list-item') === undefined;
    document.body.innerHTML = `<mx-sortable-list>
  <mx-list-item>A</mx-list-item>
  <mx-list-item>B</mx-list-item>
</mx-sortable-list>`;
    await nextFrame();
    await import('../../src/list/list-item.ts');
    await nextFrame();
    const items = [...document.querySelectorAll('mx-list-item')];

    expect([
      undefinedBefore,
      items.map((item) => [
        item.getAttribute('tabindex'),
        item.getAttribute('aria-description'),
      ]),
    ]).toEqual([
      true,
      [
        ['0', 'Use the arrow keys to move'],
        ['0', 'Use the arrow keys to move'],
      ],
    ]);
  });
});
