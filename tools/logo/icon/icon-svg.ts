import { JET_BODY, JET_COCKPIT } from '../jet.ts';
import { svgNumber, svgPath } from '../svg-path.ts';
import { ICON_CENTER_Y, ICON_SIDE, SEA_AT_BOTTOM, SEA_AT_TOP } from './icon-design.ts';

const CORNER_SHARE = 0.225;

export function drawIconSvg(): string {
  const left = svgNumber(-ICON_SIDE / 2);
  const top = svgNumber(ICON_CENTER_Y - ICON_SIDE / 2);
  const side = svgNumber(ICON_SIDE);
  const corner = svgNumber(ICON_SIDE * CORNER_SHARE);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${side} ${side}">`,
    '<linearGradient id="m" x2="0" y2="1">',
    `<stop stop-color="${SEA_AT_TOP}"/><stop offset="1" stop-color="${SEA_AT_BOTTOM}"/>`,
    '</linearGradient>',
    `<rect x="${left}" y="${top}" width="${side}" height="${side}" rx="${corner}" fill="url(#m)"/>`,
    `<path fill="#fff" fill-rule="evenodd" d="${svgPath([JET_BODY, JET_COCKPIT])}"/>`,
    '</svg>\n',
  ].join('');
}
