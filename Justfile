set shell := ["bash", "-euo", "pipefail", "-c"]

# List available recipes
default:
    @just --list

# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------

# Build all packages
build:
    nx run-many -t build --projects=core,tproc,material-x --skipNxCache

# Delete build artefacts for all packages
clean-build:
    nx run-many -t clean:build --projects=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,material-x --skipNxCache

# ---------------------------------------------------------------------------
# Docs
# ---------------------------------------------------------------------------

# Start the Storybook dev server (full stack: the core and box-quad API sections
# and material-x Storybook). The API sections are named, not every project with
# the target: a package's section joins the site with its release.
docs-dev:
    nx run-many -t docs:api:prepare --projects=core,box-quad --skipNxCache --tui=false
    node .scripts/docs-api.ts --out node_modules/.cache/docs/api
    MATERIAL_X_API_STATIC_DIR=$PWD/node_modules/.cache/docs/api nx run @ydinjs/material-x:docs:dev --skipNxCache --tui=false

# Build the full docs site (Storybook + API). Storybook collects every package's
# stories, and the packages they import resolve to their builds: `_package-builds`
# builds them first, as it does for the tests.
docs-build: _package-builds
    nx run @ydinjs/material-x:docs:build --skipNxCache --tui=false
    nx run-many -t docs:api:build --projects=core,box-quad --skipNxCache --tui=false
    node .scripts/docs-api.ts --out .docs/api

# Load the built docs site in Chromium: every Storybook entry, the manager, the
# API index and every section it links. Fails on any page error (`repo:RD-14`).
# Reads `.docs` and builds nothing: run `docs-build` first.
docs-smoke:
    node .scripts/docs-smoke.ts

# Debug a material-x .css.ts file — path is relative to packages/material-x/src
debug FILE:
    cd packages/material-x && just debug {{ FILE }}

# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------

# Run every test in the repository, in one Vitest process.
#
# One process rather than a package fan-out: Nx never ordered tests — its
# `targetDefaults` carry no `test` key — so it contributed scheduling and
# nothing else, while a fan-out pays a Chromium and a CSS evaluation isolate per
# package. The root configuration contributes every project the per-package
# configurations do, for the engines in `MX_TEST_ENGINES` and with visual only
# under `MX_TEST_VISUAL=1`, so coverage is unchanged, and `repo`, which runs the
# repository's own `.scripts` tests. Per-package runs stay available:
# `cd packages/<name> && just test`.
#
# The packages the tests import are built first: `_package-builds` says why.
test *ARGS: _test-builds
    vitest run {{ ARGS }}

# Run the Safari projects, each in its own Vitest process (`repo:RD-12`).
#
# Safari allows one automation session, and `safaridriver` one driver per Node
# process, while Vitest opens the next project's browser before it releases the
# previous one. So the recipe lists the Safari projects, which opens no
# browser, and runs them one after another. It continues after a failing
# project and fails if any did, or if the listing fails or finds none.
test-safari *ARGS: _test-builds
    #!/usr/bin/env bash
    # The Safari triage of #210, in place of the recipe. Not for main.
    set -uo pipefail
    export MX_TEST_ENGINES=safari
    version() { defaults read /Applications/Safari.app/Contents/Info.plist CFBundleShortVersionString; }
    tests=packages/material-x/tests
    run() { echo "TRIAGE $(date +%T) run $*"; vitest run --reporter=default "$@" < /dev/null; echo "TRIAGE $(date +%T) status $?"; }
    echo "TRIAGE stage 1: the probe, Safari $(version), scroll bars: $(defaults read -g AppleShowScrollBars 2>&1 | tail -1)"
    run --project browser/material-x/safari "$tests/zz-safari-triage.browser.test.ts"
    defaults write -g AppleShowScrollBars -string WhenScrolling
    echo "TRIAGE stage 2: scroll bars $(defaults read -g AppleShowScrollBars), Safari $(version)"
    run --project browser/material-x/safari "$tests/zz-safari-triage.browser.test.ts" -t "environment|scroll container|page overflow"
    run --project browser/material-x/safari --project spec/material-x/safari "$tests/slider/slider.browser.test.ts" "$tests/dialog/dialog.browser.test.ts" "$tests/snackbar/snackbar.browser.test.ts" "$tests/search/search-view.spec.browser.test.ts"
    echo "TRIAGE stage 3: Safari's update"
    perl -e 'alarm 300; exec @ARGV' softwareupdate --list 2>&1 | tee /tmp/updates.txt
    label="$(sed -n 's/^.*Label: \(Safari.*\)$/\1/p' /tmp/updates.txt | grep -v Preview | tail -1)"
    echo "TRIAGE label: $label"
    if [ -n "$label" ]; then perl -e 'alarm 900; exec @ARGV' sudo softwareupdate --install "$label" --agree-to-license 2>&1 | tail -20; sudo safaridriver --enable; fi
    echo "TRIAGE stage 3: the probe, Safari $(version)"
    run --project browser/material-x/safari "$tests/zz-safari-triage.browser.test.ts"
    echo "TRIAGE stage 4: both projects, Safari $(version)"
    run --project spec/material-x/safari --tags-filter '!measurement'
    run --project browser/material-x/safari --tags-filter '!measurement'
    echo "TRIAGE end"

# The packages that tests, stories and the Vite configuration import by name
# resolve to their builds, as a consumer's do: material-x's sortable list imports
# drag. drag's consumer project also builds drag in its global setup, and
# material-x's node project builds material-x in its own.
[private]
_package-builds:
    nx run-many -t build --projects=box-quad,core,drag,tproc,vite-custom-element-assets,vite-traits-plugin,macros --skipNxCache

