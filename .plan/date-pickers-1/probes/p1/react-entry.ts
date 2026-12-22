import '@ydinjs/material-x/date-picker/docked-date-picker.js';
import { createElement, StrictMode, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';

Object.assign(globalThis, {
  React: {
    createElement,
    StrictMode,
    useState,
    flushSync,
    createRoot,
    hydrateRoot,
  },
});
