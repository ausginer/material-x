# The site's code examples get syntax highlighting

**Status: decided as [`repo:RD-245`](../decisions/RD-245.md), with no question open. An implementer can start.** Written by the architect on 2026-12-24, on the coordinator's task for #1081, on `repo/site-highlight-1` from `origin/main` at `d1589f5ee`. The implementer continues on this branch, and the plan and its implementation share one pull request, with `Closes #1081`.

**Amended 2026-12-25 by the architect,** on the [feature proof](../reviews/site-highlight-1/feature-proof-claude.md) of #1092. For `feature-1`, _Rows_ says that no row reads the weight and the slant, and why.

## What a visitor sees change

- **Home and Get started:** each code card is colored: HTML, JavaScript, React, Vue, Angular, CSS and the terminal's commands.
- **A component's page:** the playground's code is colored, and stays so while the visitor uses the controls.
- **The spec:** the _Markdown_ view, Home's excerpt and the _For agents_ card are colored too.
- **Both themes:** the colors change with light and dark. The picker's seeds don't change them.

Nothing moves: the text, the wrapping, the copy buttons and the search stay as they are.

Pictures of the trial, on the real build:

|  |  |
| --- | --- |
| Home | [light](pictures/home-light.png), [dark](pictures/home-dark.png) |
| Get started | [Vue, light](pictures/vue-light.png), [Angular, dark](pictures/angular-dark.png) |
| The Markdown excerpt | [light](pictures/excerpt-light.png) |

## What the build can't do alone

**One place: a playground's start tag after a control changed it.** The page's script writes that tag today, so the script also has to color it. It needs no highlighter: a start tag is the element's name, attributes' names and values, and the script has each of them apart. Colored by those parts, each of the 100 start tags of the built playgrounds is as Shiki's grammar colors it ([`start-tags.txt`](checks/start-tags.txt)).

Everything else on the site is highlighted by the build.

## Approach

- **Shiki at build time, with the site's own colors.** `RD-245` gives the reasons. The site takes the grammars' result and maps it to the six kinds of property 7, as classes that the site's CSS colors.
- **One sheet has the colors,** for all the blocks and for what the playground's script writes.
- **For the _Markdown_ view,** an endpoint beside the `.md` one writes the highlighted file.

## Readings

In Chromium, on the site as built at the base:

- **Grammars** ([probe](probes/grammars.ts), [output](checks/grammars.txt)). Two examples need care. As `vue`, the Vue example leaves 178 of its 416 characters plain, because its first file is JavaScript. As `ts`, the Angular example's template is one string, and as `angular-ts` it is markup.
- **The theme's roles as colors** ([probe](probes/roles.ts), [output](checks/roles.txt)): the contrast is enough, and the colors are too close. The distance between two of them falls to 2.0 with one choice of roles and to 0.7 with another, and about 2 is the least that an eye can tell.
- **The fixed colors** ([probe](probes/palette.ts), [output](checks/palette.txt)): the lowest contrast is 5.31 in light and 9.37 in dark, and the closest two are 6.3 apart.
- **The trial** ([probe](probes/try-on-build.ts), [output](checks/try-on-build.txt)): 110 of the 113 pages have a code block. Pagefind indexes the same count of words.

## What the implementer needs to know

- **`playground.ts` writes a start tag as text** (`startTags[index].textContent`), which removes the colors inside it. The start tags' order and their `.playground-tag` elements are what the script finds them by.
- **HTML is highlighted whole.** A playground's markup is cut at its start tags. A piece alone, such as an end tag, has lost its context, so highlight the markup first and cut the result.
- **`snippetText` joins an example's code and markup** with an empty line, and the _Renders_ well uses the markup. Its result has to stay as it is (CC2, CC3).
- **The highlighted Markdown is written into the page as HTML,** so its text has to be escaped by the build, and SH5 reads that.
- **Its file shouldn't end in `.html`,** because Pagefind, the snapshot and the icon check can read each `.html` file of the output as a page.
- **The copy has no fenced code today.** If a refresh brings one, Astro highlights it with a theme of its own. SH1 then fails on the article, and the plan leaves the repair to that refresh.
- **New names and comments are in American English** (`repo:RD-243`).

## Rows

