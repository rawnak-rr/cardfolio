const WORDS_PER_MINUTE = 230;
const EXCERPT_MAX_LENGTH = 200;
const DEFAULT_FOCUS_Y = 0.45;

const FRONTMATTER = /^---\n[\s\S]*?\n---\n/;
const JSX_TAG = /<[^>]*>/g;
const MARKDOWN_LINK = /\[([^\]]*)\]\([^)]*\)/g;
const ESCAPED_CHAR_OR_EMPHASIS = /\\(.)|[_*]+/g;
const MARKDOWN_IMAGE = /!\[[^\]]*\]\(([^)\s]+)/;
const TAG_WITH_SRC = /<\w+\b[^>]*\bsrc="([^"]+)"[^>]*>/g;
const OBJECT_POSITION_Y_CLASS = /^object-\[(?:[\d.]+%_)?([\d.]+)%\]$/;
const FOCUS_Y_BY_CLASS: Record<string, number> = {
  'object-top': 0,
  'object-center': 0.5,
  'object-bottom': 1,
};

export type PostImage = { src: string; focusY: number };

export function postProse(source: string): string {
  return source
    .replace(FRONTMATTER, '')
    .replace(JSX_TAG, '')
    .replace(MARKDOWN_LINK, '$1')
    .replace(ESCAPED_CHAR_OR_EMPHASIS, (_, escaped?: string) => escaped ?? '');
}

export function readingTime(prose: string): number {
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function excerpt(prose: string): string {
  const firstParagraph =
    prose
      .split(/\n\s*\n/)
      .map((block) => block.replace(/\s+/g, ' ').trim())
      .find(Boolean) ?? '';
  if (firstParagraph.length <= EXCERPT_MAX_LENGTH) return firstParagraph;

  let wholeSentences = '';
  for (const sentence of firstParagraph.split(/(?<=[.!?])\s+/)) {
    const next = wholeSentences ? `${wholeSentences} ${sentence}` : sentence;
    if (next.length > EXCERPT_MAX_LENGTH) break;
    wholeSentences = next;
  }
  if (wholeSentences) return wholeSentences;

  const truncated = firstParagraph.slice(0, EXCERPT_MAX_LENGTH);
  return `${truncated.slice(0, truncated.lastIndexOf(' '))}…`;
}

function focusY(tag: string): number {
  const classNames = tag.match(/className="([^"]*)"/)?.[1].split(/\s+/) ?? [];
  for (const className of classNames) {
    if (className in FOCUS_Y_BY_CLASS) return FOCUS_Y_BY_CLASS[className];
    const percent = className.match(OBJECT_POSITION_Y_CLASS)?.[1];
    if (percent) return Number(percent) / 100;
  }
  return DEFAULT_FOCUS_Y;
}

export function postImage(source: string, cover?: string): PostImage | undefined {
  const tags = Array.from(source.matchAll(TAG_WITH_SRC));
  const tag = cover ? tags.find(([, src]) => src === cover) : tags[0];
  if (tag) return { src: tag[1], focusY: focusY(tag[0]) };

  const src = cover ?? source.match(MARKDOWN_IMAGE)?.[1];
  return src ? { src, focusY: DEFAULT_FOCUS_Y } : undefined;
}
