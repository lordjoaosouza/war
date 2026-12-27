import type { Wordmark } from './wordmark.ts';

export const logoModule = ({ viewBox, lettersPath, jetPath }: Wordmark): string =>
  `export const LOGO_VIEW_BOX = '${viewBox}';

export const LOGO_LETTERS_PATH =
  '${lettersPath}';

export const LOGO_JET_PATH =
  '${jetPath}';
`;