| Row | Property |
| --- | --- |
| SH1 | `RD-245` 1 and 2: in the built HTML, each `<pre>` of Home, Get started, the component pages and `/spec/` that has code has tokens of property 7's kinds, and no `<pre>` or token has an inline style. The spec pages' empty `<pre>` is SH5's, and a `<pre>` inside a live example, as in _Tabs_, is the example's own and stays plain |
| SH2 | 2: no script of the output holds Shiki or a grammar. Read from the output's files |
| SH3 | 3: for one example of each language, the kinds of named pieces: in Vue, `import` in the first file and `mx-switch` in the second; in Angular, `mx-switch` and `aria-label` inside the template; in the shell, `git`; in CSS, `--md-sys-color-primary` and `#3f6900` |
| SH4 | 4: the text of each code block equals its source's: the snippet, the playground's markup, the excerpt and the start of `llms.txt`. Search still finds a word of a code card, and shows `<mx-button>` in the result unbroken |
| SH5 | 5: loading a spec page requests neither the `.md` nor the highlighted file. Choosing _Markdown_ shows tokens whose text is the `.md` file's, and _Copy as Markdown_ gives that text before and after. With the fixture whose page holds raw HTML, the view shows the tags as text and draws no element from them. The sitemap, the manifest and `llms.txt` don't name the highlighted files |
| SH6 | 6: on every component page, after each control is changed and changed back, and after a press on the instance that changes its state, the code's HTML equals what the build's highlighter gives for its text |
| SH7 | 7: each kind of color has 4.5:1 with each surface that code is drawn on, in the twelve themes, light and dark. In the browser, a token of each kind has its color of the table in each scheme, and the same one after another seed is picked |

SP8 says today that the view shows the `.md` file. It keeps what it proves, and reads the new file. CC1 to CC5, G12, HM7 and HM11 stay as they are and pass.

**Witnesses,** each a mutation that fails its row:

- **SH1:** one card drawn from its plain text.
- **SH2:** the highlighter imported by the playground's script.
- **SH3:** the Vue example as one `vue` text; the Angular one as `ts`.
- **SH4:** a line's break lost between two lines.
- **SH5:** the file loaded with the page; the text not escaped.
- **SH6:** the script writing the tag as text, as today; a value without its quotes colored.
- **SH7:** one light color made lighter, to 4:1; a color replaced by the role `primary`.

**No row reads that the highlighting leaves the weight and the slant alone,** the last sentence but one of property 7. The build can't change them: Shiki's theme here names only colors, and `highlight.ts` writes only a kind's class for each part. SH1 refuses an inline style, and SH6 holds the page's script to the build's HTML. So only a declaration that someone adds to the rules of `code.styles.css` can break the sentence. That is a choice of looks, made in a file that names property 7, and the diff shows it. It breaks no text and no contrast. The proof read the sentence on the built pages, where it holds. A change that gives the parts a style other than a color owes an amendment of property 7, and a row with it.

By hand, in the report: a screenshot of each kind of block in both themes, at 1280px and 400px, and one in forced colors.

## What it costs

By the trial, with gzip, as GitHub Pages serves the files:

|  | Before → after |
| --- | --- |
| Get started | 424 bytes more |
| Home | 241 bytes more |
| Each other page with code | 160 bytes more in the median |
| The _Markdown_ view, when it is opened | about 230 bytes more. A reader who also copies loads the `.md` file too, 18 kB at most |
| The deployed site | 79 more files, 2.8 MB, or 0.5 MB with gzip |
| The build | 4 to 6 seconds more, of 57 |
| Dependencies | none new in the lockfile |

The playground's script grows by a few lines, which the trial doesn't measure. The report gives the built sizes, before and after.

## Order with the other units

This unit waits for none of them. Whichever merges second merges `main` and does this:

| Unit | Where they meet | What the second one does |
| --- | --- | --- |
| #1066, the descriptions | `index.astro`, `[name].astro` and Get started's page: their heads there, their code here | Nothing more |
| #1079, the tables | `components.styles.css`, `spec.styles.css` and perhaps `markdown.ts`: the tables there, the code blocks here | Nothing more. The code in table cells stays as #1079 leaves it |
| #1080, the API reference's list | Get started's cards under _Next_ there, its steps here | Nothing more. The API reference's own pages already have highlighting |
| #1082, the spelling | Comments of the same files, and the word _colour_ in class names or texts | Takes #1082's words. An example's text that changes needs no work, because the build highlights what is there |
| #1078, the motion and the scheme button | Nothing: the colors follow the scheme however it is chosen | Nothing |
| #1073, the headings' font | Nothing | Nothing |

## Stop for the architect if

- a start tag's colors can't equal the build's for some playground;
- the build needs a package that the lockfile doesn't hold;
- a color of the table fails its contrast on a surface that the readings don't name.

## Not read

- Firefox and WebKit. CI's run reads the rows there.
- Shiki imported by a page of Astro's build: the trial changed the built pages afterwards.
- How fast the largest _Markdown_ view draws. `styles/typography` has the most tokens, so the report opens it.
- Forced colors, which the report's screenshot shows.
- The examples in Storybook and the API reference. Both have highlighting of their own and don't change.
