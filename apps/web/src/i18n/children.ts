import { Fragment, createElement, type ReactNode } from 'react';
import { MARKER_BASE, MARKER_RE, lookupText } from './translate.ts';

/** Attributes a reader sees or hears. */
const TEXT_PROPS = ['title', 'placeholder', 'aria-label', 'alt'] as const;
/** Elements whose content is not prose. */
const VERBATIM = new Set(['code', 'pre', 'script', 'style', 'textarea']);

const isText = (c: unknown): c is string | number => typeof c === 'string' || typeof c === 'number';
const isNothing = (c: unknown): boolean => c === null || c === undefined || typeof c === 'boolean';

/**
 * Translates the children of one element. Texts and elements that form a sentence are matched as a
 * whole. Every element keeps its position in the array, so React keeps its state.
 */
export function translateChildren(children: readonly ReactNode[]): readonly ReactNode[] {
  if (!children.some((c) => typeof c === 'string')) return children;
  const elements: ReactNode[] = [];
  let joined = '';
  for (const c of children) {
    if (isText(c)) joined += c;
    else if (!isNothing(c)) joined += String.fromCharCode(MARKER_BASE + elements.push(c) - 1);
  }
  const whole = lookupText(joined);
  if (whole === undefined) {
    let changed = false;
    const out = children.map((c) => {
      const hit = typeof c === 'string' ? lookupText(c) : undefined;
      if (hit !== undefined) changed = true;
      return hit ?? c;
    });
    return changed ? out : children;
  }

  const parts = whole.split(new RegExp(`(${MARKER_RE.source})`));
  const order = parts.filter((_, i) => i % 2 === 1).map((m) => m.charCodeAt(0) - MARKER_BASE);
  const texts = parts.filter((_, i) => i % 2 === 0);
  if (order.some((n, i) => n !== i)) {
    // German puts the elements in another order: only static sentences do this.
    return parts.map((p, i) => (i % 2 === 1 ? elements[p.charCodeAt(0) - MARKER_BASE] : p));
  }

  // Same order: write each stretch of text into the first text position between its elements.
  const out: ReactNode[] = [...children];
  let gap = 0;
  let written = false;
  children.forEach((c, i) => {
    if (isText(c)) {
      out[i] = written ? '' : texts[gap]!;
      written = true;
    } else if (!isNothing(c)) {
      // No text position before this element: put the text in front of it.
      if (!written && texts[gap]) out[i] = createElement(Fragment, null, texts[gap], c);
      gap += 1;
      written = false;
    }
  });
  const tail = texts[gap];
  if (!written && tail) out.push(tail);
  return out;
}

/** The props of one element with its visible texts translated; the same object when nothing changes. */
export function translateProps(type: unknown, props: Record<string, unknown>): Record<string, unknown> {
  let next = props;
  const set = (key: string, value: unknown) => {
    if (next === props) next = { ...props };
    next[key] = value;
  };
  // On components too: a router Link hands its title on to an element this runtime never sees.
  for (const key of TEXT_PROPS) {
    const v = props[key];
    const hit = typeof v === 'string' ? lookupText(v) : undefined;
    if (hit !== undefined) set(key, hit);
  }
  if (typeof type === 'string' && VERBATIM.has(type)) return next;
  const { children } = props;
  if (typeof children === 'string') {
    const hit = lookupText(children);
    if (hit !== undefined) set('children', hit);
  } else if (Array.isArray(children)) {
    const translated = translateChildren(children as ReactNode[]);
    if (translated !== children) set('children', translated);
  }
  return next;
}
