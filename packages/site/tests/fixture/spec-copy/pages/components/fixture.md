# Fixture

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/fixture/overview>
- Specs: <https://m3.material.io/components/fixture/specs>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified. Page release 2000-01-01_00-00-00, pulled on 2000-01-01.

Left out of this copy:

- "Baseline" and its parts, Specs tab — <https://m3.material.io/components/fixture/specs#baseline>

The _fixture_ opens with **marks**, `code`, a [link](https://example.com/), and an escaped \*

## Overview

Text <script>window.fixtureScript = true</script> and <img src=x onerror="window.fixtureOnerror = true"> and <a href="javascript:window.fixtureLink = true">a link</a> and <style>body { display: none }</style> and a<br>break.

Addresses: [one](javascript:alert(1)), [two](JAVASCRIPT:alert(1)), [three](java&#9;script:alert(1)), [four](vbscript:x), [five](data:text/html;base64,PGI+eDwvYj4=), ![six](javascript:alert(2)), ![seven](data:image/svg+xml;base64,PHN2Zy8+), [eight](https://example.com/) and ![nine](https://example.com/nine.png).

![ten](<javascript:alert(3)>) — size not given, `just m3-spec-images components/fixture` → `.m3-spec-cache/images/components/fixture/overview-1.png`

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A text beside a video.

**Do**

<!-- m3-spec:cell {"share":2} -->

Video: A video — 1352×600, <https://example.com/ten.mp4>

**Caution**

Its caption.

<!-- /m3-spec:row -->

Video: A script — 1352×600, <javascript:alert(3)>

![An image](<https://example.com/eleven.png>) — 1352×600, `just m3-spec-images components/fixture` → `overview-1.png`

**A custom name**

### Specs

A heading with a tab's name before the tab's own.

## Specs

<!-- m3-spec:tokens {"type":"TOKEN_TABLE"} -->
Token values from tproc's store at release 2000-01-01_00-00-00, in the rendered context.

| Token | Value |
| --- | --- |
| `md.comp.fixture.container.color` | `#FFFFFF` |
<!-- /m3-spec:tokens -->

Back to the [group](../components.md).
