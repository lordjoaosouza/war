const WIDEST_STRETCH = 104;
const NARROWEST_STRETCH = 62;

export function fitLine(line: HTMLElement, text: HTMLElement, tallestPx: number): void {
  const available = line.clientWidth;
  if (!available || !text.textContent) return;

  const widthAt = (stretch: number): number => {
    text.style.fontStretch = `${stretch}%`;
    return text.offsetWidth;
  };
  const shrinkBy = (excess: number): void => {
    line.style.fontSize = `${tallestPx / excess}px`;
  };

  line.style.fontSize = `${tallestPx}px`;
  const narrowest = widthAt(NARROWEST_STRETCH);
  if (narrowest >= available) return shrinkBy(narrowest / available);

  const widest = widthAt(WIDEST_STRETCH);
  if (widest <= available) return;

  const room = (available - narrowest) / (widest - narrowest);
  const fitted = widthAt(NARROWEST_STRETCH + room * (WIDEST_STRETCH - NARROWEST_STRETCH));
  if (fitted > available) shrinkBy(fitted / available);
}
