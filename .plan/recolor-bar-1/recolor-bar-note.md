# The recolor bar's lines on Home

The implementer's note for #1278 r1, on `repo/recolor-bar-1` from `cef71505a`.

## The change

In `packages/site/src/styles/home.styles.css`:

- Under 1200px the label has the bar's first line, and the text has no automatic margin. These are the issue's two recommended rules.
- Under 600px the swatches have a line of their own. This is a third rule, which the issue doesn't name.

## For the architect

1. **The two recommended rules alone don't meet property 3.** With them, the bar has three lines from 593 to 599px and four from 600px, in the three engines. The rail appears at 600px, and the bar goes from 567px wide at 599px to 456px at 600px. The issue's readings are at each 10px, so they don't show it. The third rule repairs it.
2. **Properties 1 and 4 contradict each other from 495 to 499px.** At `cef71505a` the label is already beside the controls there. Property 1 refuses that, and property 4 keeps the bar as it was under 500px. The repair follows property 1. Under 495px and from 1200px, the bar has the same pixels as before at each width that was compared.

## Evidence

- [The lines at each width, and the pixels before and after](checks/bar-lines.txt), by the [probe](probes/bar-lines.ts), in the three engines.
- [The rows on the sheet from before the repair and on four mutations](checks/witnesses.txt), in the three engines. The rows at 320, 480, 1200 and 1280px pass before the repair too, because the bar was right there. The mutations fail each of them.
- `home.node.test.ts` and `picker.node.test.ts` whole, in Chromium: 216 rows pass.

## Not checked

- Those two files whole in Firefox and WebKit, where only the rows of #1278 ran.
- Safari itself, a real tablet, a larger text size and a zoom.
