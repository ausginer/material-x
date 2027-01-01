/**
 * `mx-link-tabs`' drawing, which is `mx-tabs`' through the same sheets: a
 * row per variant that the link tab and its bar select the same packages.
 */
import { describe, expect, it } from 'vitest';
import { pixels, resolveComputed } from '../browser.ts';
import { readBothForms, type ParityState } from '../link-form-parity.ts';
import { barOf, createTabs, implOf, indicatorOf } from './tabs.fixtures.ts';
import {
  resolveBar,
  resolveTab,
  resolveTabHeight,
  slotOf,
  type Variant,
  variantOption,
} from './tabs.spec.fixtures.ts';

describe.each(['primary', 'secondary'] as const)(
  'mx-link-tabs %s',
  (variant: Variant) => {
    it("should draw the bar, the tab, the label and the indicator from its variant's set", async () => {
      const bar = await resolveBar(variant, ['container.color']);
      const tab = await resolveTab(variant, [
        'active.label-text.color',
        'active-indicator.height',
        'active-indicator.color',
      ]);
      const tabHeight = await resolveTabHeight(variant, 'container.height');
      const { tabs, items } = await createTabs({
        kind: 'link-tabs',
        variant: variantOption(variant),
        selected: 0,
      });
      const indicator = indicatorOf(items[0]!);

      expect([
        getComputedStyle(barOf(tabs)).backgroundColor,
        implOf(items[0]!).getBoundingClientRect().height,
        getComputedStyle(slotOf(items[0]!, 'label')).color,
        indicator.getBoundingClientRect().height,
        getComputedStyle(indicator).backgroundColor,
      ]).toEqual([
        resolveComputed('background-color', String(bar['container.color'])),
        tabHeight,
        resolveComputed('color', String(tab['active.label-text.color'])),
        pixels(tab['active-indicator.height']!),
        resolveComputed(
          'background-color',
          String(tab['active-indicator.color']),
        ),
      ]);
    });

    it('should render --md-tabs-container-color on its bar', async () => {
      const { tabs } = await createTabs({
        kind: 'link-tabs',
        variant: variantOption(variant),
      });
      tabs.style.setProperty('--md-tabs-container-color', 'rgb(1, 2, 3)');

      expect(getComputedStyle(barOf(tabs)).backgroundColor).toBe(
        'rgb(1, 2, 3)',
      );
    });
  },
);

const CONTENT =
  '<mx-icon slot="icon" aria-hidden="true">check</mx-icon>Flights';
const STATES: readonly ParityState[] = ['rest', 'hovered', 'focused'];

describe('mx-link-tab drawing', () => {
  describe.each([
    {},
    { variant: 'secondary' },
    { layout: 'scrollable' },
  ] as ReadonlyArray<Readonly<Record<string, string>>>)(
    'in a container with %o',
    (container) => {
      it.each(
        (
          [{}, { selected: '' }] as ReadonlyArray<
            Readonly<Record<string, string>>
          >
        ).flatMap((attributes) =>
          STATES.map((state) => [attributes, state] as const),
        ),
      )(
        "should draw mx-tab's values with %o, %s",
        async (attributes, state) => {
          const [button, link] = await readBothForms(
            ['mx-tab', 'mx-link-tab'],
            attributes,
            CONTENT,
            state,
            (form, index) => {
              const tabs = document.createElement(
                index === 0 ? 'mx-tabs' : 'mx-link-tabs',
              );

              for (const [name, value] of Object.entries(container)) {
                tabs.setAttribute(name, value);
              }

              tabs.append(form);
              return tabs;
            },
          );

          expect(link).toEqual(button);
        },
      );
    },
  );
});
