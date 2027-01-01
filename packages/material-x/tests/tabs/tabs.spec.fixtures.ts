import { commands } from 'vitest/browser';
import { pixels } from '../browser.ts';
import { implOf, type TabsKind } from './tabs.fixtures.ts';

/** Values that no token gives, each with where it comes from. */
export const LITERALS = {
  paddingInline: {
    value: 16,
    source:
      'https://m3.material.io/components/tabs/specs, figure specs-7: 16 at the trailing end of each active tab’s content',
    reviewed: '2026-12-11',
    reason: 'no token gives a tab’s inline padding',
  },
  indicatorInset: {
    value: 2,
    source:
      'https://m3.material.io/components/tabs/specs, Measurements: “Primary tab active indicators are inset 2dp on each side”',
    reviewed: '2026-12-11',
    reason: 'no token gives the primary indicator’s inset',
  },
  indicatorMinLength: {
    value: 24,
    source:
      'https://m3.material.io/components/tabs/specs, Measurements: “Active indicator minimum length | 24dp”',
    reviewed: '2026-12-11',
    reason: 'no token gives the primary indicator’s minimum length',
  },
  iconLabelSpace: {
    value: 8,
    source:
      'https://m3.material.io/components/tabs/specs, Measurements: “Padding between inline icon and text | 8dp”',
    reviewed: '2026-12-11',
    reason: 'no token gives the space between an inline icon and the label',
  },
  labelBadgeSpace: {
    value: 4,
    source:
      'https://m3.material.io/components/tabs/specs, Measurements: “Padding between inline text and badge | 4dp”',
    reviewed: '2026-12-11',
    reason: 'no token gives the space between an inline label and the badge',
  },
  badgeOverlap: {
    value: 6,
    source:
      'https://m3.material.io/components/tabs/specs, Measurements: “Overlap of badge on stacked icon | 6dp”',
    reviewed: '2026-12-11',
    reason: 'no token gives a badge’s place on a stacked icon',
  },
  secondaryIndicatorRadius: {
    value: 0,
    source:
      '.plan/tabs-1/tabs-plan.md, The store: “The secondary set has no indicator shape”, and https://m3.material.io/components/tabs/specs, figure specs-7, which draws it square',
    reviewed: '2026-12-11',
    reason: 'the secondary set gives the indicator no shape',
  },
} as const;

export type Variant = 'primary' | 'secondary';

/** The container's attribute for a variant. */
export function variantOption(variant: Variant): 'secondary' | undefined {
  return variant === 'secondary' ? variant : undefined;
}

/** A token of the tab's set that the container gives its tabs. */
export async function resolveTab(
  variant: Variant,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: `tabs.${variant}`,
    state: 'tab',
    tokens,
  });
  return values;
}

/**
 * A tab's height: `token`, a container height of its set, less the thickness of
 * the divider, which has its own room below the tab (`repo:RD-291`).
 */
export async function resolveTabHeight(
  variant: Variant,
  token: 'container.height' | 'icon-and-label.container.height',
): Promise<number> {
  const [tab, divider] = await Promise.all([
    resolveTab(variant, [token]),
    resolveMaterialToken('md.comp.divider.thickness'),
  ]);

  return pixels(tab[token]!) - pixels(divider);
}

/** A token of the tab's set that the container gives its bar. */
export async function resolveBar(
  variant: Variant,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: `tabs.${variant}`,
    state: 'bar',
    tokens,
  });
  return values;
}

/** A Material token that the package names by hand. */
export async function resolveMaterialToken(
  token: string,
): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({
    tokens: [token],
  });
  return values[token]!;
}

/** A slot of a tab's shadow tree: `icon`, `label` or `badge`. */
export function slotOf(
  item: HTMLElement,
  name: 'icon' | 'label' | 'badge',
): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>(`.${name}`)!;
}

/** The inline span of the tab's content: its icon, label and inline badge. */
export function contentSpan(item: HTMLElement): readonly [number, number] {
  const boxes = (['icon', 'label', 'badge'] as const)
    .map((name) => slotOf(item, name).getBoundingClientRect())
    .filter(({ width }) => width > 0);

  return [
    Math.min(...boxes.map(({ left }) => left)),
    Math.max(...boxes.map(({ right }) => right)),
  ];
}

/** The two kinds, each with the container's tag. */
export const KINDS: readonly TabsKind[] = ['tabs', 'link-tabs'];

export { implOf };
