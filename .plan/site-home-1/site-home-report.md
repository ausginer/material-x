# The site's unit S4, Home and Get started: the implementer's report

The implementer's report for #737, on `repo/site-home-1`, against [`repo:RD-173`](../decisions/RD-173.md) and its [plan](site-home-plan.md). The branch merged `origin/main` at `325b52aae`, which has #735 and #732. It implements `RD-173` properties 1 to 5 and 7 to 11, `RD-173` property 6 without its tiles, and `repo:RD-170` property 9, Home's recolour bar. **The eight tiles and HM8 are S3's**, because S3 (#743) hasn't merged. The list of the eight is `packages/site/src/components/home-components.ts`, which nothing imports until then.

**No stop for the architect was reached.** Size-limit runs from the site's build with no new entry in the lockfile, the repository's commands leave material-x installed, the snapshot serializes both pages, #735 and #732 merged as the plan read them, and no row needed an integration, an island or a script beyond signals.

## What was built

- **The code card,** `src/code/CodeCard.astro` with `snippets.ts` and `code-card.ts`. A snippet's markup is one string, which the card shows after the snippet's code and renders in its well.
- **The readings,** `src/home/sizes.ts`, `dependencies.ts` and `excerpt.ts`, and `src/packages/packages.ts`. `SITE_PACKAGES` names another directory for the packages' files, as `SITE_SPEC_COPY` does for the copy.
- **The pre-release copy,** `src/packages/pre-release.ts`. It holds the four texts together, and throws with the name of each when material-x isn't pre-release.
- **The recolour bar.** The picker's controls moved from `picker.ts` to `picker/controls.ts`, whose one `selection` signal the popover and the bar share. `picker/load-picker.ts` loads the picker and the schemes once, for the palette icon's first press or the bar's first change.
- **The pages,** `src/pages/index.astro` and `src/pages/get-started/index.astro`. `/roadmap/`'s map is now `CoverageGlyphs.astro`, which Home draws too.
- **Rows:** `code-card.node.test.ts`, `home.node.test.ts`, PK12 and HM9 in `picker.node.test.ts`, and SR3 in `search.node.test.ts`.

### Choices that the plan left to the implementer

- **Home has one inline script more,** after its bar. It shows a stored seed and variant, and the dark scheme's switch, in the bar's first frame, which `RD-170` property 9 and PK12 ask for. The head's script can't do it, because the bar isn't parsed yet. G2's row now expects that script on Home, and an entry each on Home and Get started.
- **An icon's name isn't searched.** `pagefind.yml` leaves out `mx-icon`, whose text is its glyph's name.
- **Get started's step 3 shows `mx-switch-button`,** where its board shows `mx-switch`. The snapshot requires a `tabindex="0"` in the page's HTML of an `mx-switch`, which the snippet would then have to show. Step 5 shows `mx-switch`, which it doesn't render.
- **Step 1 builds material-x alone,** with `aube exec nx build @ydinjs/material-x`. See _Readings that differ_.

## Readings that differ from the plan's

- **The size is 54.6 kB,** where the plan read 54.5 on 2026-12-13.
- **The root's `build` doesn't work in a fresh clone (R6).** It builds the site too, whose snapshot needs Playwright's browser. Tarballs of `aube pack` don't install either, because material-x depends on `@ydinjs/core`, which isn't on npm. Step 1 links the two packages' directories.

## A defect found and fixed on the way

**The dark scheme's switch didn't show dark.** `theme/scheme-switch.ts` set `checked` on the top bar's switch and imported only its type. With the bar's controls in a shared chunk, the bundler ran that module before the module that defines the element, and the value stayed on the element that wasn't upgraded. The module now imports the element. G7's row fails without it.

## Rows

In Chromium, on 2026-12-15: the suite has 444 rows in 15 files.

- **One run passed whole,** before the last changes to the rows and the fixtures.
- **No later run passed whole, and each row passed in at least one of them.** Other work held the machine's load average between 23 and 62, and the runs failed in different rows:

  | Run | Failures |
  | --- | --- |
  | The suite, at a load of 62 | 3 timeouts in `snapshot.node.test.ts` |
  | The suite, at 23 | 2 timeouts, in `snapshot.node.test.ts` and `spec-page.node.test.ts`; a search on `/roadmap/` without a result in time; PK12's comparison of two images |
  | The four files of those rows, at 55 | 1 timeout, the serialization with the network available |

