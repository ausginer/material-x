/**
 * A FAB colour: its attributes, the packages that give its colours at rest
 * and extended, and the Material sets whose hovered elevation it draws. The
 * colour packages don't select an elevation: the default colour's package
 * names its set's levels by hand, so a row compares with the set's own token.
 */
export type FABColorCase = Readonly<{
  name: string;
  color: 'primary' | 'secondary' | null;
  tonal: boolean;
  contract: string;
  extendedContract: string;
  set: string;
  extendedSet: string;
}>;

export const FAB_COLOR_CASES: readonly FABColorCase[] = [
  {
    name: 'default',
    color: null,
    tonal: false,
    contract: 'fab.color.default',
    extendedContract: 'fab.extended.tertiary',
    set: 'md.comp.fab.tertiary',
    extendedSet: 'md.comp.extended-fab.tertiary',
  },
  {
    name: 'primary',
    color: 'primary',
    tonal: false,
    contract: 'fab.color.primary',
    extendedContract: 'fab.extended.primary',
    set: 'md.comp.fab.primary',
    extendedSet: 'md.comp.extended-fab.primary',
  },
  {
    name: 'secondary',
    color: 'secondary',
    tonal: false,
    contract: 'fab.color.secondary',
    extendedContract: 'fab.extended.secondary',
    set: 'md.comp.fab.secondary',
    extendedSet: 'md.comp.extended-fab.secondary',
  },
  {
    name: 'tonal',
    color: null,
    tonal: true,
    contract: 'fab.tonal.tertiary',
    extendedContract: 'fab.extended.tonal.tertiary',
    set: 'md.comp.fab.tertiary-container',
    extendedSet: 'md.comp.extended-fab.tertiary-container',
  },
  {
    name: 'tonal primary',
    color: 'primary',
    tonal: true,
    contract: 'fab.tonal.primary',
    extendedContract: 'fab.extended.tonal.primary',
    set: 'md.comp.fab.primary-container',
    extendedSet: 'md.comp.extended-fab.primary-container',
  },
  {
    name: 'tonal secondary',
    color: 'secondary',
    tonal: true,
    contract: 'fab.tonal.secondary',
    extendedContract: 'fab.extended.tonal.secondary',
    set: 'md.comp.fab.secondary-container',
    extendedSet: 'md.comp.extended-fab.secondary-container',
  },
];

/** A FAB size: its attribute, and the packages that give its sizes. */
export type FABSizeCase = Readonly<{
  name: 'default' | 'medium' | 'large';
  attribute: 'medium' | 'large' | null;
  contract: string;
  extendedContract: string;
  /** The extended size's Material set, whose spaces no package selects. */
  extendedSet: string;
}>;

export const FAB_SIZE_CASES: readonly FABSizeCase[] = [
  {
    name: 'default',
    attribute: null,
    contract: 'fab.size.default',
    extendedContract: 'fab.extended.small',
    extendedSet: 'md.comp.extended-fab.small',
  },
  {
    name: 'medium',
    attribute: 'medium',
    contract: 'fab.size.medium',
    extendedContract: 'fab.extended.medium',
    extendedSet: 'md.comp.extended-fab.medium',
  },
  {
    name: 'large',
    attribute: 'large',
    contract: 'fab.size.large',
    extendedContract: 'fab.extended.large',
    extendedSet: 'md.comp.extended-fab.large',
  },
];
