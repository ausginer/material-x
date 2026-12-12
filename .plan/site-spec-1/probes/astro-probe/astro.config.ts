// The architect's probe for S2 (#190), 2026-12-11. Copy this directory to
// packages/site/probe-s2 and run `aube exec astro build --root probe-s2` from
// packages/site; the paths below are relative to that place.
import { defineConfig } from 'astro/config';
export default defineConfig({
  base: '/material-x/',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  outDir: 'dist',
});
