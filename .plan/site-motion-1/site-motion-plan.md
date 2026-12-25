# The site's scheme button and the popover's motion (#1078)

**Status: decided as [`repo:RD-244`](../decisions/RD-244.md), with no question open. Ready for an implementer on this branch.** Written by the architect on 2026-12-24, on the coordinator's task, on `repo/site-motion-1` from `origin/main` at `d1589f5ee`. Size: medium.

The owner's three points, and where each goes:

| Point | Whose it is | Unit |
| --- | --- | --- |
| The colour popover opens without animation | The site's: a native popover with the site's own CSS | This one |
| The dark theme's switch is hard to notice | The site's: its choice of element | This one |
| The search needs an animation | material-x's: `mx-search-view` has none, and [`repo:RD-113`](../decisions/RD-113.md) property 10 left it for later | #1083, its own |

**The site doesn't animate the search itself.** It could, through the view's part `impl`, but every other page that uses the view would still have none, and the component's motion would then replace the site's. The site needs no change when the component has it.

## Readings

In [`readings.txt`](checks/readings.txt), by the [probe](probes/motion.ts), on the published site in the three engines:

- **Today** nothing animates when the popover or the search opens or closes.
- **The menu's motion on the popover** runs at the opening in the three engines. In Chromium the popover is still drawn while it closes. In Firefox and WebKit it leaves at once.
- **In all three,** focus moves at once, and the popover can be opened again while it closes.
- **The box:** an `mx-icon-button` with two icons, one displayed, is 40 by 40px, as the switch and the palette icon are.

## What the implementer needs to know

- **The icon.** Two icons in the button, with CSS that displays one, meets `RD-244` property 3 without a script. The CSS follows the system's scheme and the root's `data-scheme`, which overrides it.
- **The two controls differ now.** `scheme-switch.ts` binds both through `checked` and `change`. The button has a `click` and a name instead.
- **`mx-switch-icon-button` leaves the chrome.** The pages whose examples use it, such as _Toolbars_ and _Icon buttons_, must still define it.
- **The curves come from tproc,** as the type scale does. Don't copy the numbers into the sheet. They load with the picker's styles, so a page whose picker isn't opened doesn't get them.
- **The icon font needs `light_mode`:** run `just fonts` in `packages/site`, and commit its diff.

## Rows

| Row | Property |
| --- | --- |
| SM1 | `RD-244` 1 to 3: with the page's scripts held, and again once the button works, the button displays one icon: the moon in the light scheme and the sun in the dark one. Read in four cases: each system scheme without a choice, and each with the opposite choice stored. The button's box is the same in both reads |
| SM2 | `RD-244` 1 and 2: the accessibility tree has a button with the name of property 2 and no pressed or checked state, in each scheme. After a press on it, and after a change of the popover's _Dark_ switch, the icon and the name follow |
| SM3 | `RD-244` 4: at the opening, the popover's opacity and its vertical scale animate from 0 and 0.8, with tproc's times, and its top edge stays at the bar. Then it has `RD-170` property 7's place. Read at 1280px and at 400px |
| SM4 | `RD-244` 4: under reduced motion, only the opacity animates |
| SM5 | `RD-244` 4: when it closes, the focus and `aria-expanded` change before the motion ends, and a press on the palette icon opens it again. In Chromium alone, the popover is still drawn during the exit |

The rows of the scheme (G7), of the picker (PK9) and of a restored page name the switch. They read the button instead, and keep what they prove. Rows that measure the open popover wait until its motion has ended.

**Witnesses,** each a mutation that fails its row:

- **SM1:** the CSS without the system's rule; without the stored choice's rule; the icon written by the script alone.
- **SM2:** one fixed name; the switch put back.
- **SM3:** no `@starting-style`; the growth from the centre.
- **SM4:** the growth without its reduced-motion rule.
- **SM5:** `overlay` left out of the transition, for the Chromium part.

By hand, in the report: a screenshot of the bar in each scheme, at 1280px and 400px.

**Amended 2026-12-25:** As the table has them, SM3 and SM5 leave two clauses of `RD-244` property 4 without a row, the springs' curves and `aria-expanded` at the opening. #1106 has their witnesses, and SM3 now reads both on this branch. The four screenshots are beside the review ([below](#rulings-on-the-feature-proof)).

