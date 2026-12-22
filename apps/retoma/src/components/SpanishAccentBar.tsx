import React from 'react';

const SPANISH_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];

interface SpanishAccentBarProps {
  onInsert: (char: string) => void;
  className?: string;
}

/**
 * Accessible touch-friendly Spanish diacritics & punctuation helper bar
 * (helps Windows, Mac, and mobile learners type ñ and accented vowels cleanly).
 */
export const SpanishAccentBar: React.FC<SpanishAccentBarProps> = ({ onInsert, className = '' }) => {
  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
      role="group"
      aria-label="Insert Spanish accented characters"
    >
      <span className="text-[11px] font-stat text-[var(--ink-muted)] mr-1 hidden sm:inline">
        Accents:
      </span>
      {SPANISH_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          onMouseDown={(e) => {
            // Keep focus on the active input/textarea when tapping an accent button
            e.preventDefault();
          }}
          onClick={() => onInsert(ch)}
          aria-label={`Insert ${ch}`}
          className="min-w-[36px] min-h-[36px] px-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] text-sm font-medium text-[var(--ink)] cursor-pointer transition-colors"
        >
          {ch}
        </button>
      ))}
    </div>
  );
};
