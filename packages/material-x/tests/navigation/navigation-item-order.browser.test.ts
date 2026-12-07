import { describe, expect, it } from 'vitest';
import '../../src/navigation/navigation-bar.ts';
import '../../src/navigation/navigation-rail.ts';
import { nextFrame } from '../browser.ts';

// This file imports no navigation item module statically: the items are
// defined only after their containers' last slot change.

describe('navigation containers with items defined after their last slot change', () => {
  it('should lay the items out', async () => {
    const undefinedBefore =
      customElements.get('mx-navigation-item') === undefined;
    document.body.innerHTML = `<mx-navigation-bar layout="horizontal">
  <mx-navigation-item href="#a">A</mx-navigation-item>
</mx-navigation-bar>
<mx-navigation-rail expanded>
  <mx-navigation-item href="#b">B</mx-navigation-item>
</mx-navigation-rail>`;
    await nextFrame();
    await import('../../src/navigation/navigation-item.ts');
    await nextFrame();

    expect([
      undefinedBefore,
      [...document.querySelectorAll('mx-navigation-item')].map((item) =>
        item.matches(':state(layout-horizontal)'),
      ),
    ]).toEqual([true, [true, true]]);
  });
});
