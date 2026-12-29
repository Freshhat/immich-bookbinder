import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import deSource from './de.txt?raw';
import { setUiLocale } from './locale.ts';
import { createTranslator, parseDictionary, t } from './translate.ts';
import { formatDate, formatNumber } from '../lib/format.ts';

const entries = parseDictionary(deSource);

describe('the German dictionary', () => {
  it('has every text once and only placeholders the English side knows', () => {
    const seen = new Set<string>();
    for (const { source, target } of entries) {
      expect(seen.has(source), `twice: ${source}`).toBe(false);
      seen.add(source);
      expect(target, source).not.toBe('');
      const known = new Set([...source.matchAll(/\{(\d+)#?\}/g)].map((m) => m[1]));
      for (const m of target.matchAll(/\{(\d+)/g)) expect(known.has(m[1]), `${source}: {${m[1]}}`).toBe(true);
      expect(target.replace(/\{\d+(\|[^|{}]*\|[^|{}]*)?\}/g, ''), source).not.toMatch(/[{}]/);
    }
  });
});

describe('createTranslator', () => {
  const tr = createTranslator([
    { source: 'Save', target: 'Speichern' },
    { source: 'Not found', target: 'Nicht gefunden' },
    { source: 'Could not save: {0}', target: 'Speichern fehlgeschlagen: {0}' },
    { source: '{0#} photo{1} left', target: '{0} {0|Foto|Fotos} übrig' },
    { source: '{0#} of {1#}', target: '{0} von {1}' },
    { source: 'Best for {0}.', target: 'Bestes für {0}.' },
  ]);
  it('matches texts, keeps outer spaces and translates what it captured', () => {
    expect(tr(' Save ')).toBe(' Speichern ');
    expect(tr('Could not save: Not found')).toBe('Speichern fehlgeschlagen: Nicht gefunden');
    expect(tr('1 photo left')).toBe('1 Foto übrig');
    expect(tr('1.200 photos left')).toBe('1.200 Fotos übrig');
    expect(tr('Best for May 12.')).toBe('Bestes für 12. Mai.');
  });
  it('leaves unknown texts and titles that only look like a pattern alone', () => {
    expect(tr('Summer')).toBeUndefined();
    expect(tr('Best of Portugal')).toBeUndefined();
    expect(tr('Best of 2024')).toBeUndefined();
    expect(tr('12')).toBeUndefined();
  });
});

describe('the interface in German', () => {
  beforeEach(() => setUiLocale('de'));
  afterEach(() => setUiLocale('en'));

  it('translates texts and attributes while rendering', () => {
    render(
      <button title="Save" aria-label="Close">
        Cancel
      </button>,
    );
    const b = screen.getByRole('button', { name: 'Schließen' });
    expect(b.title).toBe('Speichern');
    expect(b.textContent).toBe('Abbrechen');
    expect(document.documentElement.lang).toBe('de');
  });

  it('matches a sentence around elements as a whole and keeps the elements', () => {
    const name = 'Portugal';
    const { container } = render(
      <p>
        <i /> Undo {null}
        <b>x</b>
      </p>,
    );
    expect(container.textContent).toBe(' Rückgängig x');
    const { container: c2 } = render(
      <p>
        {3} of {12} picked {<em>{name}</em>}
      </p>,
    );
    expect(c2.querySelector('em')?.textContent).toBe('Portugal');
    const { container: c3 } = render(
      <p>
        Read <code>Save</code>
      </p>,
    );
    expect(c3.querySelector('code')?.textContent).toBe('Save');
  });

  it('reads past an icon in front of a sentence', () => {
    const env = 'sandbox';
    const { container } = render(
      <h2>
        <i /> Remove {env} credentials
      </h2>,
    );
    expect(container.textContent).toBe(' Zugangsdaten entfernen (sandbox)');
    expect(container.querySelector('i')).not.toBeNull();
  });

  it('formats numbers and dates the German way', () => {
    expect(formatNumber(1234)).toBe('1.234');
    expect(formatDate('2024-05-12T10:00:00Z')).toBe('12. Mai 2024');
    expect(t('Something new')).toBe('Something new');
  });

  it('stays English when English is chosen', () => {
    setUiLocale('en');
    render(<p>Cancel</p>);
    expect(screen.getByText('Cancel')).toBeTruthy();
  });
});