## What it costs

- **A page:** one more icon in the HTML and a few lines of CSS. The chrome no longer loads the switch icon button.
- **The icon font:** one glyph more, in a file of 12.8 kB.
- **The picker,** which loads at its first use: about 0.5 kB with Brotli, by the probe's CSS.

The report gives the built sizes, before and after.

## Order with the other units

This unit waits for none of them. Whichever merges second merges `main` and does this:

| Unit | Where they meet | What the second one does |
| --- | --- | --- |
| #1061, the icon font | Both write `packages/site/fonts/` | Runs `just fonts` again. Better first, because then the font also holds every icon of the roadmap |
| #1057 and #1071, the swatches | The popover's rows in `picker.node.test.ts`, and not the same CSS file | A row that reads the open popover's pixels waits until the motion has ended |
| #1066, the descriptions | `Page.astro`: its head there, the bar here | Nothing more |
| #1073, the headings' font | `chrome.styles.css`: `h1` there, the bar here | Nothing more |
| #1082, the spelling | The picker's name _Recolour this page_, which this unit doesn't change. The new names have no word that differs | Nothing more |

#1079, #1080 and #1081 don't meet it.

## Stop for the architect if

- an icon can't be chosen before the scripts without a flash in some engine;
- the button's box differs from the switch's;
- a row needs an engine condition other than SM5's.

## Not read

- The first frame of the button with two icons: SM1 reads it.
- The popover's motion under 600px: SM3 reads it.
- A released Safari.

## Rulings on the feature proof

**Dated 2026-12-25 by the architect,** on the three findings of the [feature proof](../reviews/site-motion-1/feature-proof-claude.md), which accepted `d0d1e9253`. All three are true. The first two are #1106, which was first left for after the merge of this unit and [is on this branch now](#1106-on-this-branch).

| Finding | Tier | Ruling |
| --- | --- | --- |
| `motion-1`, the curves | B | Accepted. The plan's gap: SM3 asked for the times alone. Met on this branch, as #1106 |
| `motion-2`, `aria-expanded` at the opening | B | Accepted. The plan's gap: SM5 asked for it at the closing alone. Met on this branch, as #1106 |
| `motion-3`, the screenshots | C | Accepted, and met. The four beside the review are the record's: [light](../reviews/site-motion-1/checks/bar-light1280.png) and [dark](../reviews/site-motion-1/checks/bar-dark1280.png) at 1280px, [light](../reviews/site-motion-1/checks/bar-light400.png) and [dark](../reviews/site-motion-1/checks/bar-dark400.png) at 400px. Nothing more is owed |

**Why both are owed at all.** `RD-244` names the two springs, and a wrong curve is hard to see in a review. For `aria-expanded` the risk is smaller: one statement in `palette.ts` writes it for the opening and the closing, so SM5 in Chromium already catches a wait that is added there. But the row that holds the opening's transitions can read it too, so a narrower property would save almost nothing.

**Accepted for the closure of #1078** at `d0d1e9253`, the last commit that changes more than records. This rests on the feature proof and on attempt 2 of `verify` run `51796357865`, which passes on that commit. In Firefox and WebKit the popover opens with its motion and leaves at once when it closes, as property 4 allows.

### #1106 on this branch

**Dated 2026-12-25 by the architect,** on the [recheck](../reviews/site-motion-1/recheck-claude.md) of `4975bc917`, which has no finding.

**Why the rows no longer wait.** They were left for later because a change of the rows alone would have needed a full `verify` and a recheck. The merge of `main` needed both anyway.

**#1106 is accepted for closure at `4975bc917`, revision 0, on one condition:** `verify` run `51821181354` passes in full on that commit. Each of its three mutations fails a row of the opening in the three engines, and the rows pass there on the unchanged site with no engine condition.

**The acceptance of #1078 stands at `4975bc917`, on the same condition.** Since `d0d1e9253`, the unit's own commits change rows and records alone. In the unit's files of the site's source, the merge changes only what `main` changed, the headings' font in `chrome.styles.css`, and the icon font holds `main`'s icons and `light_mode`. `RD-244` doesn't change.
