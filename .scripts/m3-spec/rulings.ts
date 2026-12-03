/**
 * The owner's rulings on baseline content that `RD-94` property 13's signals
 * don't decide, by page, each with the question it answers.
 */
export type PageRuling = Readonly<{
  /** The page's address. */
  address: string;
  question: string;
  reason: string;
  /** The page that the copy names in place of the one left out. */
  replacement: string;
}>;

export const LEFT_OUT_PAGES: readonly PageRuling[] = [
  {
    address: 'styles/motion/easing-and-duration',
    question: '450-Q4',
    reason:
      "material-x's motion comes from the springs-to-curves table of the motion overview",
    replacement: 'styles/motion/overview',
  },
  {
    address: 'styles/motion/transitions',
    question: '450-Q4',
    reason:
      "material-x's motion comes from the springs-to-curves table of the motion overview",
    replacement: 'styles/motion/overview',
  },
];
