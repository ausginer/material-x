import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useFormStateRestore } from '@ydinjs/core/controllers/useFormStateRestore.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type { ActiveDescendant } from '@ydinjs/core/utils/ActiveDescendant.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useChildren, type Children } from '../../core/utils/useChildren.ts';
import type Option from '../option.ts';
import {
  isEnabled,
  type OptionActions,
  optionContext,
  type OptionValues,
} from '../utils.ts';

/** The select's options, and the one that its `value` selects. */
export type Selection = Readonly<{
  getOptions: () => readonly Option[];
  getEnabled: () => readonly Option[];
  getSelected: () => Option | undefined;
  /** The option's label, which the field shows and typeahead matches. */
  getLabel: (option: Option) => string;
  giveTo: Children<OptionValues, OptionActions, Option>['giveTo'];
}>;

/**
 * Follows the select's options and its `value`, and shows the option that the
 * value selects: its label in `field`, its state, and the form value.
 */
export function useSelection(
  host: ControlledElement,
  slot: HTMLSlotElement,
  field: HTMLElement,
  active: ActiveDescendant<Option>,
): Selection {
  const innards = internals(host);
  let selected: Option | undefined;

  const getLabel = (option: Option) => options.actionsOf(option).label();

  const writeFormValue = () => {
    innards.setFormValue(selected ? selected.value : null);
  };

  const update = () => {
    const value = host.getAttribute('value');
    selected =
      value == null
        ? undefined
        : options.get().find((option) => option.value === value);

    // The link takes the active state back from an option that left, and the
    // combobox still has it as its active descendant.
    if (active.active && !options.get().includes(active.active)) {
      active.set(null);
    }

    // The active option can go to another select and return before this runs.
    for (const option of options.get()) {
      options.giveTo(option, {
        selected: option === selected,
        active: option === active.active,
      });
    }

    field.textContent = selected ? getLabel(selected) : '';
    toggleState(innards, 'populated', !!selected);
    writeFormValue();
  };

  // An option reports a change of its label, `value` or `disabled`.
  const options = useChildren<OptionValues, OptionActions, Option>(
    host,
    slot,
    optionContext,
    { update, change: update },
  );

  useAttributes(host, { value: update });

  // A restore after a navigation may write another element's state into the
  // form value, so the form value is written again from the selected option,
  // which only the consumer changes (#214).
  useFormStateRestore(host, writeFormValue);

  return {
    getOptions: options.get,
    getEnabled: () => options.get().filter(isEnabled),
    getSelected: () => selected,
    getLabel,
    giveTo: options.giveTo,
  };
}
