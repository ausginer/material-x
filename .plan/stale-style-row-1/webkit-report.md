# The report to WebKit: a change of `prefers-reduced-motion` is missed after WebKit frees memory

The owner chose on 2026-12-24 to report the fault of #671 to WebKit, and he sends the report himself. This file is its text, for a new bug on [bugs.webkit.org](https://bugs.webkit.org/enter_bug.cgi?product=WebKit). The description is plain text and the page is an attachment. The page was run as it is here, with [`report-page.mjs.txt`](probes/report-page.mjs.txt), and the readings are in [`report-page.txt`](checks/report-page.txt).

On 2026-12-24, five searches of WebKit's bugs found no report of this fault. Two open bugs are near it and have another cause: [168491](https://bugs.webkit.org/show_bug.cgi?id=168491), where the change event doesn't fire while Safari is in the background, and [286265](https://bugs.webkit.org/show_bug.cgi?id=286265), where WebKitGTK doesn't follow GNOME's setting. Here the event fires.

## Fields

- **Product:** WebKit
- **Component:** CSS
- **Version:** WebKit Nightly Build
- **Summary:** After a memory pressure release, a prefers-reduced-motion change doesn't invalidate the document's style

## Description

```text
When WebKit releases memory, it drops the document's style resolver. If prefers-reduced-motion changes before the page's next style computation, the @media rules that depend on it are not applied. matchMedia() has the new result and the change event fires, but the elements keep their old style until something else invalidates it.

Steps to reproduce

1. Open the attached page, with prefers-reduced-motion at no-preference. It allocates 1800 MB, so that the web process is over the limit at which WebKit's memory timer releases critical memory (half of 3 GB).
2. Leave the page alone for 40 seconds. The timer runs every 30 seconds, so it runs at least once. Nothing in the page may compute style in this time.
3. Turn prefers-reduced-motion on, for example with Web Inspector's override of the user preference.

Expected result

The page's background is orange, and the page says:
  at the change: matches: true, background: rgb(255, 165, 0)
  two frames later: matches: true, background: rgb(255, 165, 0)

Actual result

The page's background stays white, and the page says:
  at the change: matches: true, background: rgb(255, 255, 255)
  two frames later: matches: true, background: rgb(255, 255, 255)

With #0 at the end of the page's address, the page allocates nothing, and the result is the expected one.

On a similar page, the change was missed in 4 of 4 tries, 2 to reduce and 2 to no-preference. It was missed in 0 of 4 when a script computed the style of a new element directly before the change, and in 0 of 4 when the page held no memory.

Version

Playwright's build of WebKit 27.2 (Playwright's revision 2388), headless, on Linux x86_64. The setting was changed through the inspector protocol, with Playwright's page.emulateMedia(). I have not tried Safari, macOS or iOS, or a change of the system's setting.

What I think happens, from reading main at 10475defd5fd6d7b7fe17a7279cd3245f7a8e8c5

- releaseCriticalMemory() in page/MemoryRelease.cpp calls styleScope().releaseMemory() for each document. Scope::releaseMemory() calls clearResolver(), and invalidates no style.
- Page::accessibilitySettingsDidChange() calls DocumentScope::evaluateMediaQueriesForAccessibilitySettingsChange(). It collects its resolvers with resolverIfExists(), so a document without a resolver is skipped, and nothing is invalidated.
- The next resolver evaluates the media queries with the new setting, so later evaluations see no change either.

In one try each, a change of prefers-color-scheme and a change of the viewport's width were not missed under the same conditions.
```

## Attachment

```html
<!doctype html>
<title>A media query change after WebKit frees memory</title>
<style>
  :root {
    background: white;
  }
  @media (prefers-reduced-motion: reduce) {
    :root {
      background: orange;
    }
  }
</style>
<pre id="log"></pre>
<script>
  // More than 1.5 GB, written to, so that WebKit's memory timer frees memory.
  // Open the page with #0 to hold nothing.
  const megabytes = location.hash ? Number(location.hash.slice(1)) : 1800;
  const held = [];
  for (let n = 0; n < megabytes / 100; n++) {
    const block = new Uint8Array(100 * 1024 * 1024);
    for (let i = 0; i < block.length; i += 4096) block[i] = (i % 251) + 1;
    held.push(block);
  }
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  const read = () =>
    `matches: ${query.matches}, background: ${getComputedStyle(document.documentElement).backgroundColor}\n`;
  query.addEventListener('change', () => {
    const atChange = read();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        log.textContent +=
          'at the change: ' + atChange + 'two frames later: ' + read();
      }),
    );
  });
</script>
```