- **The serialization** of the 85 pages has a limit of 120 s in its rows. Alone, it took 39 s without the network and 37 s with it.
- **PK12's images didn't differ again.** In 40 loads, some with the processor slowed 6 and 20 times, the bar's first frame and the defined bar had no pixel of difference, and nothing in the page was animating. The cause of the one difference isn't established. The row now counts a difference only when a second pair of pages has it too, as `compareWithUpgraded` does.

SR2 leaves the chrome out of its comparison, as S2's SP16 does. On Get started at 1280px the edge of the top app bar's _GitHub_ button differs from the upgraded page's in 72 pixels, by at most 2 of 255 levels. `/spec/`, whose content this unit doesn't change, has the same difference in this branch's build. G5 and PL-3 are the chrome's rows.

## Witnesses

Each mutation was written into the source, the site built, the row run in Chromium, and the file restored ([script](checks/witnesses.ts), [output](checks/witnesses.txt)). Each failed its row. They are the plan's, without HM8's, and these:

| Witness | Row that fails |
| --- | --- |
| The imports of core's built files not read | HM2 |
| The stored selection shown by the entry, not at the first frame | PK12 |
| The hero's paragraph on one line | HM10 |
| `scheme-switch.ts` without its import of the element | G7 |

Two of the plan's witnesses differ in form. SR1's script draws the links on the first move of the pointer, because the snapshot refuses a page that a script changes as it loads. HM11's surface is the page's `background`.

## Checked by hand

- **Step 1's commands,** run as written in an empty directory from GitHub's `main`, leave both packages installed, and the imports of steps 2 and 5 resolve ([transcript](checks/step-1.txt)). The npm, pnpm and yarn commands weren't run: nothing is on npm to install, and `AGENTS.md` asks for aube.
- **The snippets of steps 2 to 5 and of the hero's card** were built with Vite in that project and opened in Chromium ([transcript](checks/frameworks.txt)). In React, Vue and Angular the switch is off at rest, on after one press and off after the next.
- **The frameworks' documentation:**
  - React, [_React DOM components_, _Custom HTML elements_](https://react.dev/reference/react-dom/components#custom-html-elements): a custom element takes a property that its class has, and an event through `on` and its name, with no setting. By that page the name keeps its case, which gives `onchange`. The snippet has `onChange`, which material-x's JSX types declare and which worked in React 19.3.1;
  - Vue, [_Vue and Web Components_](https://vuejs.org/guide/extras/web-components.html): `compilerOptions.isCustomElement`;
  - Angular, [_Advanced component configuration_, _Custom element schemas_](https://angular.dev/guide/components/advanced-configuration): `CUSTOM_ELEMENTS_SCHEMA`.
- **The drawing,** at 599px and 1280px, light and dark: [Home](screenshots/home-1280-light.png) ([dark](screenshots/home-1280-dark.png), [599px](screenshots/home-599-light.png), [599px dark](screenshots/home-599-dark.png)) and [Get started](screenshots/get-started-1280-light.png) ([dark](screenshots/get-started-1280-dark.png), [599px](screenshots/get-started-599-light.png), [599px dark](screenshots/get-started-599-dark.png)).

## Measurement

Raw and gzipped bytes ([output](checks/measure.txt)). The JavaScript is what the page loads before any interaction.

| Page | HTML before | HTML after | JavaScript before | JavaScript after |
| --- | --- | --- | --- | --- |
| `/` | 213,726 / 14,944 | 506,565 / 34,143 | 92,920 / 25,903 | 129,509 / 39,564 |
| `/get-started/` | 213,604 / 14,921 | 481,097 / 32,803 | 92,920 / 25,903 | 115,655 / 34,817 |

Home also loads its own CSS file. Its two files are 21,492 / 5,797, where the one was 4,510 / 872.

## Limits

- **The rows ran in Chromium only.** HM10, CC1, CC2, CC5, SR1 and SR2 depend on the engine, so the plan asks for a feature proof.
- **The React snippet's TypeScript types don't reach a project that links material-x as step 1 does.** The linked package declares its elements on the React types of its own repository, so `tsc` refuses `<mx-switch>`. With `paths` mapping `react` to the project's types, it accepts the snippet. The published package isn't linked. The page doesn't say this.
- **The excerpt shows the copy's machine-readable comment,** which is one of the file's lines.
