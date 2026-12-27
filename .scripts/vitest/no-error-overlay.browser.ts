/**
 * Every browser project's first setup file. It hides Vite's error overlay in
 * the tester frame, as `HIDE_ERROR_OVERLAY` in `vitest-config.ts` does in the
 * orchestrator's page, which also says why.
 */
document.head.append(
  Object.assign(document.createElement('style'), {
    textContent: 'vite-error-overlay { display: none !important; }',
  }),
);

export {};
