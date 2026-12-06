import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { nextFrame } from '../browser.ts';
import {
  createDisabledFixture,
  describeDisabledLinkFocus,
  describeDisabledPress,
  DISABLED_PRESS_HREF,
  type DisabledPressCase,
  type DisabledSource,
} from '../support/disabled-press.ts';

// #167: a press on a disabled button reaches only the button, dispatches no
// click and changes nothing that it shows. #166: a disabled link button or
// link icon button takes no focus from a press or from `focus()`.

const ELEMENTS = [
  ['mx-button', '<mx-button>Label</mx-button>'],
  [
    'mx-link-button',
    `<mx-link-button href="${DISABLED_PRESS_HREF}">Label</mx-link-button>`,
  ],
  ['mx-icon-button', '<mx-icon-button aria-label="Add">+</mx-icon-button>'],
  [
    'mx-link-icon-button',
    `<mx-link-icon-button href="${DISABLED_PRESS_HREF}" aria-label="Add">+</mx-link-icon-button>`,
  ],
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

const CONSUMER_INNER_CORNER = '12px';

// A member that is alone in a connected group has no inner corner, so only a
// member beside another shows the pressed inner corners. The group's own inner
// corner and a consumer's `--md-button-group-inner-corner-size` reach the
// pressed member by different rules, so each is read.
function createConnectedMemberCase(
  position: 'first' | 'middle',
  innerCorner: string | null,
): DisabledPressCase {
  const corner =
    innerCorner == null ? "the group's" : `a consumer's ${innerCorner}`;

  return {
    name: `${position} mx-button of three, ${corner} inner corner, in a disabled mx-connected-button-group`,
    create: async () => {
      const fixture = await createDisabledFixture(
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
      );

      if (innerCorner != null) {
        fixture.element.parentElement!.style.setProperty(
          '--md-button-group-inner-corner-size',
          innerCorner,
        );
        await nextFrame();
      }

      return fixture;
    },
  };
}

const BUTTON_CASES: readonly DisabledPressCase[] = SOURCES.flatMap((source) =>
  ELEMENTS.map(([tag, html]) => createCase(tag, html, source)),
);

describeDisabledPress([
  ...BUTTON_CASES,
  createSplitButtonCase('mx-button'),
  createSplitButtonCase('mx-icon-button'),
  createConnectedMemberCase('first', null),
  createConnectedMemberCase('middle', null),
  createConnectedMemberCase('first', CONSUMER_INNER_CORNER),
  createConnectedMemberCase('middle', CONSUMER_INNER_CORNER),
]);

describeDisabledLinkFocus(
  BUTTON_CASES.filter(({ name }) => name.startsWith('mx-link-')),
);
