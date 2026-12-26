/**
 * `repo:RD-196` property 8: the roles, names, descriptions and states of an
 * `mx-fab-menu`. The tree rows read Chromium's own tree by CDP, and run in
 * Chromium only. The rows of the elements run in every engine.
 */
import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import { createTooltip } from '../tooltip/tooltip.fixtures.ts';
import {
  CORNER,
  LABELS,
  markup,
  open,
  partsOf,
  render,
  settle,
  type FABMenuParts,
} from './fab-menu.fixtures.ts';

const TEXTS =
  '<p id="name">Message actions</p><p id="description">Acts on the message</p>';

/** A FAB menu that the texts of the page name and describe, in `#wrap`. */
async function renderReferenced(): Promise<FABMenuParts> {
  const menu = markup(
    `aria-labelledby="name" aria-describedby="description" style="${CORNER}"`,
  ).replace('aria-label="Actions" ', '');

  return await render(`${TEXTS}<div id="wrap">${menu}</div>`);
}

async function renderNamed(): Promise<FABMenuParts> {
  return await render(`<div id="wrap">${markup()}</div>`);
}

/** A FAB menu in a tooltip, whose text describes it. */
async function renderInTooltip(): Promise<FABMenuParts> {
  const wrap = document.createElement('div');
  wrap.id = 'wrap';
  document.body.append(wrap);
  const host = await createTooltip(markup(), 'Acts on the message', wrap);

  return partsOf(host.querySelector('mx-fab-menu')!);
}

function findButtons(node: AccessibilityNode): readonly AccessibilityNode[] {
  return [
    ...(node.role === 'button' ? [node] : []),
    ...node.children.flatMap(findButtons),
  ];
}

type Button = Readonly<{
  name: string;
  description: string;
  expanded: unknown;
}>;

/** Every button in the tree. */
async function readButtons(): Promise<readonly Button[]> {
  await nextFrame();

  return findButtons(await commands.readAccessibilityTree('#wrap')).map(
    ({ name, description, properties }) => ({
      name,
      description,
      expanded: properties['expanded'],
    }),
  );
}

const ITEMS: readonly Button[] = LABELS.map((name) => ({
  name,
  description: '',
  expanded: undefined,
}));

describe.runIf(server.browser === 'chromium')(
  'mx-fab-menu accessibility tree',
  () => {
    it.each([
      ['its aria-label', renderNamed, 'Actions', ''],
      [
        'its aria-labelledby and aria-describedby',
        renderReferenced,
        'Message actions',
        'Acts on the message',
      ],
      [
        'its aria-label and the text of a tooltip',
        renderInTooltip,
        'Actions',
        'Acts on the message',
      ],
    ] as const)(
      'should have one button for the FAB menu, collapsed and then expanded, with %s',
      async (_, create, name, description) => {
        const parts = await create();
        const closed = await readButtons();
        await open(parts);

        expect({ closed, opened: await readButtons() }).toEqual({
          closed: [{ name, description, expanded: false }],
          opened: [{ name, description, expanded: true }, ...ITEMS],
        });
      },
    );

    it('should have the collapsed FAB alone while it closes and after', async () => {
      const parts = await renderNamed();
      await open(parts);
      parts.close.click();
      const closing = await readButtons();
      await settle(parts);
      const collapsed = [{ name: 'Actions', description: '', expanded: false }];

      expect([closing, await readButtons()]).toEqual([collapsed, collapsed]);
    });
  },
);

describe('mx-fab-menu accessibility of its elements', () => {
  /** What an assistive technology takes from a button of the FAB menu. */
  const readButton = (button: HTMLElement) => ({
    tag: button.localName,
    label: button.ariaLabel,
    expanded: button.ariaExpanded,
    isReached:
      button.checkVisibility({ visibilityProperty: true }) &&
      !button.closest('[inert]'),
  });
  const read = ({ fab, close }: FABMenuParts) => ({
    fab: readButton(fab),
    close: readButton(close),
  });
  const common = { tag: 'button', label: 'Actions' };

  it('should reach a collapsed FAB while it is closed, and an expanded close button while it is open', async () => {
    const parts = await render();
    const { fab: closed } = read(parts);
    await open(parts);

    expect({ closed, opened: read(parts) }).toEqual({
      closed: { ...common, expanded: 'false', isReached: true },
      opened: {
        fab: { ...common, expanded: 'true', isReached: false },
        close: { ...common, expanded: 'true', isReached: true },
      },
    });
  });

  it('should reach the collapsed FAB alone while it closes', async () => {
    const parts = await render();
    await open(parts);
    parts.close.click();
    // The FAB's native button takes the state after a change of its host's.
    await nextFrame();

    expect(read(parts)).toEqual({
      fab: { ...common, expanded: 'false', isReached: true },
      close: { ...common, expanded: 'true', isReached: false },
    });
  });

  it("should give both buttons the elements of the host's aria-labelledby and aria-describedby", async () => {
    const { fab, close } = await renderReferenced();
    const name = document.querySelector('#name');
    const description = document.querySelector('#description');

    expect(
      [fab, close].map((button) => [
        button.ariaLabelledByElements,
        button.ariaDescribedByElements,
      ]),
    ).toEqual([
      [[name], [description]],
      [[name], [description]],
    ]);
  });

  it('should give no role to the host and the popovers', async () => {
    const { menu, layer, popover } = await render();

    expect([internals(menu).role, menu.role, layer.role, popover.role]).toEqual(
      [null, null, null, null],
    );
  });

  it('should have a native button for each item, with no label but its content', async () => {
    const { buttons } = await render();

    expect(
      buttons.map((button) => [button.localName, button.ariaLabel]),
    ).toEqual(LABELS.map(() => ['button', null]));
  });
});
