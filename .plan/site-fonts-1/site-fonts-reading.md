# How the site's pages may load their fonts — a reading for #804's Q1

By the architect, 2026-12-16, on `repo/site-fonts-1`, of the site's build at `4f53bc042`. It answers two ideas that the owner proposed for #804's Q1: that a page waits for its fonts behind a loading indicator, and that the site serves the fonts itself. The choice is his, in the issue.

The output is in [font-wait.txt](checks/font-wait.txt) and [fitted-face.txt](checks/fitted-face.txt), with their probes in `probes/`.

## What a visitor gets

Home in a window 412px wide, on a first visit unless the column says otherwise. Each time is when the page's text appears, from the click, and the two numbers are the fastest and the slowest of Chromium, Firefox and WebKit. A jump is a move of more than 8px after that.

| The page | Fast connection | Slow connection | Google never answers | The font files never come | Second page, slow, a day later |
| --- | --- | --- | --- | --- | --- |
| As it is today | 0.3–0.5 s, jumps 41px | 1.3–1.7 s, jumps 41px at 2.2–3.1 s | **blank** | 0.3–0.5 s, in Arial | 0.8–1.4 s |
| (a) fitted fallback fonts | 0.2–0.5 s, jumps in Firefox and WebKit | 1.3–1.5 s, jumps in Firefox and WebKit | **blank** | 0.2–0.4 s, in Arial | 0.8–1.4 s |
| (b) optional fonts | 0.3–0.5 s, Arial in Chromium, jumps in the others | 1.3–1.5 s, Arial in Chromium and Firefox, jumps in WebKit | **blank** | 0.2–0.4 s, in Arial | 0.9–1.4 s |
| Waits for Google's fonts, with no limit | 0.3–0.8 s | 2.2–2.9 s | **blank** | **the indicator, for ever** | 0.9–1.5 s |
| Waits for Google's fonts for at most 3 s, and Google's style sheets hold nothing back | 0.3–0.9 s | 2.2–2.7 s | 3.1–3.3 s, in Arial | 3.1–3.2 s, in Arial | 0.9–1.8 s |
| The site's own fonts, without a wait | 0.2–0.3 s, jumps in Firefox and WebKit | 1.2–1.4 s, jumps 41px at 1.8 s | as on a fast connection | 0.3–0.4 s, in Arial | 1.0–1.1 s |
| **The site's own fonts, and waits for at most 3 s** | **0.2–0.5 s** | **1.7–1.9 s** | **as on a fast connection** | **3.1–3.2 s, in Arial** | **1.0–1.1 s** |
| The site's own fonts inside a style sheet | 0.2–0.3 s, jumps in Chromium and WebKit | 1.7–2.1 s, jumps in Chromium and WebKit | as on a fast connection | **blank** | 0.8–1.0 s |
| The site's own fonts inside each page | 0.2 s, jumps in Chromium and WebKit | 1.6–1.8 s, jumps in Chromium and WebKit | as on a fast connection | can't happen | 1.6–1.7 s |

- **Within 10 minutes, no second page waits or jumps** in any form, except that waiting for Google's fonts shows WebKit's indicator for 0.1 s to 0.2 s.
- **On a very slow connection,** 0.4 Mbit/s, today's page shows its text at 3.4–4.0 s and jumps at 6.9–8.2 s. With its own fonts and the wait, it shows its text at 4.7–4.8 s, in Arial and without a jump, because the limit ends the wait.
- **With scripts disabled,** nothing can wait. A page that loads Google's fonts stays blank when Google doesn't answer. A page with its own fonts shows its text at once, and can jump once, as today's does.
- **On `/spec/` at 1280px** the order of the forms is the same. Today's page jumps by 97px in Chromium and 60px in Firefox. The page that waits for its own fonts doesn't jump.

**The owner chose the site's own fonts with the wait, option (d), on 2026-12-16** ([`repo:RD-183`](../decisions/RD-183.md), [plan](site-fonts-plan.md)).

## Findings

