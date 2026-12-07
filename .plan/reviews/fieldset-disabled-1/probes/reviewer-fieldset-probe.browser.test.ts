// #619's feature proof: cases the witness file doesn't build. Copied into
// packages/material-x/tests/ only while it runs. Prints PROBE lines; asserts nothing.
import { it } from 'vitest';
import Button from '../src/button/button.ts';
import SplitButton from '../src/button/split-button.ts';
import FAB from '../src/fab/fab.ts';
import TextField from '../src/text-field/text-field.ts';
import { nextFrame } from './browser.ts';

const KINDS = [
  ['mx-button', Button],
  ['mx-split-button', SplitButton],
  ['mx-fab', FAB],
  ['mx-text-field', TextField],
] as const;

function focusable(element: HTMLElement): boolean {
  if (element.localName.endsWith('split-button')) {
    const action =
      element.shadowRoot!.querySelector<HTMLElement>('[part~=leading]')!;
    action.focus();
  } else {
    element.focus();
  }
  const result = element.matches(':focus-within');
  (document.activeElement as HTMLElement | null)?.blur();
  return result;
}

function make(tag: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = 'Label';
  element.setAttribute('aria-label', 'Control');
  element.setAttribute('secondarylabel', 'More');
  return element;
}

it('reads the cases', async () => {
  const lines: string[] = [];
  for (const [tag, Class] of KINDS) {
    const row: Record<string, boolean> = {};

    // Upgrade: parsed inside a disabled fieldset, and with its own disabled, before the definition.
    const probeTag = `probe-${tag}`;
    const host = document.createElement('div');
    host.innerHTML = `<fieldset disabled><${probeTag} aria-label="C" secondarylabel="M">L</${probeTag}></fieldset><${probeTag} disabled aria-label="C" secondarylabel="M">L</${probeTag}>`;
    document.body.append(host);
    customElements.define(
      probeTag,
      class extends (Class as unknown as typeof HTMLElement) {},
    );
    await nextFrame();
    const [inFieldset, ownDisabled] =
      host.querySelectorAll<HTMLElement>(probeTag);
    row['upgraded in fieldset focusable'] = focusable(inFieldset!);
    row['upgraded with own disabled focusable'] = focusable(ownDisabled!);
    host.remove();

    // Reparent: out of a disabled fieldset, then back in.
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    const element = make(tag);
    fieldset.append(element);
    document.body.append(fieldset);
    await nextFrame();
    row['in fieldset focusable'] = focusable(element);
    document.body.append(element);
    await nextFrame();
    row['moved out focusable'] = focusable(element);
    fieldset.append(element);
    await nextFrame();
    row['moved back focusable'] = focusable(element);
    fieldset.remove();

    // The first legend's descendants aren't disabled by the fieldset.
    const withLegend = document.createElement('fieldset');
    withLegend.disabled = true;
    const legend = document.createElement('legend');
    const inLegend = make(tag);
    legend.append(inLegend);
    withLegend.append(legend);
    document.body.append(withLegend);
    await nextFrame();
    row['in first legend focusable'] = focusable(inLegend);
    const native = document.createElement('button');
    legend.append(native);
    native.focus();
    row['native in first legend focusable'] = document.activeElement === native;
    withLegend.remove();

    lines.push(
      `${tag}: ${Object.entries(row)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
    );
  }
  console.log(`PROBE\n${lines.join('\n')}`);
});
