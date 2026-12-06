import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import css from './notched-outline.ctr.css' with { type: 'css' };

const NOTCH_WIDTH_VAR_NAME = '--_notched-outline-notch-width';

/**
 * Notches `outline`, the component's `.notched-outline` element, by the width
 * of `label`.
 */
export function useNotchedOutline(
  host: ControlledElement,
  label: HTMLElement,
  outline: HTMLElement,
): void {
  host.shadowRoot!.adoptedStyleSheets.push(css);

  useResizeObserver(
    host,
    (entries) => {
      if (entries[0]?.contentBoxSize[0]) {
        outline.style.setProperty(
          NOTCH_WIDTH_VAR_NAME,
          `${entries[0].contentBoxSize[0].inlineSize}px`,
        );
      }
    },
    {
      box: 'content-box',
    },
    [label],
  );
}
