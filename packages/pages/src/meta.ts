import type { Book, BookAsset, Locale } from '@bookbinder/shared';
import { dateRangeLabel } from './captions.js';
import type { BookMeta, ChapterMeta } from './PageView.js';

export interface BookMetaOptions {
  /** Active share link, printed as a QR code on the colophon (M7). */
  shareUrl?: string | undefined;
}

export function bookMetaFor(book: Pick<Book, 'title' | 'subtitle'> & { locale?: Locale | undefined } & Partial<Pick<Book, 'chapters' | 'pages' | 'rules' | 'photoTexts'>>, assets: Iterable<BookAsset>, photoCount: number, opts: BookMetaOptions = {}): BookMeta {
  const list = [...assets];
  const locale: Locale = book.locale ?? 'en';
  const chapters = chapterMetaFor(book, new Map(list.map((a) => [a.id, a])));
  return {
    title: book.title,
    subtitle: book.subtitle,
    photoCount,
    dateRange: dateRangeLabel(list, locale),
    locale,
    ...(chapters.size > 0 ? { chapters } : {}),
    ...(opts.shareUrl ? { shareUrl: opts.shareUrl } : {}),
    ...(book.rules?.chapterMaps ? { chapterMaps: true } : {}),
    ...(book.photoTexts ? { photoTexts: book.photoTexts } : {}),
  };
}

/** Chapter titles with the number of photos their pages hold and, given the assets, where those photos were taken. */
export function chapterMetaFor(book: Partial<Pick<Book, 'chapters' | 'pages'>>, assets?: ReadonlyMap<string, BookAsset>): Map<string, ChapterMeta> {
  const out = new Map<string, ChapterMeta>();
  for (const c of book.chapters ?? []) out.set(c.id, { title: c.title, subtitle: c.subtitle, photoCount: 0, points: [] });
  for (const p of book.pages ?? []) {
    const c = p.chapterId ? out.get(p.chapterId) : undefined;
    if (!c) continue;
    for (const s of p.slots) {
      if (!s.assetId) continue;
      c.photoCount += 1;
      const a = assets?.get(s.assetId);
      if (a && a.lat !== undefined && a.lon !== undefined) c.points!.push({ lat: a.lat, lon: a.lon, takenAt: a.takenAt });
    }
  }
  return out;
}
