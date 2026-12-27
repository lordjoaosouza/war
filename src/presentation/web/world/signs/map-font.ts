export const MAP_FONT_FAMILY = "'Archivo', 'Arial Narrow', Arial, sans-serif";

const FACES_IN_USE = [
  { font: "700 96px 'Archivo'", sample: 'ãçé 0' },
  { font: "850 96px 'Archivo'", sample: '+7' },
];

export async function loadMapFonts(): Promise<void> {
  await Promise.allSettled(FACES_IN_USE.map(({ font, sample }) => document.fonts.load(font, sample)));
}
