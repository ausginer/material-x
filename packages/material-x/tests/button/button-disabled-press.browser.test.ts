import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import {
  createDisabledFixture,
  describeDisabledLinkFocus,
  describeDisabledPress,
  DISABLED_PRESS_HREF,
  type DisabledPressCase,
  type DisabledSource,
} from '../support/disabled-press.ts';

// #167: a press on a disabled button reaches only the button, dispatches no
// click and changes nothing that it shows. #166: a disabled link button takes
// no focus from a press or from `focus()`.

const ELEMENTS = [
  ['mx-button', '<mx-button>Label</mx-button>'],
  [
    'mx-link-button',
    `<mx-link-button href="${DISABLED_PRESS_HREF}">Label</mx-link-button>`,
  ],
  ['mx-icon-button', '<mx-icon-button aria-label="Add">+</mx-icon-button>'],
  ['mx-switch-button', '<mx-switch-button>Label</mx-switch-button>'],
  [
    'mx-switch-icon-button',
    '<mx-switch-icon-button aria-label="Add">+</mx-switch-icon-button>',
  ],
] as const;

const SOURCES: readonly DisabledSource[] = [
  null,
  'mx-button-group',
  'mx-connected-button-group',
];

function describeSource(source: DisabledSource): string {
  return source == null ? 'by its own disabled' : `in a disabled ${source}`;
}

function createCase(
  tag: string,
  html: string,
  source: DisabledSource,
): DisabledPressCase {
  return {
    name: `${tag} ${describeSource(source)}`,
    create: async () => await createDisabledFixture(html, tag, source),
  };
}

const SPLIT_BUTTON_HTML =
  '<mx-split-button secondarylabel="More">Label</mx-split-button>';

function createSplitButtonCase(
  partTag: 'mx-button' | 'mx-icon-button',
): DisabledPressCase {
  return {
    name: `mx-split-button by its own disabled, at its ${partTag} part`,
    create: async () =>
      await createDisabledFixture(
        SPLIT_BUTTON_HTML,
        'mx-split-button',
        null,
        (element) => {
          const root = element.shadowRoot!;
          return [
            [
              root.querySelector<HTMLElement>('mx-button')!,
              root.querySelector<HTMLElement>('mx-icon-button')!,
            ],
            root.querySelector<HTMLElement>(partTag)!,
          ];
        },
      ),
  };
}

const CONNECTED_GROUP_OF_THREE_HTML =
  '<mx-button>A</mx-button><mx-button>B</mx-button><mx-button>C</mx-button>';

// A member that is alone in a connected group has no inner corner, so only a
// member beside another shows the pressed inner corners.
function createConnectedMemberCase(
  position: 'first' | 'middle',
): DisabledPressCase {
  return {
    name: `mx-button, the ${position} of three in a disabled mx-connected-button-group`,
    create: async () =>
      await createDisabledFixture(
        CONNECTED_GROUP_OF_THREE_HTML,
        position === 'first'
          ? 'mx-button:first-child'
          : 'mx-button:nth-child(2)',
        'mx-connected-button-group',
        (element) => [
          [
            ...element.parentElement!.querySelectorAll<HTMLElement>(
              'mx-button',
            ),
          ],
          element,
        ],
      ),
  };
}

const BUTTON_CASES: readonly DisabledPressCase[] = SOURCES.flatMap((source) =>
  ELEMENTS.map(([tag, html]) => createCase(tag, html, source)),
);

describeDisabledPress([
  ...BUTTON_CASES,
  createSplitButtonCase('mx-button'),
  createSplitButtonCase('mx-icon-button'),
  createConnectedMemberCase('first'),
  createConnectedMemberCase('middle'),
]);

describeDisabledLinkFocus(
  BUTTON_CASES.filter(({ name }) => name.startsWith('mx-link-button ')),
);
