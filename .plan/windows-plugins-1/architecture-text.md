# The text of `architecture.md` for the build plugins on Windows

**What this is.** The change of [`architecture.md`](../../.agents/docs/architecture.md) that property 3 of #978 needs. The unit doesn't change the document: a change to project documentation has a pull request of its own, which the owner merges. It lands after the unit's pull request. It is written against `ed73d0c24`.

## §Overview, the paragraph on the build-time packages

At its end add:

> The three work on Windows as on Linux, and the job `windows` of `verify` runs their tests there (`repo:RD-231`).

## §Build and tooling, the item on `@ydinjs/vite-custom-element-assets`

Replace the item with:

> - **`@ydinjs/vite-custom-element-assets`** compiles component CSS and HTML assets, on Linux and on Windows. An error names a file as the host writes its path.
