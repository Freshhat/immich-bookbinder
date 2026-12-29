import * as runtime from 'react/jsx-dev-runtime';
import type { ElementType, Key } from 'react';
import { translateProps } from '../children.ts';

/** The development twin of `jsx-runtime.ts`. */
export const Fragment = runtime.Fragment;

type DevRuntime = { jsxDEV: (type: ElementType, props: unknown, key: Key | undefined, isStatic: boolean, source?: unknown, self?: unknown) => unknown };

export function jsxDEV(type: ElementType, props: Record<string, unknown>, key: Key | undefined, isStatic: boolean, source?: unknown, self?: unknown) {
  return (runtime as unknown as DevRuntime).jsxDEV(type, translateProps(type, props), key, isStatic, source, self);
}
