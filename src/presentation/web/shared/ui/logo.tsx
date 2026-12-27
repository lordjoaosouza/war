import { LOGO_JET_PATH, LOGO_LETTERS_PATH, LOGO_VIEW_BOX } from './logo.generated.ts';
import './logo.css';

export function Logo() {
  return (
    <svg class="logo" viewBox={LOGO_VIEW_BOX} role="img" aria-label="War">
      <path d={LOGO_LETTERS_PATH} />
      <path class="jet" d={LOGO_JET_PATH} fill-rule="evenodd" />
    </svg>
  );
}
