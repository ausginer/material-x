import type { ControlledElement } from '../element.ts';

/** In a place, the step from an element into its shadow root. */
const INTO_ROOT = -1;

/**
 * The focus that an upgrade took from a control and hasn't given back yet.
 */
type PendingFocus = Readonly<{
  /** The element that upgraded. */
  host: Element;
  /** The control's place in the host's root. */
  place: readonly number[];
}>;

// One variable is enough, because a document has one focused element.
let pending: PendingFocus | undefined;

/**
 * Gives a host an open shadow root with the content of its templates and its
 * stylesheets. Call it once for a host, in the host's constructor.
 *
 * On a prerendered page, the HTML has already given the host a root, and the
 * new tree replaces that root's content. The control that had the focus there,
 * or in the root of a component inside, has it again in the new tree, when the
 * new tree has the same elements in the same places.
 *
 * @remarks It accepts only `CSSStyleSheet` instances; packages that import
 * styles in a different shape should normalize them outside `@ydinjs/core`.
 *
 * @param host - Host element that should receive a shadow root.
 * @param templates - Templates whose contents should be cloned into the root.
 * @param styles - Stylesheets to adopt into the shadow root.
 * @param init - Additional shadow root init options.
 */
export function useShadowDOM(
  host: ControlledElement,
  templates: readonly HTMLTemplateElement[],
  styles: readonly CSSStyleSheet[],
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  // Attaching over a declarative root removes its children, and the focus
  // with them.
  const place = host.shadowRoot && placeOf(host.shadowRoot);
  const root = host.attachShadow({ mode: 'open', ...init });
  root.adoptedStyleSheets = styles as CSSStyleSheet[];

  for (const template of templates) {
    root.append(template.content.cloneNode(true));
  }

  if (place) {
    const focus: PendingFocus = { host, place };
    pending = focus;

    // After the constructor, whose hooks make the element focusable: an
    // anchor takes the focus only once it has its `href`. It is also after the
    // upgrades of the same task, which define the components on the way down.
    queueMicrotask(() => {
      // An outer element that upgraded in the meantime took the focus over, and
      // this root is out of the document.
      if (pending !== focus) {
        return;
      }

      pending = undefined;
      let target: Element | ShadowRoot | null | undefined = root;

      for (const index of place) {
        target =
          index === INTO_ROOT
            ? (target as Element | undefined)?.shadowRoot
            : target?.children[index];
      }

      (target as HTMLElement | null | undefined)?.focus({
        preventScroll: true,
      });
    });
  }

  return root;
}

/**
 * The place of the focused control, or of the one whose focus is pending, as
 * the indices from the root down, through the roots of the components inside.
 */
function placeOf(root: ShadowRoot): readonly number[] | undefined {
  const isPending = pending?.host.getRootNode() === root;
  const focused = isPending ? pending!.host : root.activeElement;

  if (!focused) {
    return undefined;
  }

  const inner = isPending
    ? pending!.place
    : focused.shadowRoot && placeOf(focused.shadowRoot);
  const place = inner ? [INTO_ROOT, ...inner] : [];

  // Goes up from the focused element. A child of the root has no parent
  // element. The root's style elements aren't in the template's tree, which a
  // serialized root repeats after them.
  for (
    let element: Element | null = focused;
    element;
    element = element.parentElement
  ) {
    place.unshift(
      (element.parentElement
        ? [...element.parentElement.children]
        : [...root.children].filter(({ localName }) => localName !== 'style')
      ).indexOf(element),
    );
  }

  return place;
}
