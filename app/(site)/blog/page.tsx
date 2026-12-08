import type { Metadata } from 'next';
import { EntryList } from '@/app/components/site/entry-list';
import { PageSection } from '@/app/components/site/page-section';
import { formatPostDate, posts } from '@/lib/posts';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('blog');

export default function BlogPage() {
  return (
    <PageSection title="blog">
      <EntryList
        entries={posts.map((post) => ({
          href: `/blog/${post.slug}`,
          title: post.title,
          detail: <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>,
        }))}
      />
    </PageSection>
  );
}
