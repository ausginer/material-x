# The site's unit S2, `/spec/` — the implementer's report

Written by the implementer on 2026-12-11, on `repo/site-spec-1`, for #190 and `repo:RD-162`.

## Done: the plan's first step

The routes, the Markdown, the manifest and `llms.txt`, with rows SP1, SP2, SP14 and SP15 (`tests/rows/spec-files.node.test.ts`), in `a7c9b57cc`:

- `src/spec/copy.ts` reads the copy as committed: its `manifest.json`, its `NOTICE` and each page's file. A page is a manifest entry with a checksum: the 4 entries that the copy leaves out have none and no file, so the copy's 83 entries give its 79 pages. `SITE_SPEC_COPY` names the copy's directory, `../../m3-spec` by default. The rows build a fixture copy of two pages through it, `tests/fixture/spec-copy/`, which the formatter leaves in the copy's form, as it leaves `m3-spec/`.
- `src/content.config.ts` is the collection over the copy's pages. `/spec/<address>.md` serves each page's file, read from disk, byte for byte. `/spec/<address>/` renders the entry with Astro's Markdown, as is, and names its `.md` in its head through a new `head` slot of `Page.astro`. `/spec/manifest.json` and `/llms.txt` are as properties 9 and 10 say.
- S1's G2 row sets the spec pages aside: SP1 lists them.
- In Chromium, the two row files pass, 14 rows. The site's build with the 79 pages takes 33 s.

## Stopped for the architect: the transforms need a new dependency

The plan's second step puts the site's transforms (property 3: raw HTML as text, the links, the head, the images, the tables) in `.ts` modules that Astro's Markdown configuration calls, and the plan stops _"if Astro's Markdown can't take the site's transforms through its own options, so that they need a new dependency"_.

- Astro 7.4.13's default Markdown processor is Sätteri, not unified. `markdown.remarkPlugins` fails the build: _"`markdown.remarkPlugins` … run on the `unified` processor from `@astrojs/markdown-remark`, which is no longer installed by default now that Sätteri is the default Markdown processor"_ (`astro/dist/core/config/validate.js`).
- Sätteri takes plugins only through `markdown.processor: satteri({ mdastPlugins, hastPlugins })`, which `@astrojs/markdown-satteri` exports. That package is installed, at 0.4.10, as a dependency of `astro`, and the site doesn't declare it. Its plugins have Sätteri's own visitor API (`satteri`'s `MdastPluginDefinition`), not remark's.
- The probe (C3) rendered the copy with Astro's defaults and didn't configure a plugin, so it didn't meet this.

The options, for the architect:

- **(a) Declare `@astrojs/markdown-satteri`** in the site's `devDependencies`, at the version that `astro` already installs, and write the transforms as Sätteri plugins. The lockfile gains no package. Sätteri's types come from `satteri`, which the site would declare too, or not use.
- **(b) Declare `@astrojs/markdown-remark`** and keep remark plugins. It adds unified and its plugins to the lockfile.
- **(c) No processor plugin:** a loader of the site's own renders each page's text, with the transforms applied to the Markdown before Astro renders it. Raw HTML as text and the links can be done on the text; the images' attributes, the disclosure and the copy buttons can't without raw HTML in the result, which property 3 excludes from the copy's own text but not from the site's.

A remark version of the transforms was drafted before the build failed and isn't committed.

## Not done

The plan's steps 2 to 5: the rendering (SP3 to SP6), the layout, the tree and the toolbar (SP7 to SP12, SP16), search and `/spec/` (SP13), CI and the measurement. No witness has run yet.
