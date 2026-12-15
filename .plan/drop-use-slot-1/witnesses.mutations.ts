/**
 * The witnesses of #739 (`repo:RD-176`), rows W-1 to W-5 and W-9 to W-11 of
 * `drop-use-slot-plan.md` and the ripple's check that the owner added to
 * W-5. Each mutation removes one mechanism at the unit's head. A listener
 * "tied to the connection" is added at each connection and removed at the
 * disconnection, as `useEvents` and `useSlot`'s callers did before. Run with
 * `@ydinjs/mutator`.
 */
import type { Edit, MutationFile, Selector } from '@ydinjs/mutator';

const MX = 'packages/material-x';
const CORE = 'packages/core';

const ROVING = `${CORE}/src/controllers/useRovingTabindex.ts`;
const CLICK = `${CORE}/src/controllers/useClickActivation.ts`;
const FORM = `${CORE}/src/controllers/useFormActivation.ts`;
const CHECKABLE = `${MX}/src/core/elements/CheckableCore.ts`;
const TEXT_FIELD = `${MX}/src/text-field/TextFieldCore.ts`;
const LIST_ITEM = `${MX}/src/list/ListItemCore.ts`;
const HAS_SLOTTED = `${MX}/src/core/polyfills/has-slotted.ts`;

const CORE_ROVING_TESTS = `${CORE}/tests/controllers/useRovingTabindex.browser.test.ts`;
const CORE_CLICK_TESTS = `${CORE}/tests/controllers/useClickActivation.browser.test.ts`;
const CORE_FORM_TESTS = `${CORE}/tests/controllers/useFormActivation.browser.test.ts`;
const SLOTTED = `${MX}/tests/slotted-content.browser.test.ts`;
const CHECKBOX = `${MX}/tests/checkbox/checkbox.browser.test.ts`;
const SWITCH = `${MX}/tests/button/SwitchCore.browser.test.ts`;
const CHIP = `${MX}/tests/chip/chip.browser.test.ts`;
const BUTTON = `${MX}/tests/button/button.browser.test.ts`;
const SELECT = `${MX}/tests/select/select.browser.test.ts`;
const RICH_TOOLTIP = `${MX}/tests/tooltip/rich-tooltip.browser.test.ts`;

const rows = (file: string, ...names: readonly string[]): Selector[] =>
  names.map((row) => ({ file, row }));

/** The start of a call that adds a listener tied to `host`'s connection. */
const tied = (host: string): string =>
  `((t, type, fn, o) => { let c = new AbortController(); tieToConnection(${host}, { connected() { t.addEventListener(type, fn, { ...o, signal: c.signal }); }, disconnected() { c.abort(); c = new AbortController(); } }); })(`;

/** Ties the listener that `call` adds, `target.addEventListener(`, to the connection. */
const tie = (file: string, call: string, host: string): Edit => {
  const target = call.slice(0, call.indexOf('.addEventListener('));
  const rest = call.slice(
    call.indexOf('.addEventListener(') + '.addEventListener('.length,
  );
  return { file, text: call, replacement: `${tied(host)}${target}, ${rest}` };
};

/** Imports `use` as `tieToConnection` after `line` of `file`. */
const importUse = (file: string, line: string, from: string): Edit => ({
  file,
  text: line,
  replacement: `${line}\nimport { use as tieToConnection } from '${from}';`,
});

const MX_ELEMENT = '@ydinjs/core/element.js';

