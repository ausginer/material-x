/**
 * Each repair of the text field states unit (#162 to #165, #326, #426,
 * #437, and the feature proof's proof-1), reverted at the unit's head, with
 * the rows that must fail without it. Run with `@ydinjs/mutator` in Chromium.
 */
import type { MutationFile, Selector } from '@ydinjs/mutator';

const FIELD = 'packages/material-x/src/core/styles/field';
const UTILS = `${FIELD}/utils.ts`;
const CSS = `${FIELD}/field.styles.css`;
const DISABLED = `${FIELD}/disabled.styles.css`;
const FILLED = 'packages/material-x/src/text-field/styles/default/tokens.ts';

const TEXT_FIELD =
  'packages/material-x/tests/text-field/text-field.spec.browser.test.ts';
const SELECT = 'packages/material-x/tests/select/select.spec.browser.test.ts';

const row = (name: string): Selector => ({ file: TEXT_FIELD, row: name });
const selectRow = (name: string): Selector => ({ file: SELECT, row: name });

/** #437's rows of a field in error, filled and outlined, whose colours the error blocks give. */
const combinedInError = (
  variant: 'filled' | 'outlined',
): readonly Selector[] => [
  row(
    `mx-text-field ${variant} label colour when hovered and focused, in error: true`,
  ),
  row(
    `mx-text-field ${variant} trailing icon colour when hovered and focused, in error: true`,
  ),
  row(
    `${variant} ${variant === 'filled' ? 'active indicator' : 'outline'} colour when hovered and focused, in error: true`,
  ),
  selectRow(
    `${variant} select label colour when hovered and focused, in error: true`,
  ),
  selectRow(
    `${variant} select dropdown arrow colour when hovered and focused, in error: true`,
  ),
  selectRow(
    `${variant} select ${variant === 'filled' ? 'active indicator' : 'outline'} colour when hovered and focused, in error: true`,
  ),
];

