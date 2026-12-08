import type { Metadata } from 'next';
import { PageSection } from '@/app/components/site/page-section';
import { Work } from '@/app/components/work';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('work');

export default function WorkPage() {
  return (
    <PageSection title="work">
      <Work />
    </PageSection>
  );
}
