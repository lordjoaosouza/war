import type { CardSymbol } from '#domain/cards/card.ts';

const SYMBOL_PATHS: Readonly<Record<CardSymbol, string>> = {
  triangle: 'M16 4 30 28H2Z',
  circle: 'M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26Z',
  square: 'M4.5 4.5h23v23h-23Z',
};

export interface SymbolIconProps {
  readonly symbol: CardSymbol | 'joker';
}

export function SymbolIcon({ symbol }: SymbolIconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
      {symbol === 'joker' ? (
        <>
          <path d={SYMBOL_PATHS.triangle} transform="translate(8 0) scale(.5)" />
          <path d={SYMBOL_PATHS.circle} transform="translate(0 16) scale(.48)" />
          <path d={SYMBOL_PATHS.square} transform="translate(16.5 16.3) scale(.48)" />
        </>
      ) : (
        <path d={SYMBOL_PATHS[symbol]} />
      )}
    </svg>
  );
}
