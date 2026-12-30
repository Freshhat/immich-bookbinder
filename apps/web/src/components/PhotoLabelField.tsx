import { photoLabel } from '@bookbinder/pages';
import type { BookAsset, Locale, PhotoLabels } from '@bookbinder/shared';
import { Button } from './ui.tsx';

export interface PhotoLabelFieldProps {
  asset: BookAsset;
  /** What the book prints with its photos. */
  labels: PhotoLabels | undefined;
  /** Language of the book. */
  locale: Locale;
  /** The text typed for this photo; undefined = automatic, "" = no label. */
  value: string | undefined;
  onChange: (text: string | undefined) => void;
}

/** Date and place printed with the selected photo: starts as the text from Immich and can be typed over. */
export function PhotoLabelField({ asset, labels, locale, value, onChange }: PhotoLabelFieldProps) {
  if (!labels || labels === 'none') {
    return <div className="muted small">To print the date and place with photos, turn on Photo labels on the book page.</div>;
  }
  const automatic = photoLabel(asset, labels, locale);
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row row--between">
        <label className="label" htmlFor="photo-label-input">
          Text under the photo
        </label>
        {value !== undefined ? (
          <Button size="sm" variant="ghost" onClick={() => onChange(undefined)} title="Use the date and place from Immich again">
            Automatic
          </Button>
        ) : null}
      </div>
      <input
        id="photo-label-input"
        className="input"
        maxLength={200}
        value={value ?? automatic}
        placeholder="No text for this photo"
        onChange={(e) => onChange(e.target.value === automatic ? undefined : e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
      <div className="muted small">Changes only this book, not Immich. Leave empty to print no text for this photo.</div>
    </div>
  );
}
