import Link from 'next/link';
import type { Metadata } from 'next';
import { formatPostDate, getPostSummaries } from '@/lib/posts';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('blog');

export default function BlogPage() {
  const posts = getPostSummaries();

  return (
    <section aria-labelledby="blog-title">
      <h1 id="blog-title" className="sr-only">
        blog
      </h1>
      <ol className="-mt-3">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-ink transition-[background-color,color,padding] duration-200 hover:bg-ink hover:px-3 hover:text-black focus-visible:bg-ink focus-visible:px-3 focus-visible:text-black focus-visible:outline-none"
            >
              <span className="min-w-0 text-[0.95rem] leading-tight text-pretty">
                {post.title}
              </span>
              <time dateTime={post.publishedAt} className="whitespace-nowrap text-[0.7rem] opacity-60">
                {formatPostDate(post.publishedAt)}
              </time>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
