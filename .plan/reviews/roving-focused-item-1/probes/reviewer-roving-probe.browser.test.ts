// #616's feature proof: the group's tab stop when its value changes while its
// document doesn't have system focus. Copied into
// packages/material-x/tests/button-group/ only while it runs. Each case prints
// a PROBE line and asserts nothing.
import { describe, expect, it } from 'vitest';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/switch-button.ts';
import { nextFrame } from '../browser.ts';

function createSwitch(value: string): HTMLElement {
  const button = document.createElement('mx-switch-button');
  button.setAttribute('value', value);
  button.textContent = value;
  return button;
}

const tabIndexes = (group: HTMLElement): number[] =>
  [...group.children].map(
    (member) =>
      (member as HTMLElement).shadowRoot!.querySelector<HTMLButtonElement>(
        '.host',
      )!.tabIndex,
  );

/** An input in a frame of the runner's page, beside this test's frame. */
async function frameBeside(): Promise<{
  input: HTMLInputElement;
  remove(): void;
}> {
  const top = window.parent.document;
  const frame = top.createElement('iframe');
  frame.srcdoc = '<input id="other">';
  const loaded = new Promise((resolve) =>
    frame.addEventListener('load', resolve, { once: true }),
  );
  top.body.append(frame);
  await loaded;
  return {
    input: frame.contentDocument!.querySelector('input')!,
    remove: () => frame.remove(),
  };
}

describe('reviewer probe: value changed while the document has no system focus', () => {
  it.each(['document', 'shadow tree'] as const)('in a %s', async (place) => {
    const group = document.createElement('mx-connected-button-group');
    group.append(...['one', 'two', 'three'].map(createSwitch));
    group.setAttribute('value', 'one');
    let page: HTMLElement | undefined;

    if (place === 'document') {
      document.body.append(group);
    } else {
      page = document.createElement('div');
      page.attachShadow({ mode: 'open' }).append(group);
      document.body.append(page);
    }

    await nextFrame();
    const member = group.children[1] as HTMLElement;
    member.focus();
    const before = {
      hasFocus: document.hasFocus(),
      focusWithin: member.matches(':focus-within'),
      tabIndexes: tabIndexes(group),
    };

    const other = await frameBeside();
    other.input.ownerDocument.defaultView!.focus();
    other.input.focus();
    await nextFrame();
    const root = (page?.shadowRoot ?? document) as DocumentOrShadowRoot;
    const away = {
      hasFocus: document.hasFocus(),
      rootActiveIsMember: root.activeElement === member,
      focusWithin: member.matches(':focus-within'),
    };

    group.setAttribute('value', 'three');
    const afterChange = tabIndexes(group);

    window.focus();
    await nextFrame();
    const back = {
      hasFocus: document.hasFocus(),
      rootActiveIsMember: root.activeElement === member,
      focusWithin: member.matches(':focus-within'),
      tabIndexes: tabIndexes(group),
    };

    console.log(
      `PROBE ${place}: before ${JSON.stringify(before)}; away ${JSON.stringify(away)}; ` +
        `tab indexes after the change ${JSON.stringify(afterChange)}; back ${JSON.stringify(back)}`,
    );
    other.remove();
    (page ?? group).remove();
    expect(true).toBe(true);
  });
});
