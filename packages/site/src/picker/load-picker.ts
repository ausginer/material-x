import { url } from '../site.ts';
import type { Schemes } from '../theme/schemes.ts';

let picker: Promise<void> | undefined;

/**
 * Loads the picker's module and the schemes, once, and mounts the picker in
 * its popover. The palette icon's first press calls it, and so does the first
 * pick of a seed or a variant in Home's recolour bar, so a page that isn't
 * recoloured loads neither (`repo:RD-170` property 4, `repo:RD-187`).
 */
export function loadPicker(): Promise<void> {
  picker ??= Promise.all([
    import('./picker.ts'),
    fetch(url('schemes.json')).then(
      async (response) => (await response.json()) as Schemes,
    ),
  ]).then(([{ mountPicker }, schemes]) => {
    mountPicker(document.querySelector<HTMLElement>('#picker')!, schemes);
  });

  return picker;
}
