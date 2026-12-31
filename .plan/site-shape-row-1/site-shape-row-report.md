# The still row of shapes on Home: the implementer's report

The implementer's report for #1040, on `repo/site-shape-row-1`, from `b6b35df22`. It implements [`repo:RD-237`](../decisions/RD-237.md) on its [plan](site-shape-row-plan.md), with no deviation and no change to material-x.

## What was built

- **The row** is `SHAPES` in `packages/site/src/pages/index.astro`, which lists the six shapes and their roles, and one `<span>` for each in the room. It has no script.
- **The fit** is the probe's form: a grid whose columns are filled automatically, one visible line, and the rest clipped by the room. It differs in one number. A column's least width is a share of the room less one whole gap, a little under the width that the column gets, so an engine's rounding can't push the last shape off the line. The row looks the same.
- **Forced colours:** the room has `forced-color-adjust: none`, which its shapes inherit.

## Readings

In Chromium, on fresh builds of the base and of the branch ([output](checks/fit.txt), [probe](probes/fit.ts.txt)).

- **The fit.** At 25 widths from 320px to 1920px, the row shows three to six whole shapes and cuts none. It shows three up to 455px, and six from a window of 1024px, where the room is 880px wide.
- **Nothing moved.** At each of those widths, each section of Home has the place and height that it has in the base's build.
- **The size.** Home's HTML has 671 bytes more and its one stylesheet 6,075 more: 6.7 KB, or about 1.5 KB in Brotli (24 and 1,440 bytes). There is no new request.

## Rows

In `packages/site/tests/rows/home.node.test.ts`: HM1 as the plan amends it, HM12 and HM13. HM12 takes a shape as drawn where a hit test finds it, which follows the room's clip and the shape's outline, so it doesn't depend on how the row hides the others. HM13's forced colours aren't read in WebKit, which has none in Playwright.

**Each of the plan's five mutations fails its row,** and so do two more: a shape with another one's outline (HM13), and a shape that takes focus (HM1) ([output](checks/witnesses.txt), [probe](probes/witnesses.ts.txt)).

**The whole site suite in Chromium,** with the machine at a load average of about 65 on 12 threads: 843 of 853 passed.

- **One failure was this unit's.** `tests/theme.node.test.ts` (#847) finds the theme's properties in the sources, and the page composed their names from the roles. `SHAPES` now has each whole `var()`, so the check reads all six. Home's HTML is byte for byte the same, so the readings and the pictures hold.
- **The other nine were waits that ran out:** three of CC4, four of FN3, G9 and G10. All nine passed when their files ran again under the same load. In that run one row of #853 failed, which had passed in the first. The unit changes nothing that these rows read except Home, which one FN3 row loads.
- After the change, #847, HM1, HM10 to HM13, G9 and G10 pass.

## The pictures

In [`screenshots/`](screenshots/), from the finished build, with the site's own fonts loaded ([probe](probes/pictures.ts.txt)): [desktop, light](screenshots/desktop-light.png) and [dark](screenshots/desktop-dark.png) at 1440x1000, [phone, light](screenshots/phone-light.png) and [dark](screenshots/phone-dark.png) at 412x915, and [desktop after Blue and _Vibrant_](screenshots/desktop-light-blue-vibrant.png). The owner's judgement of them is pending.

## The repair of `reviewer-1`

2026-12-24, on the [feature proof](../reviews/site-shape-row-1/feature-proof-claude.md)'s finding. The defect was in HM13's forced-colours test alone, which took the emulated scheme for the page's. In forced colours, Firefox draws the page in the light scheme also when the dark one is emulated.

The test now expects the values of the scheme that the engine draws the page in, as [`repo:RD-237`](../decisions/RD-237.md)'s note of the same day reads property 5. It takes that scheme from the page's background, which is white or black in forced colours. That is enough here because the test doesn't press the bar's _Dark_ switch.

HM13's 7 tests pass in Chromium and in Firefox. With the forced-colours rule removed, both forced-colours tests fail in each ([output](checks/forced-scheme-repair.txt)). In Firefox both of them read the light scheme, so no reading there covers a dark page.

An earlier run of all the HM rows, at a load average of about 80, passed HM13 in Chromium. In Firefox six of HM13's tests ran out of their 30 seconds without a reading, and none did in the run above.
