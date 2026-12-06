const WORDS_PER_MINUTE = 230;
const EXCERPT_MAX_LENGTH = 200;

/**
 * The readable text of an MDX post: frontmatter, JSX tags, link targets and
 * emphasis markers removed. Paragraphs stay separated by blank lines.
 */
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

/** The opening sentences of the first paragraph, up to EXCERPT_MAX_LENGTH characters. */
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

/** focusY: which part stays in view when cropped to a square, 0 = top, 1 = bottom. */
export type PostImage = { src: string; focusY: number };

// Mirrors how the post itself crops the image square: PhotoNote's
// object-[center_45%], unless the tag sets object-top or object-bottom.
const DEFAULT_FOCUS_Y = 0.45;
const FOCUS_CLASSES: Record<string, number> = { 'object-top': 0, 'object-bottom': 1 };

/** The first image a post shows, from a JSX tag or Markdown image syntax. */
export function firstImage(source: string): PostImage | undefined {
  const tag = source.match(/<\w+\b[^>]*\bsrc="([^"]+)"[^>]*>/);
  if (tag) {
    const classes = tag[0].match(/className="([^"]*)"/)?.[1].split(/\s+/) ?? [];
    const focusY = classes.map((name) => FOCUS_CLASSES[name]).find((y) => y !== undefined);
    return { src: tag[1], focusY: focusY ?? DEFAULT_FOCUS_Y };
  }
  const markdown = source.match(/!\[[^\]]*\]\(([^)\s]+)/);
  return markdown ? { src: markdown[1], focusY: DEFAULT_FOCUS_Y } : undefined;
}
