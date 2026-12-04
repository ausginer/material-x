# Probe: an HTML element with `clip-path: polygon()`, CSS only, Chrome only

The second visual prototype of M3 Expressive's loading indicator, and the one the research ended with on 2026-11-30. It ran as the Storybook story _Prototypes/Loading indicator_ from `packages/material-x/src/loading-indicator-proto/`. [The research](../../loading-indicator-research.md#the-prototype) describes what it does and what it showed.

## Running it again

1. Copy the three source files to `packages/material-x/src/loading-indicator-proto/`. Their imports are relative, apart from tproc's motion effects.
2. Run `just docs-dev` in `packages/material-x` and open _Prototypes/Loading indicator_.
3. For the `Overlay` story, pick the spec video `m0fcl84h-Loading-Indicator-Overview-A-Sync.mp4` with the story's file input. The video isn't in the repository.

## What it holds

- `geometry.ts` builds the shapes from `MaterialShapes.kt` and samples each one as 120 radii around its center.
- `loading-indicator.css.ts` is evaluated at build time and gives the page only CSS: the morph, the turn, the rotation, the pulse, the curve and tick switches, the reduced-motion candidate and determinate.
- `loading-indicator.proto.stories.tsx` holds the stories `Indeterminate`, `Overlay`, `Determinate` and `Shapes`.
