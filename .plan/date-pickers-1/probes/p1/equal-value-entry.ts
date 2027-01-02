import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';

Object.assign(globalThis, {
  React: {
    h: createElement,
    useEffect,
    useMemo,
    useRef,
    useState,
    flushSync,
    createRoot,
    hydrateRoot,
  },
});
