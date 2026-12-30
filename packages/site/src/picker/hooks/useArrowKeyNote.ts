import { internals, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * Notes that an arrow key moved the focus in `host`, a group of radios, as the
 * host's `keyed` state. WebKit doesn't match `:focus-visible` on a radio that
 * an arrow key focuses, so the group's styles draw the focus ring by the state
 * (`repo:RD-170` property 8). The next press in the group removes the note.
 *
 * @returns Removes the note.
 */
export function useArrowKeyNote(host: ControlledElement): () => void {
  const forget = () => {
    internals(host).states.delete('keyed');
  };

  host.addEventListener('keydown', ({ key }) => {
    if (key.startsWith('Arrow')) {
      internals(host).states.add('keyed');
    }
  });
  host.addEventListener('pointerdown', forget);

  return forget;
}