const file: MutationFile = {
  runs: [
    {
      dir: 'packages/material-x',
      tests: [
        'tests/text-field/text-field.spec.browser.test.ts',
        'tests/select/select.spec.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium'],
  mutations: [
    {
      name: '#165: the error states extend default through the error node',
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "const errorState = m.state('error.default').extends();",
          replacement:
            "const errorState = m.state('error').extends(defaultState);",
        },
        {
          file: UTILS,
          text: "m.state('error.hover').extends(hoverState, errorState);",
          replacement:
            "m.state('error.hover').extends(defaultState, errorState);",
        },
        {
          file: UTILS,
          text: "m.state('error.focus').extends(errorState, focusState);",
          replacement:
            "m.state('error.focus').extends(defaultState, errorState);",
        },
      ],
      expect: {
        fails: [
          row(
            'should draw the mx-text-field outlined outline at its error focus width',
          ),
          row(
            'should draw the mx-multiline-text-field outlined outline at its error focus width',
          ),
        ],
      },
    },
    {
      name: "#164: the resting label takes the placeholder's colour",
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: '  color: var(--_label-text-color);\n  text-wrap: nowrap;',
          replacement:
            '  color: var(--_input-text-placeholder-color);\n  text-wrap: nowrap;',
        },
        {
          file: CSS,
          text: '  .label :has-slotted {\n    translate: 0',
          replacement:
            '  .label :has-slotted {\n    color: var(--_label-text-color);\n    translate: 0',
        },
        {
          file: DISABLED,
          text: '  .label {\n    opacity: var(--_label-text-opacity);',
          replacement:
            '  .label {\n    color: var(--_label-text-color);\n    opacity: var(--_label-text-opacity);',
        },
        {
          file: UTILS,
          text: "    'input-text.suffix.color',",
          replacement:
            "    'input-text.placeholder.color',\n    'input-text.suffix.color',",
        },
      ],
      expect: {
        fails: [
          row(
            'should draw the mx-text-field filled empty label in its error colour (#164)',
          ),
          row(
            'should draw the mx-text-field outlined empty label in its hover colour (#164)',
          ),
          row(
            'should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)',
          ),
        ],
      },
    },
    {
      name: '#163: no state layer',
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: '  background-image: linear-gradient(var(--_state-layer), var(--_state-layer));\n',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          row(
            'should draw the mx-text-field filled state layer in its hover colour (#163)',
          ),
          row(
            'should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)',
          ),
        ],
      },
    },
    {
      name: '#163: a disabled field draws the state layer',
      group: 'mechanism',
      edits: [
        {
          file: DISABLED,
          text: '    background-image: none;',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          row(
            'should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163)',
          ),
          row(
            'should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)',
          ),
        ],
      },
    },
    {
      name: "#162: the populated label's earlier translation",
      group: 'mechanism',
      edits: [
        {
          file: CSS,
          text: '        var(--_container-focus-padding-block) +\n          (\n            var(--_label-text-populated-line-height) +\n              var(--_label-text-populated-scale) *\n              var(--_label-text-line-height)\n          ) /\n          2 - var(--_default-margin-block) - var(--_label-text-line-height)',
          replacement:
            '        -1 * var(--_input-text-line-height) + var(--_container-focus-padding-block)',
        },
      ],
      expect: {
        fails: [
          row(
            'should centre the populated label in its line below the top padding',
          ),
        ],
      },
    },
    {
      name: '#326: the error blocks apply to a disabled field',
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "          error ? pseudoClass('not', ':disabled') : null,\n",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          row(
            'should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326)',
          ),
          row(
            'should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326)',
          ),
          row(
            'should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326)',
          ),
          row(
            'should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)',
          ),
        ],
      },
    },
    {
      name: "#426: the focus state keeps the height's 2px",
      group: 'mechanism',
      edits: [
        {
          file: FILLED,
          text: "      .append('focus', SPECIAL_FILLED_FOCUS_TOKENS)\n",
          replacement: '',
        },
      ],
      expect: {
        fails: [
          row(
            'should draw the mx-text-field filled active indicator at its focus width',
          ),
          row(
            'should draw the mx-multiline-text-field filled active indicator at its error focus width',
          ),
        ],
      },
    },
    {
      name: "#426: the select's height token no longer reaches its indicator",
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "        ? 'active-indicator.thickness'",
          replacement: "        ? 'active-indicator.height'",
        },
      ],
      expect: {
        fails: [
          {
            file: SELECT,
            row: 'should draw the focused active indicator at its set’s height',
          },
        ],
      },
    },
    {
      name: "proof-1: error.focus's block deduplicated against error.default",
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "m.state('error.focus').extends(errorState, focusState);",
          replacement:
            "m.state('error.focus').extends(focusState, errorState);",
        },
      ],
      /*
       * An outlined field in error keeps its error focus colours through
       * #437's guard as well: its hover blocks don't match, and its
       * `error.default` block outranks the filled `error.hover` block.
       */
      expect: { fails: combinedInError('filled') },
    },
    {
      name: 'proof-1 and #437: error.focus deduplicated, and the scoped hover blocks matching a focused field',
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "m.state('error.focus').extends(errorState, focusState);",
          replacement:
            "m.state('error.focus').extends(focusState, errorState);",
        },
        {
          file: UTILS,
          text: "            ? pseudoClass('where', ':not(:focus-within)')",
          replacement: '            ? null',
        },
      ],
      expect: { fails: combinedInError('outlined') },
    },
    {
      name: '#437: a scoped hover block matches a focused field',
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "            ? pseudoClass('where', ':not(:focus-within)')",
          replacement: '            ? null',
        },
      ],
      expect: {
        fails: [
          row(
            'outlined label colour when hovered and focused, in error: false',
          ),
        ],
      },
    },
    {
      name: '#437: no hover block matches a focused field',
      group: 'mechanism',
      edits: [
        {
          file: UTILS,
          text: "          scope && state === 'hover'",
          replacement: "          state === 'hover'",
        },
      ],
      expect: {
        fails: [
          row('state layer when hovered and focused'),
          selectRow('filled select state layer when hovered and focused'),
        ],
      },
    },
  ],
};

export default file;
