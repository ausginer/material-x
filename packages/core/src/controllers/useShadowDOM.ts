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
 * or in the root of a component inside, has it again in the new tree, on three
 * conditions:
 *
 * - The new tree has the same elements in the same places, once the
 *   constructors have run.
 * - The components inside are defined before the host or in the same task, as
 *   they are when the host's module imports theirs.
 * - The page's script hasn't moved the focus in the meantime. An element that
 *   the script focused keeps the focus.
 *
 * Without the first one, nothing gets the focus, or another control at that
 * place does. Without the second one, nothing gets it.
 *
 * @param host - Host element that should receive a shadow root.
 * @param templates - Templates whose contents should be cloned into the root.
 * @param styles - Stylesheets to adopt into the shadow root, as
 * `CSSStyleSheet` instances only. A package whose styles have another form
 * converts them first.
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

      // The upgrade left the document with nothing focused, so the page's
      // script has focused the element that has the focus now.
      if (document.activeElement !== document.body) {
        return;
      }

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
  // A focused element comes before the pending focus, here and in the roots
  // inside, because the page's script has focused it since.
  const isPending = !root.activeElement && pending?.host.getRootNode() === root;
  const focused = isPending ? pending!.host : root.activeElement;

  if (!focused) {
    return undefined;
  }

  const inner = isPending
    ? pending!.place
    : focused.shadowRoot?.activeElement && placeOf(focused.shadowRoot);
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
