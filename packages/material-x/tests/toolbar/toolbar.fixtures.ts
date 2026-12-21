import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/fab/fab.ts';
import '../../src/icon/icon.ts';
import '../../src/text-field/text-field.ts';
import '../../src/toolbar/docked-toolbar.ts';
import '../../src/toolbar/floating-toolbar.ts';
import type { ToolbarCore } from '../../src/toolbar/ToolbarCore.ts';
import { nextFrame } from '../browser.ts';

export type ToolbarTag = 'mx-docked-toolbar' | 'mx-floating-toolbar';

export const TOOLBARS: readonly ToolbarTag[] = [
  'mx-docked-toolbar',
  'mx-floating-toolbar',
];

/** A small icon button with an icon and a name, and `attributes`. */
export function iconButton(name: string, attributes = ''): string {
  return `<mx-icon-button aria-label="${name}" ${attributes}><mx-icon>star</mx-icon></mx-icon-button>`;
}

/**
 * Renders `content` in a toolbar named `Actions`, with `attributes`, in a
 * frame of `width` pixels, and waits two frames.
 */
export async function renderToolbar(
  tag: ToolbarTag,
  content: string,
  attributes = '',
  width?: number,
): Promise<ToolbarCore> {
  const frame = document.createElement('div');

  if (width != null) {
    frame.style.inlineSize = `${width}px`;
  }

  frame.innerHTML = `<${tag} aria-label="Actions" ${attributes}>${content}</${tag}>`;
  document.body.append(frame);
  await nextFrame();
  await nextFrame();

  return frame.querySelector<ToolbarCore>(tag)!;
}

/** The native control of a button-family element or a FAB. */
export function control(element: Element): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** The element that has focus, retargeted to the light tree. */
export function focused(): Element | null {
  return document.activeElement;
}
