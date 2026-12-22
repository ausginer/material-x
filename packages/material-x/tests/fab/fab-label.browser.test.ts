/**
 * #914: a FAB that isn't extended draws its icon alone, whatever its default
 * slot holds, and the slot's content still names it.
 */
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import { capture, nextFrame } from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

const TAGS = ['mx-fab', 'mx-link-fab'] as const;
const SIZES = ['regular', 'medium', 'large'] as const;
const LABELS = [
  ['text', 'Create'],
  ['an element', '<span>Create</span>'],
] as const;

/** The ways to a FAB that isn't extended: its `extended` values, in order. */
const FORMS = [
  ['with extended="none"', ['none']],
  ['without extended', [null]],
  ['after a change from open to none', ['open', 'none']],
] as const;

type Extended = (typeof FORMS)[number][1][number] | 'closed';
type FAB = Readonly<{
  frame: HTMLElement;
  box: HTMLElement;
  icon: HTMLElement;
}>;

/**
 * A FAB in a frame larger than an open one, with a square icon that needs no
 * font. It unfolds at once, so a row reads the final geometry.
 */
async function mount(
  tag: (typeof TAGS)[number],
  size: (typeof SIZES)[number],
  label: string,
  forms: readonly Extended[],
): Promise<FAB> {
  const frame = document.createElement('div');
  frame.id = 'frame';
  frame.style.cssText =
    'position: fixed; inset: 20px auto auto 20px; inline-size: 320px; block-size: 140px; background: white;';
  const fab = document.createElement(tag);
  fab.setAttribute('size', size);
  fab.style.setProperty('--md-fab-unfold-duration', '0s');

  if (tag === 'mx-link-fab') {
    fab.setAttribute('href', '#');
  }

  fab.innerHTML = `<span slot="icon" style="display: inline-block; inline-size: 1em; block-size: 1em; background: currentcolor"></span>${label}`;
  frame.append(fab);
  document.body.append(frame);

  for (const extended of forms) {
    fab.extended = extended;
    // oxlint-disable-next-line no-await-in-loop -- each form is drawn in turn
    await nextFrame();
  }

  return {
    frame,
    box: fab.shadowRoot!.querySelector<HTMLElement>('.host')!,
    icon: fab.querySelector<HTMLElement>('[slot="icon"]')!,
  };
}

/** What `read` gives for the FAB with `label`, and with an empty slot. */
async function readBoth<T>(
  tag: (typeof TAGS)[number],
  size: (typeof SIZES)[number],
  label: string,
  forms: readonly Extended[],
  read: (fab: FAB) => T,
): Promise<readonly [labelled: Awaited<T>, empty: Awaited<T>]> {
  const labelled = await mount(tag, size, label, forms);
  const first = await read(labelled);
  labelled.frame.remove();

  return [first, await read(await mount(tag, size, '', forms))];
}

const CASES = TAGS.flatMap((tag) =>
  SIZES.flatMap((size) =>
    LABELS.flatMap(([kind, label]) =>
      FORMS.map(([form, forms]) => ({ tag, size, kind, label, form, forms })),
    ),
  ),
);

describe.each(CASES)(
  '$size $tag $form, with $kind in its default slot',
  ({ tag, size, label, forms }) => {
    it('should have the container that it has with an empty slot', async () => {
      const [labelled, empty] = await readBoth(
        tag,
        size,
        label,
        forms,
        ({ box }) => box.getBoundingClientRect().toJSON() as unknown,
      );

      expect(labelled).toEqual(empty);
    });

    it('should have its icon where it is with an empty slot', async () => {
      const [labelled, empty] = await readBoth(
        tag,
        size,
        label,
        forms,
        ({ icon }) => icon.getBoundingClientRect().toJSON() as unknown,
      );

      expect(labelled).toEqual(empty);
    });

    it('should paint nothing of the label', async () => {
      const [labelled, empty] = await readBoth(
        tag,
        size,
        label,
        forms,
        async ({ frame }) => await capture(frame),
      );
      const differing = labelled.data.filter(
        (channel, index) => channel !== empty.data[index],
      );

      expect([labelled.width, labelled.height, differing.length]).toEqual([
        empty.width,
        empty.height,
        0,
      ]);
    });
  },
);

/** The labels whose names are read, with the name that a closed FAB has. */
const NAMED_LABELS = [
  ...LABELS.map(([kind, label]) => [kind, label, 'Create'] as const),
  ['text and an element', 'Create <b>file</b>', 'Create file'],
  ['two elements', '<b>Create</b> <span>file</span>', 'Create file'],
] as const;

type Accessibility = Readonly<{ role: string; name: string }>;

function collectByRole(node: AccessibilityNode, role: string): Accessibility[] {
  return [
    ...(node.role === role ? [{ role, name: node.name }] : []),
    ...node.children.flatMap((child) => collectByRole(child, role)),
  ];
}

/** Every button or link that the engine exposes for the mounted FAB. */
async function readAccessibility(
  tag: (typeof TAGS)[number],
  role: string,
): Promise<readonly Accessibility[]> {
  if (server.browser === 'webkit') {
    const exposed = await commands.readWebKitAccessibility(tag, '.host');

    return exposed ? [exposed] : [];
  }

  return collectByRole(await commands.readAccessibilityTree('#frame'), role);
}

// Firefox exposes no accessibility name to the test.
describe.runIf(server.browser === 'chromium' || server.browser === 'webkit')(
  'accessible name of a FAB that draws its icon alone',
  () => {
    // Chromium also takes bare text in a `display: none` slot into the name,
    // and an element there not, so there only a label with an element shows
    // that it is hidden another way. WebKit takes neither. Only WebKit's name loses a
    // space between two text runs where the label breaks into lines.
    it.each(
      TAGS.flatMap((tag) =>
        NAMED_LABELS.flatMap(([kind, label, name]) =>
          [...FORMS, ['when closed', ['closed']] as const].map(
            ([form, forms]) => ({ tag, kind, label, name, form, forms }),
          ),
        ),
      ),
    )(
      'should be its label, $kind, for $tag $form',
      async ({ tag, label, name, forms }) => {
        await mount(tag, 'regular', label, forms);
        const role = tag === 'mx-fab' ? 'button' : 'link';

        expect(await readAccessibility(tag, role)).toEqual([{ role, name }]);
      },
    );
  },
);
