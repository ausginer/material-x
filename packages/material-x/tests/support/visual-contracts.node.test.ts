import { t } from '@ydinjs/tproc/index.js';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  resolveMaterialTokens,
  resolveTokenContract,
} from './visual-contracts.node.ts';

describe('resolveTokenContract', () => {
  // The registry is loaded lazily; its first resolution pays the one-time tproc
  // transform + DB load, which can exceed the default per-test timeout. Warm it
  // once so the individual assertions stay fast and deterministic.
  beforeAll(async () => {
    await resolveTokenContract({
      contract: 'button.size.small',
      state: 'default',
      tokens: ['container.height'],
    });
  }, 120_000);

  it('should return requested values with diagnostic metadata', async () => {
    const result = await resolveTokenContract({
      contract: 'button.size.small',
      state: 'default',
      tokens: ['container.height'],
    });

    expect(result).toEqual({
      profile: 'expressive-web',
      contract: 'button.size.small',
      state: 'default',
      values: { 'container.height': expect.any(String) },
    });
  });

  it('should resolve a colour-variant contract', async () => {
    const result = await resolveTokenContract({
      contract: 'button.color.elevated',
      state: 'default',
      tokens: ['container.elevation'],
    });

    expect(result.values['container.elevation']).toBe('1');
  });

  it.each([
    ['xsmall', '8px'],
    ['small', '12px'],
    ['medium', '12px'],
    ['large', '20px'],
    ['xlarge', '20px'],
  ])(
    "should resolve the %s split button's hovered inner corner",
    async (size, corner) => {
      const result = await resolveTokenContract({
        contract: `split-button.${size}`,
        state: 'hovered',
        tokens: ['inner-corner.corner-size'],
      });

      expect(result.values['inner-corner.corner-size']).toBe(corner);
    },
  );

  it("should resolve the navigation bar's state layer opacities for any item", async () => {
    const result = await resolveTokenContract({
      contract: 'navigation-bar',
      state: 'item',
      tokens: [
        'item.hovered.state-layer.opacity',
        'item.focused.state-layer.opacity',
        'item.pressed.state-layer.opacity',
      ],
    });

    expect(result.values).toEqual({
      'item.hovered.state-layer.opacity': '0.08',
      'item.focused.state-layer.opacity': '0.1',
      'item.pressed.state-layer.opacity': '0.1',
    });
  });

  it("should leave the navigation bar's elevation out", async () => {
    await expect(
      resolveTokenContract({
        contract: 'navigation-bar',
        state: 'default',
        tokens: ['container.elevation'],
      }),
    ).rejects.toThrow('Missing token "container.elevation"');
  });

  it.each([
    ['vertical', '32px'],
    ['horizontal', '40px'],
  ])(
    "should resolve the navigation bar's %s item set",
    async (layout, height) => {
      const result = await resolveTokenContract({
        contract: `navigation-bar.item.${layout}`,
        state: 'default',
        tokens: ['active-indicator.height'],
      });

      expect(result.values['active-indicator.height']).toBe(height);
    },
  );

  it.each([
    ['hovered', '0.08'],
    ['pressed', '0.1'],
  ])(
    "should resolve the search bar's %s state layer opacity",
    async (state, opacity) => {
      const result = await resolveTokenContract({
        contract: 'search-bar',
        state,
        tokens: ['state-layer.opacity'],
      });

      expect(result.values['state-layer.opacity']).toBe(opacity);
    },
  );

  it.each(['search-bar', 'search-view'])(
    "should leave the %s's elevation out",
    async (contract) => {
      await expect(
        resolveTokenContract({
          contract,
          state: 'default',
          tokens: ['container.elevation'],
        }),
      ).rejects.toThrow('Missing token "container.elevation"');
    },
  );

  it("should resolve the search view's full-screen header height", async () => {
    const result = await resolveTokenContract({
      contract: 'search-view',
      state: 'default',
      tokens: ['full-screen.header.container.height'],
    });

    expect(result.values['full-screen.header.container.height']).toBe('72px');
  });

  it.each([
    ['dialog', 'container.elevation', '6'],
    ['full-screen-dialog', 'header.container.height', '56px'],
    ['bottom-sheet', 'drag-handle.width', '32px'],
    ['date-picker.modal', 'header.container.height', '120px'],
    ['date-picker.modal.input', 'input.container.width', '328px'],
    ['time-picker.inline', 'scroll-field.container.width', '100px'],
    ['time-picker.modal', 'modal.period-selector.width', '56px'],
    ['time-picker.toggle', 'container.shape', '16px'],
    ['time-picker.support', 'supporting-text.padding.horizontal', '16px'],
    ['fab-menu', 'close-button.between-space', '8px'],
    [
      'fab-menu.close-button.primary',
      'close-button.container.color',
      'var(--md-sys-color-primary, #4C662B)',
    ],
    [
      'fab-menu.item.secondary',
      'fab-menu-item.container.color',
      'var(--md-sys-color-secondary-container, #DCE7C8)',
    ],
    ['side-sheet', 'container.width', '256px'],
    ['plain-tooltip', 'gap.trigger-tooltip', '4px'],
    ['rich-tooltip', 'container.elevation', '3'],
    ['snackbar', 'with-two-lines.container.height', '68px'],
  ])("should resolve the %s's %s", async (contract, token, value) => {
    const result = await resolveTokenContract({
      contract,
      state: 'default',
      tokens: [token],
    });

    expect(result.values[token]).toBe(value);
  });

  it.each([
    ['tabs.primary', 'tab', 'icon-and-label.container.height', '64px'],
    ['tabs.primary', 'tab', 'active-indicator.height', '3px'],
    ['tabs.secondary', 'tab', 'active-indicator.height', '2px'],
    [
      'tabs.primary',
      'bar',
      'container.color',
      'var(--md-sys-color-surface, #F9FAEF)',
    ],
    ['tabs.divider', 'bar', 'divider.thickness', '1px'],
  ])(
    "should resolve the %s package's %s %s",
    async (contract, state, token, value) => {
      const result = await resolveTokenContract({
        contract,
        state,
        tokens: [token],
      });

      expect(result.values[token]).toBe(value);
    },
  );

  it.each(['tabs.primary', 'tabs.secondary'])(
    "should leave the %s package's deprecated divider out",
    async (contract) => {
      await expect(
        resolveTokenContract({
          contract,
          state: 'tab',
          tokens: ['divider.color'],
        }),
      ).rejects.toThrow('Missing token "divider.color"');
    },
  );

  it("should resolve the navigation rail's state layer opacities for any item", async () => {
    const result = await resolveTokenContract({
      contract: 'navigation-rail',
      state: 'item',
      tokens: [
        'item.hovered.state-layer.opacity',
        'item.focused.state-layer.opacity',
        'item.pressed.state-layer.opacity',
      ],
    });

    expect(result.values).toEqual({
      'item.hovered.state-layer.opacity': '0.08',
      'item.focused.state-layer.opacity': '0.1',
      'item.pressed.state-layer.opacity': '0.1',
    });
  });

  it.each(['collapsed', 'expanded'])(
    "should leave the %s navigation rail's elevation out",
    async (rail) => {
      await expect(
        resolveTokenContract({
          contract: `navigation-rail.${rail}`,
          state: 'default',
          tokens: ['container.elevation'],
        }),
      ).rejects.toThrow('Missing token "container.elevation"');
    },
  );

  it.each([
    ['collapsed', 'container.width', '96px'],
    ['expanded', 'container.width.minimum', '220px'],
    ['collapsed', 'container.width.maximum', '360px'],
  ])(
    "should resolve the %s navigation rail's %s",
    async (rail, token, width) => {
      const result = await resolveTokenContract({
        contract: `navigation-rail.${rail}`,
        state: 'default',
        tokens: [token],
      });

      expect(result.values[token]).toBe(width);
    },
  );

  it.each([
    ['vertical', '32px', '4px'],
    ['horizontal', '56px', '8px'],
  ])(
    "should resolve the navigation rail's %s item set under the item's names",
    async (layout, height, space) => {
      const result = await resolveTokenContract({
        contract: `navigation-rail.item.${layout}`,
        state: 'default',
        tokens: [
          'active-indicator.height',
          'active-indicator.icon-label-space',
        ],
      });

      expect(result.values).toEqual({
        'active-indicator.height': height,
        'active-indicator.icon-label-space': space,
      });
    },
  );

  it("should give the navigation rail's item vertical space as the item's between space", async () => {
    const result = await resolveTokenContract({
      contract: 'navigation-rail.item',
      state: 'item',
      tokens: ['container.between-space', 'item.container.height'],
    });

    expect(result.values).toEqual({
      'container.between-space': '6px',
      'item.container.height': '64px',
    });
  });

  it.each(['filter-chip', 'input-chip'])(
    "should resolve the %s's corners at rest and pressed",
    async (contract) => {
      const result = await resolveTokenContract({
        contract,
        state: 'default',
        tokens: ['container.shape', 'container.shape.pressed'],
      });

      expect(result.values).toEqual({
        'container.shape': '12px',
        'container.shape.pressed': '8px',
      });
    },
  );

  it.each([
    ...[
      ['default', '0'],
      ['hovered', '1'],
      ['pressed', '0'],
      ['disabled', '0'],
    ].flatMap(([state, level]) => [
      ['filter-chip', state!, level!],
      ['filter-chip', `selected.${state!}`, level!],
      ['input-chip', state!, level!],
    ]),
    ...[
      ['default', '1'],
      ['hovered', '3'],
      ['pressed', '1'],
      ['disabled', '0'],
    ].flatMap(([state, level]) => [
      ['filter-chip.elevated', state!, level!],
      ['filter-chip.elevated', `selected.${state!}`, level!],
    ]),
  ])(
    "should resolve the %s's elevation in the %s state",
    async (contract, state, level) => {
      const result = await resolveTokenContract({
        contract,
        state,
        tokens: ['container.elevation'],
      });

      expect(result.values['container.elevation']).toBe(level);
    },
  );

  it("should leave the flat chip's tokens out of the filter-chip.elevated", async () => {
    await expect(
      resolveTokenContract({
        contract: 'filter-chip.elevated',
        state: 'default',
        tokens: ['label-text.color'],
      }),
    ).rejects.toThrow('Missing token "label-text.color"');
  });

  it("should resolve the selected filter chip's container colour", async () => {
    const result = await resolveTokenContract({
      contract: 'filter-chip',
      state: 'selected.default',
      tokens: ['container.color'],
    });

    expect(result.values['container.color']).toMatch(
      /^var\(--md-sys-color-secondary-container, /u,
    );
  });

  it("should leave the input chip's container colour out", async () => {
    await expect(
      resolveTokenContract({
        contract: 'input-chip',
        state: 'default',
        tokens: ['container.color'],
      }),
    ).rejects.toThrow('Missing token "container.color"');
  });

  it('should reject an unknown contract', async () => {
    await expect(
      resolveTokenContract({
        contract: 'unknown',
        state: 'default',
        tokens: [],
      }),
    ).rejects.toThrow('Unknown token contract: unknown');
  });

  it('should reject an unknown state', async () => {
    await expect(
      resolveTokenContract({
        contract: 'button.size.small',
        state: 'unknown',
        tokens: [],
      }),
    ).rejects.toThrow('Missing state "unknown"');
  });

  it('should reject an unknown token', async () => {
    await expect(
      resolveTokenContract({
        contract: 'button.size.small',
        state: 'default',
        tokens: ['unknown'],
      }),
    ).rejects.toThrow('Missing token "unknown"');
  });

  it("should resolve the badge's contract from its exported signal", async () => {
    const result = await resolveTokenContract({
      contract: 'badge',
      state: 'default',
      tokens: ['size', 'large.size'],
    });

    expect(result.values).toEqual({ size: '6px', 'large.size': '16px' });
  });

  it("should leave the badge label's duplicate type composite out", async () => {
    await expect(
      resolveTokenContract({
        contract: 'badge',
        state: 'default',
        tokens: ['large.label-text.type'],
      }),
    ).rejects.toThrow('Missing token "large.label-text.type"');
  });
});

describe('resolveMaterialTokens', () => {
  beforeAll(async () => {
    await resolveMaterialTokens({ tokens: [] });
  }, 120_000);

  it('should resolve a system color as its custom property with a fallback', async () => {
    const { values } = await resolveMaterialTokens({
      tokens: ['md.comp.checkbox.unselected.hover.outline.color'],
    });

    expect(values['md.comp.checkbox.unselected.hover.outline.color']).toMatch(
      /^var\(--md-sys-color-on-surface, #[\da-f]+\)$/iu,
    );
  });

  it('should reject an unknown token', async () => {
    await expect(
      resolveMaterialTokens({ tokens: ['md.comp.checkbox.unknown.color'] }),
    ).rejects.toThrow(
      'Unknown Material token "md.comp.checkbox.unknown.color"',
    );
  });

  it("should resolve a composite's sub-token as a package's append of the composite gives it", async () => {
    const composite = 'md.comp.app-bar.small.title.font';
    const appended = t
      .set({})
      .append('default', { 'title.font': composite })
      .build()
      .effective('default')!;
    const { values } = await resolveMaterialTokens({
      tokens: [`${composite}.font-size`, `${composite}.font-name`],
    });

    expect(values).toEqual({
      [`${composite}.font-size`]: appended['title.font.font-size'],
      [`${composite}.font-name`]: appended['title.font.font-name'],
    });
  });

  it("should reject a sub-token that the composite doesn't have", async () => {
    await expect(
      resolveMaterialTokens({
        tokens: ['md.comp.app-bar.small.title.font.unknown'],
      }),
    ).rejects.toThrow(
      'Unknown Material token "md.comp.app-bar.small.title.font.unknown"',
    );
  });
});
