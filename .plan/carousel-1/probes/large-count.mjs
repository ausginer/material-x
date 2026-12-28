/**
 * How many large items a carousel shows, and how wide they are, by three rules
 * for a small `largemaxwidth`. It computes with the formulas of
 * `packages/material-x/src/carousel/Arrangement.ts` at `5848d465d` and opens
 * no browser.
 *
 * - `now`: the fewest large items that keep to the limit, as the source has it.
 * - `rounded`: then fewer, until the rounded widths have the large item wider
 *   than the next one.
 * - `steady`: then fewer, until the large item is wider than the next one also
 *   when the next one takes all that the rounding can leave.
 *
 * node .plan/carousel-1/probes/large-count.mjs
 */
const GAP = 8;
const LAYOUTS = ['multi-browse', 'hero', 'center-aligned-hero'];
const LIMITS = [40, 64, 70, 80, 96, 120, 200, 560];

const smallOf = (room) => Math.min(56, Math.max(40, room * 0.15));
const smallCountOf = (layout) => (layout === 'center-aligned-hero' ? 2 : 1);

/** The large width before it is rounded down. */
function getLarge(layout, room, count) {
  const small = smallOf(room);

  if (layout === 'multi-browse') {
    return (room - 1.5 * small - (count + 1) * GAP) / (count + 0.5);
  }

  const smallCount = smallCountOf(layout);
  return (room - smallCount * small - (count + smallCount - 1) * GAP) / count;
}

/** The large width, and the width of the widest item that isn't large. */
function getWidths(layout, room, count) {
  const large = Math.floor(getLarge(layout, room, count));

  if (layout === 'multi-browse') {
    const rest = room - count * large - smallOf(room) - (count + 1) * GAP;
    return [large, rest];
  }

  const smallCount = smallCountOf(layout);
  const gaps = (count + smallCount - 1) * GAP;
  return [large, (room - count * large - gaps) / smallCount];
}

function countNow(layout, room, limit) {
  const small = smallOf(room);
  const smallCount = smallCountOf(layout);
  const count =
    layout === 'multi-browse'
      ? (room - 1.5 * small - GAP - limit / 2) / (limit + GAP)
      : (room - smallCount * small - (smallCount - 1) * GAP) / (limit + GAP);
  return Math.max(1, Math.ceil(count));
}

function countWhile(isTooNarrow) {
  return (layout, room, limit) => {
    let count = countNow(layout, room, limit);

    while (count > 1 && isTooNarrow(layout, room, count)) {
      count -= 1;
    }

    return count;
  };
}

const RULES = {
  now: countNow,
  rounded: countWhile((layout, room, count) => {
    const [large, next] = getWidths(layout, room, count);
    return large <= next;
  }),
  steady: countWhile((layout, room, count) => {
    const small = smallOf(room);
    const least =
      layout === 'multi-browse'
        ? small + 2 * count + 2
        : small + count / smallCountOf(layout) + 1;
    return getLarge(layout, room, count) < least;
  }),
};

console.log(
  'Every width of the carousel from 173 to 4000. "Not wider": the large item is no wider than the next one. "Falls": the carousel gets 1px wider and shows fewer large items. "Differs": the number of large items isn\'t that of the source. The greatest large width is for a carousel up to 1300, and up to 4000.',
);

for (const layout of LAYOUTS) {
  for (const [name, getCount] of Object.entries(RULES)) {
    console.log('\n' + layout + ', ' + name);

    for (const limit of LIMITS) {
      let notWider = 0;
      let falls = 0;
      let differs = 0;
      let greatest = 0;
      let greatestNarrow = 0;
      let last = 0;
      let first = 0;

      for (let width = 173; width <= 4000; width += 1) {
        const room = width - 32;
        const count = getCount(layout, room, limit);
        const [large, next] = getWidths(layout, room, count);
        notWider += large <= next ? 1 : 0;
        first ||= large <= next ? width : 0;
        falls += count < last ? 1 : 0;
        differs += count === countNow(layout, room, limit) ? 0 : 1;
        greatest = Math.max(greatest, large);
        greatestNarrow = width > 1300 ? greatestNarrow : greatest;
        last = count;
      }

      console.log(
        '  limit ' +
          String(limit).padStart(3) +
          ': not wider ' +
          notWider +
          (first ? ' (first at ' + first + ')' : '') +
          ', falls ' +
          falls +
          ', differs ' +
          differs +
          ', greatest ' +
          greatestNarrow +
          ' and ' +
          greatest,
      );
    }
  }
}

console.log(
  '\nWith one large item, the widest carousel whose large item is no wider than the next one:',
);

for (const layout of LAYOUTS) {
  let widest = 0;

  for (let width = 112; width < 400; width += 1) {
    const [large, next] = getWidths(layout, width - 32, 1);
    widest = large <= next ? width : widest;
  }

  console.log('  ' + layout + ': ' + widest);
}

console.log('\nmulti-browse, as large items x width / medium / small:');

for (const [width, limit] of [
  [400, 70],
  [412, 70],
  [412, 80],
  [412, 120],
  [412, 200],
  [1080, 75],
  [1240, 80],
  [1280, 84],
  [3932, 121],
]) {
  const room = width - 32;
  const shown = Object.entries(RULES).map(([name, getCount]) => {
    const count = getCount('multi-browse', room, limit);
    const [large, next] = getWidths('multi-browse', room, count);
    return (
      name +
      ' ' +
      count +
      ' x ' +
      large +
      ' / ' +
      next.toFixed(1) +
      ' / ' +
      smallOf(room).toFixed(1)
    );
  });
  console.log('  ' + width + 'px, limit ' + limit + ': ' + shown.join('; '));
}
