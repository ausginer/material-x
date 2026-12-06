# Witnesses of the search plan's "Witnesses for the implementer's report":
# each mutation is applied to the source, the rows that must catch it run in
# Chromium, and the source is restored. Run from the repository root:
#
#   python3 .plan/search-1/checks/witnesses/mutate.py
import pathlib, subprocess

ROOT = pathlib.Path('packages/material-x')
OUT = pathlib.Path('.plan/search-1/checks/witnesses')
VIEW_TPL = 'src/search/search-view.tpl.html'
VIEW_TS = 'src/search/search-view.ts'
BAR_TPL = 'src/search/search-bar.tpl.html'
VIEW_CSS = 'src/search/styles/view/main.styles.css'

MUTATIONS = [
    ('field-type-search', VIEW_TPL, 'type="text"', 'type="search"',
     'browser', 'tests/search/search-view.browser.test.ts', 'should keep the text'),
    ('no-autofocus', VIEW_TPL, '      autofocus\n', '',
     'browser', 'tests/search/search-view.browser.test.ts', 'should focus the field with a focusable lead'),
    ('no-closedby', VIEW_TS, "value === 'docked' ? 'any' : 'closerequest'", "'closerequest'",
     'browser', 'tests/search/search-view.browser.test.ts', 'by scrim'),
    ('no-host-close', VIEW_TS, "this.dispatchEvent(new Event('close'));", '',
     'browser', 'tests/search/search-view.browser.test.ts', 'should fire close once at the host'),
    ('trail-outside-button', BAR_TPL,
     '  <slot class="trail" name="trail"></slot>\n</button>',
     '</button>\n<slot class="trail" name="trail"></slot>',
     'browser', 'tests/search/search-bar.browser.test.ts', 'on a click on the trail'),
    ('docked-width-not-clamped', VIEW_CSS,
     """  inline-size: clamp(
    var(--_docked-container-min-width),
    anchor-size(width) + 2 *
      (var(--_bar-contained-leading-margin) - var(--_contained-leading-margin)),
    var(--_docked-container-max-width)
  );""",
     """  inline-size: calc(
    anchor-size(width) + 2 *
      (var(--_bar-contained-leading-margin) - var(--_contained-leading-margin))
  );""",
     'spec', 'tests/search/search-view.spec.browser.test.ts', 'should widen the header'),
    ('full-screen-bar-margins-24px', VIEW_CSS,
     """  margin-inline: var(--_contained-leading-margin)
    var(--_contained-trailing-margin);""",
     """  margin-inline: var(--_bar-contained-leading-margin)
    var(--_bar-contained-leading-margin);""",
     'spec', 'tests/search/search-view.spec.browser.test.ts', 'should place the bar at the margins'),
]

for name, file, old, new, project, test, pattern in MUTATIONS:
    path = ROOT / file
    source = path.read_text()
    assert source.count(old) == 1, (name, 'mutation site not found once')
    path.write_text(source.replace(old, new))
    try:
        run = subprocess.run(
            ['aube', 'exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts',
             '--project', project, test, '-t', pattern],
            cwd=ROOT, capture_output=True, text=True)
    finally:
        path.write_text(source)
    lines = [l for l in (run.stdout + run.stderr).splitlines()
             if any(k in l for k in ('✓', '×', 'Tests ', 'FAIL', 'AssertionError'))]
    (OUT / f'{name}.txt').write_text(
        f'mutation: {name} in {file}\nrows: {test} -t "{pattern}"\nexit: {run.returncode}\n\n'
        + '\n'.join(lines) + '\n')
    print(name, 'exit', run.returncode, [l for l in lines if 'Tests ' in l])
