# The projects' colors: report (#1248)

The implementation of [`repo:RD-277`](../decisions/RD-277.md) and of unit B of the [plan](ydinjs-site-plan.md#b-the-colors-1248), on `repo/ydinjs-colors-1` from `main` at `3d324fb60`, by the implementer on 2026-12-29.

## What changed

- **The projects** are a list in `src/projects/projects.ts`, Material X first. Each has its name, its hue offset, its shape, and the size and the turn of its swatch. `RD-275` property 2's other fields, the package, the address, the icon and the summary, come with unit C, which reads them.
- **The schemes.** `schemes.ts` turns the seed's hue, writes the result as a hex, and generates the scheme from that hex. `schemes.json` has 48 schemes, by project, seed and variant.
- **`data-project`** names a project on the root of its page and on a part of any page that stands for it. The style sheet has one rule for each project's roles, so a page and a part work the same way, and the material-x elements below read the roles by inheritance. `Page.astro` has a `project` property for it. No page of the site has one yet.
- **The default colors** of all four projects are in `theme.css`, in a cascade layer. The picked theme's rules are the same ones in a style element of the head, which isn't in a layer and so outranks them. The head's script and the picker write that element with one function, `renderColors`. Until now they wrote each role as an inline style of the root, which can't reach a part.
- **The stored entry** has each project's roles under its name. The script checks the projects' names as it checks the roles', and removes the entry whole. A pick that a visitor stored before this change has another version, so it is removed once, as after every change of the schemes.
- **The picker** takes the page's project. On a package's page each swatch has the project's color and shape and names both colors, and the second line says the seed. On Material X's pages and on pages without a project nothing changes.

**A part sets its own text color.** The roles reach it, but `color` is inherited as a computed value, so a part that writes no `color` has the page's. Units C, G and H owe it to their cards and chips.

## The swatches' sizes

The swatches are 56px apart, and the line around a shape adds 3px to its side. The reach is the farthest point of the shape from its center, as a part of its side.

| Project    | Shape            | Reach | Side | Width at the widest turn |
| ---------- | ---------------- | ----- | ---- | ------------------------ |
| Material X | `cookie-9-sided` | 0.515 | 44px | 48.4px                   |
| core       | `circle`         | 0.501 | 44px | 47.1px                   |
| box-quad   | `square`         | 0.583 | 40px | 50.1px                   |
| drag       | `cookie-4-sided` | 0.600 | 40px | 51.6px                   |

At 44px drag's would be 56.4px wide, and two of them would touch.

## Rows

B-1 to B-7 are in `tests/rows/project-colors.node.test.ts`, on a build with a page of each project, `tests/fixture/project-page.astro`. `SITE_PROJECT_PAGE` adds the pages to a build, as `SITE_ICON_PAGE` adds its page.

- **B-1** compares Material X's twelve schemes with the version of the published site's `schemes.json`, `f66e0f720104`, read on 2026-12-29. The version is a hash of the schemes. An update of the color library or of the export that changes a color changes it too, and then the row's constant changes with it.
- **B-6** draws the swatches at every fifth degree and joins what they cover. The columns between two swatches are free in all the drawings, so no two turns meet.

| Run                                          | Result           |
| -------------------------------------------- | ---------------- |
| The new rows in Chromium, Firefox and WebKit | 38 of 38 in each |
| The whole site suite in Chromium             | 1220 of 1220     |

**The rows that changed:** those that read a stored entry or the root's inline roles, in `picker`, `back-forward-cache` and `logo`, and those that name a scheme, in `highlight` and `home`. SH7 now reads the code's colors on the surfaces of all 48 schemes, and each has 4.5:1.

**The mutations.** Each of the plan's witnesses fails its row: [`colors-mutations.txt`](checks/colors-mutations.txt).

## Sizes

Bytes, and with Brotli. _Before_ is the published site on 2026-12-29.

| What | Before | After |
| --- | --- | --- |
| `theme.css`, which every page loads | 5,513 (803) | 14,096 (1,635) |
| `schemes.json`, which the picker loads | 14,113 (2,766) | 54,001 (9,180) |
| `/components/`, its HTML | 1,353,458 (39,063) | 1,354,162 (39,320) |

**The plan didn't count `theme.css`.** The three other projects' default colors are in every page's style sheet, because a part of any page can stand for any project (`RD-277` property 2) and has to be right in the first frame (property 4).

## To look at the pages

In `packages/site`, `aube exec just projects` builds the site with the four pages and serves it. Open `http://localhost:4321/material-x/projects/drag/`, whose links lead to the other three. The build takes about two minutes, and needs material-x's build.

The rail and the top bar there are today's. Unit C changes them.

## Not checked

- Firefox and WebKit, for the site's other files. The merge queue runs them.
- A released Safari.