const file: MutationFile = {
  runs: [
    {
      dir: CORE,
      tests: [
        'tests/controllers/useRovingTabindex.browser.test.ts',
        'tests/controllers/useFormActivation.browser.test.ts',
        'tests/controllers/useClickActivation.browser.test.ts',
      ],
    },
    {
      dir: MX,
      tests: [
        'tests/slotted-content.browser.test.ts',
        'tests/checkbox/checkbox.browser.test.ts',
        'tests/button/SwitchCore.browser.test.ts',
        'tests/chip/chip.browser.test.ts',
        'tests/button/button.browser.test.ts',
        'tests/select/select.browser.test.ts',
        'tests/tooltip/rich-tooltip.browser.test.ts',
      ],
    },
  ],
  engines: ['chromium'],
  mutations: [
    {
      name: "W-1: useRovingTabindex's slotchange listener tied to the connection",
      group: 'mechanism',
      edits: [
        importUse(
          ROVING,
          "import { useConnected } from './useConnected.ts';",
          '../element.ts',
        ),
        tie(
          ROVING,
          "slot.addEventListener('slotchange', () => {\n    assigned = slot.assignedNodes();",
          'host',
        ),
      ],
      expect: {
        fails: [
          ...rows(
            CORE_ROVING_TESTS,
            'should choose the tab stop in a host that was built while out',
          ),
          ...rows(
            CORE_ROVING_TESTS,
            'cloned before the first connect',
            'cloned while the host is out',
          ),
          // The group's other three tab-stop rows expect its first button,
          // which Tab reaches whether or not the controller read the slot.
          ...rows(
            SLOTTED,
            // Vitest cuts the interpolated name short.
            'first button is remo… should have one tab stop when the content changes while it is out of the document',
          ),
        ],
      },
    },
    {
      name: "W-1: TextFieldCore's slotchange listeners tied to the connection",
      group: 'mechanism',
      edits: [
        importUse(
          TEXT_FIELD,
          "import { useARIA } from '@ydinjs/core/controllers/useARIA.js';",
          MX_ELEMENT,
        ),
        tie(
          TEXT_FIELD,
          "slot.addEventListener('slotchange', () => {\n        if (host.getAttribute(attr) == null) {",
          'host',
        ),
      ],
      expect: {
        fails: rows(
          SLOTTED,
          'should name the control when the label',
          'should describe the control when the content',
        ),
      },
    },
    {
      name: "W-1: ListItemCore's lead slotchange listener tied to the connection",
      group: 'mechanism',
      edits: [
        importUse(
          LIST_ITEM,
          "import { toggleState } from '@ydinjs/core/utils/DOM.js';",
          MX_ELEMENT,
        ),
        tie(LIST_ITEM, "lead.addEventListener('slotchange', () => {", 'host'),
      ],
      expect: {
        fails: rows(
          SLOTTED,
          'should give the item its height and no leading space',
        ),
      },
    },
    {
      name: "W-1: useHasSlottedPolyfill's slotchange listeners tied to the connection",
      group: 'mechanism',
      edits: [
        importUse(
          HAS_SLOTTED,
          "import { toggleState } from '@ydinjs/core/utils/DOM.js';",
          MX_ELEMENT,
        ),
        tie(HAS_SLOTTED, "slot.addEventListener('slotchange', () => {", 'host'),
      ],
      expect: { fails: rows(SLOTTED, 'should be shown when the content') },
    },
    {
      name: "W-2: useCheckableBehavior's host listeners tied to the connection",
      group: 'mechanism',
      edits: [
        importUse(
          CHECKABLE,
          "import { Bool } from '@ydinjs/core/attribute.js';",
          MX_ELEMENT,
        ),
        tie(CHECKABLE, "host.addEventListener('keydown', (event) => {", 'host'),
        tie(CHECKABLE, "host.addEventListener('keyup', (event) => {", 'host'),
        tie(CHECKABLE, "host.addEventListener('blur', releaseSpace);", 'host'),
        tie(CHECKABLE, "host.addEventListener(\n    'click',", 'host'),
      ],
      expect: {
        fails: rows(
          CHECKBOX,
          'should give a capture listener added before the first connection one click for each click()',
          'should give a capture listener added before a move one click for each click()',
        ),
      },
    },
    {
      name: 'W-3: useFormActivation submits in a click listener on the host, tied to the connection',
      group: 'mechanism',
      edits: [
        importUse(
          FORM,
          "import type { Typeable } from '../traits/typeable.ts';",
          '../element.ts',
        ),
        {
          file: FORM,
          text: "target.addEventListener('command', () => {\n    const { form } = innards;",
          replacement: `${tied('host')}host, 'click', (event) => {\n    if (event.defaultPrevented) { return; }\n    const { form } = innards;`,
        },
      ],
      expect: {
        fails: [
          ...rows(
            CORE_FORM_TESTS,
            "should not submit the form for a host's click that a listener added after the connection cancelled",
            "should not submit the form for a button's click that a listener added after the connection cancelled",
            'should not submit the form for a click that a listener added after a move cancelled',
          ),
          ...rows(
            BUTTON,
            'should not submit the form for a click that a listener added after the connection cancelled',
          ),
        ],
      },
    },
    {
      name: "W-3: useFormActivation's submit listener lives for one submit event",
      group: 'mechanism',
      edits: [
        {
          file: FORM,
          text: '{ capture: true, signal: controller.signal }',
          replacement: '{ once: true, capture: true }',
        },
      ],
      expect: {
        fails: rows(
          CORE_FORM_TESTS,
          "should name another button as the submitter of the form's next submission after a refused one",
        ),
      },
    },
    {
      name: "W-4: useCheckableBehavior's command fires input and change while out",
      group: 'engine',
      edits: [
        {
          file: CHECKABLE,
          text: 'if (host.isConnected && (firesWhenChecked || !host.checked)) {',
          replacement: 'if (firesWhenChecked || !host.checked) {',
        },
      ],
      expect: {
        fails: rows(
          CHECKBOX,
          'mx-checkbox out of the document should fire one click and no input or change',
        ),
      },
    },
    {
      name: "W-4: useSwitchBehavior's command fires input and change while out",
      group: 'engine',
      edits: [
        {
          file: `${MX}/src/button/SwitchCore.ts`,
          text: "target.addEventListener('command', () => {\n    if (!host.isConnected) {\n      return;\n    }\n",
          replacement: "target.addEventListener('command', () => {\n",
        },
      ],
      expect: {
        fails: rows(
          SWITCH,
          'mx-switch-button out of the document should fire one click and no input or change',
        ),
      },
    },
    {
      name: "W-4: mx-filter-chip's command fires input and change while out",
      group: 'engine',
      edits: [
        {
          file: `${MX}/src/chip/filter-chip.ts`,
          text: "target.addEventListener('command', () => {\n      if (!this.isConnected) {\n        return;\n      }\n",
          replacement: "target.addEventListener('command', () => {\n",
        },
      ],
      expect: {
        fails: rows(
          CHIP,
          'mx-filter-chip out of the document should fire one click and no input or change',
        ),
      },
    },
    {
      name: 'W-4: useFormActivation submits and resets while out',
      group: 'engine',
      edits: [
        {
          file: FORM,
          text: 'if (!form || !host.isConnected) {',
          replacement: 'if (!form) {',
        },
      ],
      expect: {
        fails: rows(
          BUTTON,
          "should leave the form's values at a click() of type reset while out of the document",
        ),
      },
    },
    {
      name: 'W-5: mx-select opens its menu while out',
      group: 'mechanism',
      edits: [
        {
          file: `${MX}/src/select/select.ts`,
          text: '        this.isConnected &&\n',
          replacement: '',
        },
      ],
      expect: {
        fails: rows(
          SELECT,
          "should report no error at a click() of its label's element",
        ),
      },
    },
    {
      name: 'W-5: the tooltip shows while out',
      group: 'mechanism',
      edits: [
        {
          file: `${MX}/src/tooltip/useTooltipBehavior.ts`,
          text: '} else if (host.isConnected) {\n        show();',
          replacement: '} else {\n        show();',
        },
      ],
      expect: {
        fails: rows(
          RICH_TOOLTIP,
          'should report no error at a click() of its anchor',
        ),
      },
    },
    {
      name: 'W-5: the ripple starts while out',
      group: 'mechanism',
      edits: [
        {
          file: `${MX}/src/core/animations/ripple/ripple.ts`,
          text: '      !host.isConnected ||\n',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          ...rows(
            BUTTON,
            'mx-button out of the document should report no error at a click()',
            'mx-icon-button out of the document should report no error at a click()',
          ),
          ...rows(
            CHECKBOX,
            'mx-checkbox out of the document should report no error at a click()',
          ),
          ...rows(
            SWITCH,
            'mx-switch-button out of the document should report no error at a click()',
          ),
          ...rows(
            CHIP,
            'mx-filter-chip out of the document should report no error at a click()',
          ),
          ...rows(
            RICH_TOOLTIP,
            'should report no error at a click() of its anchor',
          ),
        ],
      },
    },
    ...(['button', 'icon-button'] as const).map((name) => ({
      name: `W-9, W-11: mx-${name} doesn't call useClickActivation`,
      group: 'mechanism' as const,
      edits: [
        {
          file: `${MX}/src/button/${name}.ts`,
          text: '    useClickActivation(this, target);\n',
          replacement: '',
        },
      ],
      expect: {
        fails: rows(
          BUTTON,
          `mx-${name} at its host's click() should give a capture listener above the host two clicks`,
          `mx-${name} at its host's click() should fire no click and submit nothing while its group disables it`,
        ),
      },
    })),
    {
      name: 'W-10: useClickActivation replaces a cancelled click',
      group: 'mechanism',
      edits: [
        {
          file: CLICK,
          text: ' || event.defaultPrevented',
          replacement: '',
        },
      ],
      expect: {
        fails: [
          ...rows(
            CORE_CLICK_TESTS,
            'should leave a click on the host that a listener above it cancelled alone',
          ),
          ...rows(
            BUTTON,
            'should not submit the form for a click that a listener above the host cancelled',
          ),
        ],
      },
    },
  ],
};

export default file;
