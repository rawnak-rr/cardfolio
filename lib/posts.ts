import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { ComponentType } from 'react';
import { excerpt, firstImage, postProse, readingTime, type PostImage } from '@/lib/post-text';

import RodeoTrap, { frontmatter as rodeoTrapMeta } from '@/content/posts/rodeo-trap.mdx';
import ShortSpanMemory, {
  frontmatter as shortSpanMemoryMeta,
} from '@/content/posts/short-span-memory.mdx';
import TrackDayAtRedbackRacing, {
  frontmatter as trackDayAtRedbackRacingMeta,
} from '@/content/posts/track-day-at-redback-racing.mdx';

export type PostFrontmatter = {
  title: string;
  publishedAt: string;
  project?: string;
};

/** Derived from the post body, so it can't drift from what the post says. */
type PostStats = {
  readingTime: number;
  excerpt: string;
  image?: PostImage;
};

export type Post = PostFrontmatter &
  PostStats & {
    slug: string;
    Content: ComponentType;
  };

export type PostSummary = Omit<Post, 'Content'>;

function postStats(slug: string): PostStats {
  const source = readFileSync(path.join(process.cwd(), 'content/posts', `${slug}.mdx`), 'utf8');
  const prose = postProse(source);
  return { readingTime: readingTime(prose), excerpt: excerpt(prose), image: firstImage(source) };
}

function post(slug: string, meta: PostFrontmatter, Content: ComponentType): Post {
  return { slug, ...meta, ...postStats(slug), Content };
}

const postRegistry: Post[] = [
  post('rodeo-trap', rodeoTrapMeta, RodeoTrap),
  post('short-span-memory', shortSpanMemoryMeta, ShortSpanMemory),
  post('track-day-at-redback-racing', trackDayAtRedbackRacingMeta, TrackDayAtRedbackRacing),
];

export function getAllPosts(): Post[] {
  return postRegistry.toSorted(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function getPost(slug: string): Post | undefined {
  return postRegistry.find((post) => post.slug === slug);
}

export function getPostSummaries(): PostSummary[] {
  return getAllPosts().map(({ Content: _, ...summary }) => summary);
}

export function getPostsForProject(project: string): PostSummary[] {
  return getPostSummaries().filter((post) => post.project === project);
}

export function formatPostDate(date: string): string {
  return new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}
