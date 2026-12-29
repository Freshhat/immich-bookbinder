import type { Locale } from '@bookbinder/shared';
import deSource from './de.txt?raw';
import { uiLocale } from './locale.ts';

/**
 * Interface translation. The components are written in English; `de.txt` maps every English text to
 * its German one and the JSX runtime (`i18n/jsx`) swaps them while rendering, so the components and
 * the server's messages stay as they are.
 *
 * A line is `English ⇒ German`. `{0}` stands for any text or element, `{0#}` for a number. The
 * German side repeats `{0}`, or picks a plural with `{0|Foto|Fotos}`. The most specific line wins.
 */
export interface Entry {
  source: string;
  target: string;
}

const PLACEHOLDER = /\{(\d+)(#)?\}/g;
const TARGET_PLACEHOLDER = /\{(\d+)(?:\|([^|{}]*)\|([^|{}]*))?\}/g;

/** Elements inside a text are carried through as one private-use character each. */
export const MARKER_BASE = 0xe000;
export const MARKER_RE = /[\uE000-\uF8FF]/;

const EDGES = [/^(\s*)([\s\S]*?)(\s*)$/, /^([\s\uE000-\uF8FF]*)([\s\S]*?)([\s\uE000-\uF8FF]*)$/];

export function parseDictionary(text: string): Entry[] {
  const out: Entry[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim() || line.startsWith('# ')) continue;
    const at = line.indexOf(' ⇒ ');
    if (at < 0) throw new Error(`Dictionary line without " ⇒ ": ${line}`);
    out.push({ source: line.slice(0, at).trim(), target: line.slice(at + 3).trim() });
  }
  return out;
}

interface Pattern {
  re: RegExp;
  /** Placeholder number of each capture group. */
  groups: number[];
  target: string;
  /** Longest literal part: a cheap test before the regular expression. */
  literal: string;
  weight: number;
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compile({ source, target }: Entry): Pattern {
  const groups: number[] = [];
  const literals: string[] = [];
  let re = '';
  let last = 0;
  for (const m of source.matchAll(PLACEHOLDER)) {
    const lit = source.slice(last, m.index);
    literals.push(lit);
    re += escapeRe(lit);
    groups.push(Number(m[1]));
    re += m[2] ? '(-?\\d[\\d.,]*|[\\uE000-\\uF8FF])' : '([\\s\\S]*?)';
    last = m.index + m[0].length;
  }
  literals.push(source.slice(last));
  re += escapeRe(source.slice(last));
  return {
    re: new RegExp(`^${re}$`),
    groups,
    target,
    literal: literals.reduce((a, b) => (b.length > a.length ? b : a), ''),
    weight: literals.join('').length,
  };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DATE_RE = new RegExp(`^(${MONTHS.map((m) => `${m}|${m.slice(0, 3)}`).join('|')}) (\\d{1,2})(?:, (\\d{4}))?$`);

/** "May 12" / "May 12, 2026" inside a server message -> "12. Mai" / "12. Mai 2026". */
function translateDate(s: string): string | undefined {
  const m = DATE_RE.exec(s);
  if (!m) return undefined;
  const month = MONTHS.findIndex((x) => x.startsWith(m[1]!));
  const d = new Date(Date.UTC(m[3] ? Number(m[3]) : 2000, month, Number(m[2])));
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', ...(m[3] ? { year: 'numeric' as const } : {}), timeZone: 'UTC' }).format(d);
}

export type Translator = (text: string) => string | undefined;

/** A translator over a dictionary: the translation, or undefined when nothing matches. */
export function createTranslator(entries: readonly Entry[]): Translator {
  const exact = new Map<string, string>();
  const patterns: Pattern[] = [];
  for (const e of entries) {
    if (/\{\d+#?\}/.test(e.source)) patterns.push(compile(e));
    else exact.set(e.source, e.target);
  }
  patterns.sort((a, b) => b.weight - a.weight);
  const cache = new Map<string, string | undefined>();

  const lookup = (core: string): string | undefined => {
    const hit = exact.get(core) ?? translateDate(core);
    if (hit !== undefined) return hit;
    for (const p of patterns) {
      if (!core.includes(p.literal)) continue;
      const m = p.re.exec(core);
      if (!m) continue;
      const values = new Map(p.groups.map((g, i) => [g, m[i + 1]!]));
      const out = p.target.replace(TARGET_PLACEHOLDER, (_, n: string, one: string | undefined, many: string | undefined) => {
        const v = values.get(Number(n)) ?? '';
        if (one !== undefined) return v === '1' ? one : many!;
        return translate(v) ?? v;
      });
      // An element must never get lost: without a place for it in the German text, keep the English one.
      const kept = [...core].filter((c) => MARKER_RE.test(c)).every((c) => out.includes(c));
      if (kept) return out;
    }
    return undefined;
  };

  function translate(text: string): string | undefined {
    if (cache.has(text)) return cache.get(text);
    const core = text.trim();
    let out: string | undefined;
    if (/[A-Za-z]/.test(core)) {
      // Whole first, then without the icons and spaces around the text.
      for (const edge of EDGES) {
        const [, lead, inner, tail] = edge.exec(text)!;
        const found = inner ? lookup(inner) : undefined;
        if (found !== undefined) {
          out = lead + found + tail;
          break;
        }
      }
    }
    if (cache.size > 5000) cache.clear();
    cache.set(text, out);
    return out;
  }
  return translate;
}

let german: Translator | undefined;

/** The text in the interface language, or undefined when it has no translation (or the interface is English). */
export function lookupText(text: string, locale: Locale = uiLocale()): string | undefined {
  if (locale !== 'de') return undefined;
  german ??= createTranslator(parseDictionary(deSource));
  return german(text);
}

/** The text in the interface language; unknown texts come back unchanged. For places JSX does not reach. */
export function t(text: string): string {
  return lookupText(text) ?? text;
}

/** `window.confirm` in the interface language. */
export function translateDialogs(): void {
  const confirm = window.confirm.bind(window);
  window.confirm = (message?: string) => confirm(message === undefined ? message : t(message));
}
