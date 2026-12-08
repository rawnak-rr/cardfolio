import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PageHeader } from '@/app/components/site/page-header';
import { formatPostDate, getPost, posts } from '@/lib/posts';
import { shareMetadata } from '@/lib/seo';

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};

  return shareMetadata(
    { path: `/blog/${post.slug}`, title: `${post.title} | rawnak`, description: post.excerpt },
    { defaultImage: false, publishedTime: post.publishedAt },
  );
}

export default async function PostPage({ params }: PostPageProps) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <article>
      <PageHeader
        meta={
          <>
            <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time> [
            {post.readingTime} min read]
          </>
        }
        title={post.title}
      />

      <div className="mt-12 [&>:first-child]:!mt-0">
        <post.Content />
      </div>
    </article>
  );
}