# The CSS plugin also reads the custom property list that material-x's
# `build:prepare` collects.
[private]
_test-builds: _package-builds
    nx run @ydinjs/material-x:build:prepare --skipNxCache

# ---------------------------------------------------------------------------
# Bundle size
# ---------------------------------------------------------------------------

# Check bundle-size budgets for all measured packages
size:
    nx run-many -t size --projects=box-quad,core,drag,material-x --parallel=1 --skipNxCache

# Write the rows that `size` measures, as JSON, to FILE (builds first)
size-reading FILE:
    node .scripts/size-reading.ts {{ FILE }}

# Write the size report's Markdown from a head reading, and optionally a base
# reading and Vitest's JSON report of the measurement rows
size-report *ARGS:
    node .scripts/size-report.ts {{ ARGS }}

# ---------------------------------------------------------------------------
# Release
# ---------------------------------------------------------------------------

# Check a release of @ydinjs/NAME as the release workflow's `prepare` job does,
# without the checks of the tag, the commit and the registry's versions: build,
# size, pack, and the pack's and a consumer's checks (`repo:RD-27`)
release-check NAME:
    node .scripts/release-check.ts local {{ NAME }}

# ---------------------------------------------------------------------------
# Type checking
# ---------------------------------------------------------------------------

# Type-check the eleven packages, then the root program: the repository's own
# scripts, its Storybook configuration and its root configuration files. The
# root check runs after the package checks, never beside one (`repo:RD-92`).
#
# The root program reads the built declarations of seven packages and
# material-x's custom elements manifest. The package checks build the seven,
# through `typecheck`'s `^build`: box-quad, core, drag and tproc, and the two
# Vite plugins and `@ydinjs/macros`, which the packages list as implicit
# dependencies. The site's
# check builds material-x, whose declarations it reads. The next line
# writes the manifest, which `.storybook/docs/` imports. A missing input fails
# the check with TS2307.
typecheck:
    nx run-many -t typecheck --projects=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,mutator,material-x,site --skipNxCache
    nx run @ydinjs/material-x:build:cem --skipNxCache
    tsrs -p tsconfig.json --noEmit

# Type-check every built declaration file as a consumer reads it: with
# `skipLibCheck` off and no ambient `types` (`repo:RF-51`). It builds every
# package that writes declarations first, because it reads their builds.
typecheck-declarations:
    nx run-many -t build --projects=box-quad,core,drag,material-x,size-limit-preset-rolldown,tproc,vite-custom-element-assets,vite-traits-plugin,macros --skipNxCache
    tsc -p tsconfig.declarations.json

# ---------------------------------------------------------------------------
# Formatting
# ---------------------------------------------------------------------------

# Format every package, then the repository-level files no package owns.
# One authority over the whole tree: `oxfmt` writes every file type it
# supports, Markdown included, except `.mdx`, so every other file has exactly
# one formatter and none is offered to two. `.mdx` has none until oxfmt keeps
# an MDX snippet's code (`repo:RD-158`).
fmt:
    nx run-many -t fmt --projects=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,mutator,material-x,site --skipNxCache
    oxfmt . '!packages/**'

# Check formatting everywhere without writing — the same single authority
fmt-check:
    nx run-many -t fmt:check --projects=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,mutator,material-x,site --skipNxCache
    oxfmt --check . '!packages/**'

# ---------------------------------------------------------------------------
# Linting
# ---------------------------------------------------------------------------

# Check that the workspace manifests keep their dependencies at exact versions
# (#648), then lint every package, then the repository-level files no package
# owns. Each package's lint builds what its imports resolve to first, and the
# Storybook sources read material-x's custom elements manifest.
lint:
    node .scripts/exact-versions.ts
    nx run-many -t lint --projects=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,mutator,material-x,site --skipNxCache
    nx run @ydinjs/material-x:build:cem --skipNxCache
    oxlint --ignore-pattern 'packages/**' .
    eslint --flag unstable_native_nodejs_ts_config -c eslint.config.ts --ignore-pattern 'packages/**' .

# Lint and auto-fix everywhere
lint-fix:
    nx run-many -t lint:fix --projects=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,mutator,material-x,site --skipNxCache
    nx run @ydinjs/material-x:build:cem --skipNxCache
    oxlint --fix --ignore-pattern 'packages/**' .
    eslint --flag unstable_native_nodejs_ts_config -c eslint.config.ts --ignore-pattern 'packages/**' --fix .

# ---------------------------------------------------------------------------
# Misc
# ---------------------------------------------------------------------------

# Regenerate `.oxlintrc.migrated.json` from `eslint.base.config.ts`.
# `.oxlintrc.json` is written by hand and extends it.
oxlint-migrate:
    node .scripts/oxlint-migrate.ts
    oxfmt .oxlintrc.migrated.json

# Walk a cants call graph from a root callable — `just calls --help` for options
calls *ARGS:
    node .scripts/call-graph.ts {{ ARGS }}

# ---------------------------------------------------------------------------
# Material 3 spec copy (`repo:RD-94`)
# ---------------------------------------------------------------------------

# Pull spec pages into m3-spec/: all, a section or a page, such as
# `components/switch`. It loads each page in Chromium and runs the build.
m3-spec-pull *ARGS:
    node .scripts/m3-spec/pull.ts {{ ARGS }}

# Write the copy's token values from tproc's committed store, offline
m3-spec-build:
    node .scripts/m3-spec/build.ts

# Fail when the build would change the copy
m3-spec-check:
    node .scripts/m3-spec/build.ts --check

# List the copy's pages whose content changed at the site's current release
m3-spec-fresh:
    node .scripts/m3-spec/fresh.ts

# Download one page's images into the git-ignored .m3-spec-cache/
m3-spec-images PAGE:
    node .scripts/m3-spec/images.ts {{ PAGE }}
