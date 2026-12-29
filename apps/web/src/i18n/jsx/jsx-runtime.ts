import * as runtime from 'react/jsx-runtime';
import type { ElementType, Key } from 'react';
import { translateProps } from '../children.ts';

/**
 * React's JSX runtime with the interface texts translated on the way (see `i18n/translate.ts`).
 * `vite.config.ts` points the web app's own components here; `packages/pages` names React's runtime
 * itself, so the printed pages never pass through.
 */
export const Fragment = runtime.Fragment;

export function jsx(type: ElementType, props: Record<string, unknown>, key?: Key) {
  return runtime.jsx(type, translateProps(type, props), key);
}

export function jsxs(type: ElementType, props: Record<string, unknown>, key?: Key) {
  return runtime.jsxs(type, translateProps(type, props), key);
}
