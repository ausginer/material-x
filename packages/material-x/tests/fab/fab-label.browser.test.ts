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

type Extended = (typeof FORMS)[number][1][number];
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

function collectNames(node: AccessibilityNode, role: string): string[] {
  return [
    ...(node.role === role ? [node.name] : []),
    ...node.children.flatMap((child) => collectNames(child, role)),
  ];
}

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'accessible name of a FAB that is not extended',
  () => {
    // Chromium also takes bare text in a `display: none` slot into the name,
    // and an element there not, so only the element shows that the label is
    // hidden another way.
    it.each(
      TAGS.flatMap((tag) =>
        LABELS.flatMap(([kind, label]) =>
          FORMS.map(([form, forms]) => ({ tag, kind, label, form, forms })),
        ),
      ),
    )(
      'should be its label, $kind, for $tag $form',
      async ({ tag, label, forms }) => {
        await mount(tag, 'regular', label, forms);

        expect(
          collectNames(
            await commands.readAccessibilityTree('#frame'),
            tag === 'mx-fab' ? 'button' : 'link',
          ),
        ).toEqual(['Create']);
      },
    );
  },
);
