import { setAttribute } from '@ydinjs/core/attribute.js';
import { useScrollPool } from './useScrollPool.ts';

export type OptionListOptions = Readonly<{
  columns: number;
  rowSize: number;
  getCount(): number;
  getLabel(index: number): string;
  /** The index of the marked option. */
  getSelected(): number;
  choose(index: number): void;
}>;

export type OptionList = Readonly<{
  /** Draws the list with the marked option in view, and focuses it. */
  open(label: string): void;
  update(): void;
}>;

/**
 * A listbox over any number of options, which the few elements of `options`
 * show. `list` is its scroll container. One option has the tab stop.
 */
export function useOptionList(
  list: HTMLElement,
  options: readonly HTMLElement[],
  {
    columns,
    rowSize,
    getCount,
    getLabel,
    getSelected,
    choose,
  }: OptionListOptions,
): OptionList {
  const indexes = new Map<EventTarget, number>();
  let active = 0;

  const activate = (index: number) => {
    active = index;

    for (const [option, shown] of indexes) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (option as HTMLElement).tabIndex = shown === index ? 0 : -1;
    }
  };

  const focus = () => {
    options
      .find((option) => !option.hidden && indexes.get(option) === active)
      ?.focus({ preventScroll: true });
  };

  const pool = useScrollPool(list, options, {
    columns,
    rowSize,
    getCount,
    render(option, index) {
      const isSelected = index === getSelected();
      const label = option.querySelector<HTMLElement>('.option-label')!;

      indexes.set(option, index);
      label.textContent = getLabel(index);
      option.tabIndex = index === active ? 0 : -1;
      option.setAttribute('aria-selected', String(isSelected));
      setAttribute(option, 'aria-posinset', String(index + 1));
      setAttribute(option, 'aria-setsize', String(getCount()));
    },
    onShow(row, hadFocus) {
      // The active option scrolled away with its element, so the first option
      // in view takes its place, and its focus.
      if (!pool.has(active)) {
        activate(Math.min(row * columns, getCount() - 1));

        if (hadFocus) {
          focus();
        }
      }
    },
  });

  /** Scrolls by the least that brings the active option in view. */
  const reveal = () => {
    const row = Math.floor(active / columns);
    const visibleRows = Math.floor(list.clientHeight / rowSize);
    const position = list.scrollTop / rowSize;

    if (row < position) {
      pool.scrollTo(row, 'instant');
    } else if (row > position + visibleRows - 1) {
      pool.scrollTo(row - visibleRows + 1, 'instant');
    }
  };

  list.addEventListener('click', (event) => {
    const option = options.find((element) =>
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      element.contains(event.target as Node),
    );

    if (option) {
      choose(indexes.get(option)!);
    }
  });

  list.addEventListener('keydown', (event) => {
    const index = indexes.get(event.target!);
    const { key } = event;

    if (index == null || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const last = getCount() - 1;
    const forward = list.matches(':dir(rtl)') ? -1 : 1;
    const page = Math.floor(list.clientHeight / rowSize) * columns;
    let next = index;

    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      choose(index);
      return;
    }

    if (key === 'ArrowDown') {
      next += columns;
    } else if (key === 'ArrowUp') {
      next -= columns;
    } else if (key === 'ArrowRight' && columns > 1) {
      next += forward;
    } else if (key === 'ArrowLeft' && columns > 1) {
      next -= forward;
    } else if (key === 'PageDown') {
      next = Math.min(index + page, last);
    } else if (key === 'PageUp') {
      next = Math.max(index - page, 0);
    } else if (key === 'Home') {
      next = 0;
    } else if (key === 'End') {
      next = last;
    } else {
      return;
    }

    event.preventDefault();

    if (next >= 0 && next <= last) {
      activate(next);
      reveal();
      focus();
    }
  });

  return {
    open(label) {
      list.setAttribute('aria-label', label);
      active = getSelected();
      const rows = Math.ceil(getCount() / columns);
      const visibleRows = Math.floor(list.clientHeight / rowSize);
      const row = Math.max(
        0,
        Math.min(
          Math.floor(active / columns) - Math.floor(visibleRows / 2),
          rows - visibleRows,
        ),
      );
      pool.scrollTo(row, 'instant');
      pool.update();
      focus();
    },
    update: () => pool.update(),
  };
}
