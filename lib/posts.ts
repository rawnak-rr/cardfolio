import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { ComponentType } from 'react';
import { excerpt, postImage, postProse, readingTime, type PostImage } from '@/lib/post-text';

type PostModule = {
  default: ComponentType;
  frontmatter: { title: string; publishedAt: string; cover?: string; project?: string };
};

type Post = PostModule['frontmatter'] & {
  slug: string;
  readingTime: number;
  excerpt: string;
  image?: PostImage;
  Content: ComponentType;
};

const POSTS_DIR = path.join(process.cwd(), 'content/posts');

async function loadPost(slug: string): Promise<Post> {
  const { default: Content, frontmatter }: PostModule = await import(`@/content/posts/${slug}.mdx`);
  const source = readFileSync(path.join(POSTS_DIR, `${slug}.mdx`), 'utf8');
  const prose = postProse(source);

  return {
    ...frontmatter,
    slug,
    readingTime: readingTime(prose),
    excerpt: excerpt(prose),
    image: postImage(source, frontmatter.cover),
    Content,
  };
}

const slugs = readdirSync(POSTS_DIR).flatMap((file) =>
  path.extname(file) === '.mdx' ? path.basename(file, '.mdx') : [],
);

export const posts = (await Promise.all(slugs.map(loadPost))).sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt),
);

export function getPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug);
}

export function formatPostDate(date: string): string {
  return new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}
