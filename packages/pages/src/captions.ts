import type { BookAsset, Locale, PhotoLabels } from '@bookbinder/shared';
import { countryNameIn, formatDateIn, formatDateRangeIn, formatShortDateIn, photographsLabelIn } from '@bookbinder/shared';

function parse(iso: string | undefined): Date | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** "May 12, 2026" / "12. Mai 2026" */
export function formatTakenDate(iso: string | undefined, locale: Locale = 'en'): string {
  return formatDateIn(locale, iso);
}

/** "May 12 – 21, 2026" / "12.–21. Mai 2026", "" when unknown. */
export function dateRangeLabel(assets: Iterable<Pick<BookAsset, 'takenAt'>>, locale: Locale = 'en'): string {
  let lo: string | undefined;
  let hi: string | undefined;
  for (const a of assets) {
    if (!parse(a.takenAt)) continue;
    if (!lo || a.takenAt! < lo) lo = a.takenAt;
    if (!hi || a.takenAt! > hi) hi = a.takenAt;
  }
  return formatDateRangeIn(locale, lo, hi);
}

/** Place for a photo: "Lisbon, Portugal" / "Lisbon" / "Portugal" / "". Cities come from Immich as-is, countries follow the locale. */
export function placeLabel(asset: Pick<BookAsset, 'city' | 'country'> | undefined, locale: Locale = 'en'): string {
  if (!asset) return '';
  return [asset.city, asset.country && countryNameIn(locale, asset.country)].filter((s): s is string => Boolean(s && s.trim())).join(', ');
}

/** The Immich description of the first photo that has one, or "". */
export function describedCaption(assets: readonly (BookAsset | undefined)[]): string {
  return assets.find((a) => a?.description?.trim())?.description?.trim() ?? '';
}

/**
 * Caption for a page's photos when the user has not written one: the Immich description of the
 * first photo that has one, else "Place · Date" of the first photo.
 */
export function autoCaption(assets: readonly (BookAsset | undefined)[], locale: Locale = 'en'): string {
  const described = describedCaption(assets);
  if (described) return described;
  const first = assets.find((a) => a !== undefined);
  if (!first) return '';
  const parts = [placeLabel(first, locale), formatTakenDate(first.takenAt, locale)].filter(Boolean);
  return parts.join(' · ');
}

/**
 * The small label printed with one photo (theme.photoLabels): "12. Mai 2024 · Lissabon, Portugal".
 * Gives up the country, then the long date, then the place when the photo is too narrow (`maxChars`).
 */
export function photoLabel(asset: BookAsset | undefined, labels: PhotoLabels | undefined, locale: Locale = 'en', maxChars = Infinity): string {
  if (!asset || !labels || labels === 'none') return '';
  const long = formatTakenDate(asset.takenAt, locale);
  const short = long ? formatShortDateIn(locale, asset.takenAt, true) : '';
  const place = labels === 'place' ? placeLabel(asset, locale) : '';
  const town = labels === 'place' ? asset.city?.trim() || place : '';
  const join = (...parts: string[]) => parts.filter(Boolean).join(' · ');
  const variants = [join(long, place), join(long, town), join(short, town), long, short].filter(Boolean);
  return variants.find((v) => v.length <= maxChars) ?? variants[variants.length - 1] ?? '';
}

/** "182 photographs" / "182 Fotografien" */
export function photographsLabel(n: number, locale: Locale = 'en'): string {
  return photographsLabelIn(locale, n);
}
