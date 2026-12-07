import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/button-group/connected-button-group.ts';
import { nextFrame } from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';

// This file imports no member's module statically: the members are defined
// only after the group has read its slot.

describe('mx-connected-button-group defined before its members', () => {
  it('should manage the focus of the switches once they are defined', async () => {
    const undefinedBefore =
      customElements.get('mx-switch-button') === undefined;
    document.body.innerHTML = `<mx-connected-button-group>
  <mx-switch-button value="a">A</mx-switch-button>
  <mx-switch-button value="b">B</mx-switch-button>
</mx-connected-button-group>`;
    await nextFrame();
    await import('../../src/button/switch-button.ts');
    await nextFrame();
    const switches = [
      ...document.querySelectorAll<HTMLElement>('mx-switch-button'),
    ];
    // The member that Tab reaches from an element before the group.
    await focusFirst(switches[0]!.parentElement!);
    const tabStop = document.activeElement;
    await userEvent.keyboard('{ArrowRight}');

    expect([undefinedBefore, tabStop, document.activeElement]).toEqual([
      true,
      switches[0],
      switches[1],
    ]);
  });

  it('should mark the ends where a page hides the members until they are defined', async () => {
    const undefinedBefore = customElements.get('mx-button') === undefined;
    document.body.innerHTML = `<style>:not(:defined) { display: none; }</style>
<mx-connected-button-group>
  <mx-button>A</mx-button>
  <mx-button>B</mx-button>
  <mx-button>C</mx-button>
</mx-connected-button-group>`;
    await nextFrame();
    await import('../../src/button/button.ts');
    await nextFrame();
    const ends = [...document.querySelectorAll('mx-button')].map((member) => [
      member.matches(':state(group-first)'),
      member.matches(':state(group-last)'),
    ]);

    expect([undefinedBefore, ends]).toEqual([
      true,
      [
        [true, false],
        [false, false],
        [false, true],
      ],
    ]);
  });
});

// After the rows above have defined `mx-switch-button`, a member of a name
// defined only after the group's last slot change: its subclass.
describe('mx-connected-button-group with members defined after it', () => {
  it('should give its values to the members once they are defined', async () => {
    document.body.innerHTML = `<mx-connected-button-group size="large" disabled value="b">
  <late-switch value="a">A</late-switch>
  <late-switch value="b">B</late-switch>
</mx-connected-button-group>`;
    await nextFrame();
    const SwitchButton = customElements.get('mx-switch-button')!;
    customElements.define('late-switch', class extends SwitchButton {});
    await nextFrame();

    expect(
      [...document.querySelectorAll('late-switch')].map((member) => [
        member.matches(':state(large)'),
        member.matches(':state(disabled)'),
        member.hasAttribute('checked'),
      ]),
    ).toEqual([
      [true, true, false],
      [true, true, true],
    ]);
  });
});
