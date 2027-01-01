/** The language of the nearest `lang` attribute, across shadow roots. */
export function getLanguage(host: Element): string | undefined {
  let element: Element | undefined = host;

  while (element) {
    const language = element.getAttribute('lang');

    if (language !== null) {
      return language || undefined;
    }

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const { host: shadowHost } = element.getRootNode() as Partial<ShadowRoot>;
    element = element.parentElement ?? shadowHost;
  }

  return undefined;
}
