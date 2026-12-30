import type { Scrolling } from './hooks/useScrolling.ts';
import type { Numbers } from './utils.ts';

export type Range = Readonly<{
  show(numbers: Numbers, index: number): void;
}>;

/**
 * The native range that a scroll field has for the focus, the keys and an
 * assistive technology. Every change of it goes through `scrolling`.
 */
export function createRange(
  range: HTMLInputElement,
  { move, goTo }: Pick<Scrolling, 'move' | 'goTo'>,
  open: () => void,
): Range {
  let numbers: Numbers | undefined;

  const page = () => Math.max(1, Math.round((numbers!.count - 1) / 10));
  const actions: Readonly<Record<string, () => void>> = {
    ArrowDown: () => move(1),
    ArrowRight: () => move(1),
    ArrowUp: () => move(-1),
    ArrowLeft: () => move(-1),
    PageDown: () => move(page()),
    PageUp: () => move(-page()),
    Home: () => goTo(0),
    End: () => goTo(numbers!.count - 1),
    Enter: open,
    ' ': open,
  };

  range.addEventListener('keydown', (event) => {
    const action = actions[event.key];

    // With one of these keys, an arrow or Home is the browser's.
    if (action && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      action();
    }
  });
  // An assistive technology's adjustment. The element fires its own event.
  range.addEventListener('input', (event) => {
    event.stopPropagation();
    goTo(numbers!.nearest(range.valueAsNumber));
  });

  return {
    show(next, index) {
      if (next !== numbers) {
        numbers = next;
        range.min = String(next.at(0));
        range.max = String(next.at(next.count - 1));
        range.step = String(next.step);
      }

      range.value = String(next.at(index));
    },
  };
}