1. **Today, when Google's font service doesn't answer, the page stays blank.** Its style sheets are in the head, and a browser draws nothing until they have loaded or failed. Nothing was drawn in 60 s in any engine. Options (a) and (b) keep this. When Google refuses at once, the page is drawn in Arial.
2. **Waiting for Google's fonts as the page loads them today is a bad trade.** The same two style sheets hold back the indicator too, so a slow Google shows a blank page and not an indicator. Without a limit, a visitor whose font files never come never sees the text. On the slow connection the text comes 0.9 s to 1.2 s later than today.
3. **Waiting for the site's own fonts is a good one.** In every case with scripts, in each engine, nothing moved. The text comes as early as today on a fast connection, and 0.3 s to 0.4 s later on the slow one. From then on the page is final, where today's jumps 0.4 s to 1.1 s later still. Against its own fonts without a wait, the wait costs about half a second on the slow connection.
4. **The wait needs a limit.** With 3 s, a page whose fonts are late or never come shows its text in Arial at about 3 s and keeps Arial until the visitor opens the next page, so nothing moves under him. 3 s is the value read and not a measured best.
5. **The wait needs a script.** A browser waits for the page's style sheets but not for the fonts that they name. Fonts held as data inside a style sheet came with it, and Chromium and WebKit still drew a first frame in Arial and then jumped.
6. **Fonts inside each page cost about 152 kB on every page,** because no other page can use them again. The second page on the slow connection takes 1.6 s to 1.7 s and not 1.0 s.
7. **Option (a) doesn't work as the issue recommended it.** Firefox and WebKit draw plain Arial, not the fitted face, while the web font loads. Firefox uses the fitted face once a script has loaded it, and Home then holds still, but `/spec/` still jumps by 60px. WebKit on Linux doesn't use it even then. The recommendation rested on a reading in Chromium alone.
8. **Option (b) depends on chance and engine.** WebKit swaps the fonts anyway, and Firefox does on some loads.
9. **A visitor rarely sees the indicator.** Material asks for none under 200 ms. With the site's own fonts, only a first visit on a slow connection, or fonts that don't come, show it.

## What it costs to serve the fonts from the site

- **Bytes.** The four Latin files are the ones that Google sends today: Roboto Flex 84,764, Roboto 43,136, Roboto Mono 12,680 and the icons 8,248, together 148,828 bytes. A visitor downloads them once, from the site instead of from Google. Each page's HTML grows by about 1.7 kB gzipped, for the rules that name them: Home from 34,175 to 35,916 bytes and `/spec/` from 17,535 to 19,269.
- **Cache.** GitHub Pages tells a browser to keep a file for 10 minutes, and Google for a year. A later visit asks again whether the files have changed, without downloading them. On the slow connection, that visit's text came about 0.15 s later in Chromium and Firefox, and 0.3 s earlier in WebKit.
- **Licences.** Roboto, Roboto Flex and Roboto Mono are under the SIL Open Font License 1.1, and Material Symbols is under Apache 2.0. Both allow the site to host the files, with the licence texts beside them.
- **Upkeep.** Google cuts the icon font to the icons that the pages name. Served from the site, that cut is the repository's: a page that names a new icon needs a new file. Google's updates of the fonts arrive only when the repository takes them.
- **Privacy.** A visitor's browser no longer asks Google for fonts. The pages of `/spec/` still load their images from Google's storage, as a visitor scrolls to them. _(Corrected 2026-12-16: the first text said that the browser no longer contacts Google.)_

## What it changes in the record

- **`repo:RD-139` property 7:** its last sentence, that the page loads each family as Storybook loads its fonts. The typefaces, the axes and the weights stay.
- **`repo:RD-48` property 5:** its last sentence, which says the same of Roboto, Roboto Mono and Material Symbols.
- **`repo:RD-139` property 8** stays. A build reads no font from the network, so the files are in the repository or come from a package.
- **`repo:RD-143`** stays. It rejected the site's own fonts only as a means for the build's serialization.
- **#767:** the site's pages would ask Google for no font, so what is left of its first property is the spec pages' images. _(Corrected 2026-12-16: the first text said that the pages would ask Google for nothing.)_ Its sentence that a visitor's fonts load as today would be false. The rows that read a layout would read it in the site's typefaces, and its second property still asks for that reading. It is amended when the answer is known, and not before.

A decision records these when the owner has answered.

## Limits

- **The connection is a model,** and the machine ran other work. The times compare the forms and don't predict a visitor's. An earlier run on a busier machine isn't cited.
- **Whether a load jumps depends on what comes first,** so a form that jumps didn't do so on each load. WebKit's `/spec/` at 1280px showed no jump today in this run, and jumps by 97px when the fonts come after its first frame ([readings](../site-home-1/checks/font-replacement.txt)).
- **The indicator was a plain spinner.** `mx-loading-indicator` before its script has run wasn't read here. It was read afterwards, in [a throwaway build of option (d)](checks/wait-prototype.txt).
- **Safari, a real phone, and a system whose fallback font isn't Arial weren't read.**
