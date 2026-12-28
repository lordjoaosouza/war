const TITLE = 'War';
const BOARD_PATH = '/board';
const BOARD_DESCRIPTION = 'The board of the match, to open on the TV.';
const ROOM_DESCRIPTION = 'Join the room and play from your phone.';
const PICTURE = {
  path: '/link-preview.jpg',
  width: 1200,
  height: 630,
  description: 'The War logo over the map, with Brazil attacking Algeria.',
} as const;

const ENTITIES: Readonly<Record<string, string>> = { '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' };

const escape = (text: string): string => text.replace(/[&"<>]/g, (character) => ENTITIES[character]);

const property = (name: string, content: string | number): string =>
  `<meta property="${name}" content="${escape(String(content))}" />`;

const addressTags = (path: string, origin: string): string[] => [
  property('og:url', new URL(path, origin).href),
  property('og:image', new URL(PICTURE.path, origin).href),
  property('og:image:width', PICTURE.width),
  property('og:image:height', PICTURE.height),
  property('og:image:alt', PICTURE.description),
  '<meta name="twitter:card" content="summary_large_image" />',
];

export function linkPreview(path: string, origin: string | null): string {
  const tags = [
    property('og:type', 'website'),
    property('og:title', TITLE),
    property('og:description', path === BOARD_PATH ? BOARD_DESCRIPTION : ROOM_DESCRIPTION),
  ];
  if (origin && URL.canParse(path, origin)) tags.push(...addressTags(path, origin));
  return tags.join('\n    ');
}
