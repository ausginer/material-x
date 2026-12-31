# material-x monorepo

This repository contains eleven packages. A private package isn't published:

| Package | Description |
| --- | --- |
| [`@ydinjs/core`](packages/core) | Framework-agnostic Web Components foundation, including the interim traits API |
| [`@ydinjs/box-quad`](packages/box-quad) | Border-box quads of transformed, zoomed and scrolled HTML elements |
| [`@ydinjs/drag`](packages/drag) | Private, until its first release: drag, sort and custom drag behaviors |
| [`@ydinjs/tproc`](packages/tproc) | Private Material token processor used during builds and tests |
| [`@ydinjs/macros`](packages/macros) | Private, until its first release: build-time macros for Vite and tsdown |
| [`@ydinjs/vite-traits-plugin`](packages/vite-traits-plugin) | Private, and never published: Vite/Rolldown build step that every trait composition requires, until `@ydinjs/macros` replaces it |
| [`@ydinjs/vite-custom-element-assets`](packages/vite-custom-element-assets) | Private Vite plugins for custom-element CSS and HTML assets |
| [`@ydinjs/material-x`](packages/material-x) | Material Design 3 component library |
| [`@ydinjs/site`](packages/site) | Private landing site |
| [`@ydinjs/mutator`](packages/mutator) | Private tool that applies a review's mutations and compares the rows that fail with a prediction |
| [`size-limit-preset-rolldown`](packages/size-limit-preset-rolldown) | Private Size Limit preset that bundles built entrypoints with Rolldown |

## Development

Node.js `>=24` is required.

```bash
aube install
aube run build       # build all packages
aube run typecheck   # type-check all packages
aube run test        # run all tests
aube run docs:dev    # start Storybook locally
```

## License

Apache-2.0
