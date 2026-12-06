import '../../src/fab/fab.ts';
import {
  createDisabledFixture,
  describeDisabledPress,
} from '../support/disabled-press.ts';

// #167: a press on a disabled FAB reaches only the FAB, dispatches no click and
// changes neither its shape nor its state layer, and starts no ripple.

describeDisabledPress([
  {
    name: 'mx-fab by its own disabled',
    create: async () =>
      await createDisabledFixture(
        '<mx-fab aria-label="Add">+</mx-fab>',
        'mx-fab',
        null,
      ),
  },
]);
