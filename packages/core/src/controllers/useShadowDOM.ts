import type { ControlledElement } from '../element.ts';

/**
 * Attaches an open shadow root, adopts stylesheets, and clones template
 * content into the host.
 *
 * @remarks This helper is intended for constructor-time, single use on a host.
 * It accepts only `CSSStyleSheet` instances; packages that import styles in a
 * different shape should normalize them outside `@ydinjs/core`.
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
  // with them. The focused element's place in that tree is focused again in
  // the template's tree, which a serialized root repeats after its leading
  // style elements.
  const focused = host.shadowRoot && placeOf(host.shadowRoot);
  const root = host.attachShadow({ mode: 'open', ...init });
  root.adoptedStyleSheets = styles as CSSStyleSheet[];

  for (const template of templates) {
    root.append(template.content.cloneNode(true));
  }

  if (focused) {
    // Goes down from the root, by the indices.
    let target: Element | ShadowRoot | undefined = root;

    for (const index of focused) {
      target = target?.children[index];
    }

    // After the constructor, whose hooks make the element focusable: an
    // anchor takes the focus only once it has its `href`.
    queueMicrotask(() =>
      (target as HTMLElement | undefined)?.focus({ preventScroll: true }),
    );
  }

  return root;
}

/** The focused element's indices, from the root down, or `undefined`. */
function placeOf(root: ShadowRoot): number[] | undefined {
  const place: number[] = [];

  // Goes up from the focused element. A child of the root has no parent
  // element. The root's style elements aren't in the template's tree.
  for (
    let element = root.activeElement;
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

  return place.length > 0 ? place : undefined;
}
