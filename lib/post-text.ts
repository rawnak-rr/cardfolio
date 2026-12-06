const WORDS_PER_MINUTE = 230;
const EXCERPT_MAX_LENGTH = 200;

export function postProse(source: string): string {
  return source
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\\(.)|[_*]+/g, (_, escaped?: string) => escaped ?? '');
}

export function readingTime(prose: string): number {
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function excerpt(prose: string): string {
  const paragraph =
    prose
      .split(/\n\s*\n/)
      .map((block) => block.replace(/\s+/g, ' ').trim())
      .find(Boolean) ?? '';
  if (paragraph.length <= EXCERPT_MAX_LENGTH) return paragraph;

  let text = '';
  for (const sentence of paragraph.split(/(?<=[.!?])\s+/)) {
    const next = text ? `${text} ${sentence}` : sentence;
    if (next.length > EXCERPT_MAX_LENGTH) break;
    text = next;
  }
  if (text) return text;

  const cut = paragraph.slice(0, EXCERPT_MAX_LENGTH);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export type PostImage = { src: string; focusY: number };

const DEFAULT_FOCUS_Y = 0.45;
const FOCUS_CLASSES: Record<string, number> = {
  'object-top': 0,
  'object-center': 0.5,
  'object-bottom': 1,
};
const IMAGE_TAG = /<\w+\b[^>]*\bsrc="([^"]+)"[^>]*>/g;

function focusY(tag: string): number {
  const classes = tag.match(/className="([^"]*)"/)?.[1].split(/\s+/) ?? [];
  for (const name of classes) {
    if (name in FOCUS_CLASSES) return FOCUS_CLASSES[name];
    const arbitrary = name.match(/^object-\[(?:[\d.]+%_)?([\d.]+)%\]$/);
    if (arbitrary) return Number(arbitrary[1]) / 100;
  }
  return DEFAULT_FOCUS_Y;
}

export function postImage(source: string, cover?: string): PostImage | undefined {
  const tags = Array.from(source.matchAll(IMAGE_TAG));
  const tag = cover ? tags.find((match) => match[1] === cover) : tags[0];
  if (tag) return { src: tag[1], focusY: focusY(tag[0]) };
  if (cover) return { src: cover, focusY: DEFAULT_FOCUS_Y };
  const markdown = source.match(/!\[[^\]]*\]\(([^)\s]+)/);
  return markdown ? { src: markdown[1], focusY: DEFAULT_FOCUS_Y } : undefined;
}
