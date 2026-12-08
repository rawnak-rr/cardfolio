import type { Metadata } from 'next';
import { Contact } from '@/app/components/contact';
import { PageSection } from '@/app/components/site/page-section';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('contact');

export default function ContactPage() {
  return (
    <PageSection
      title="contact"
      className="flex min-h-[calc(100dvh-9rem)] items-center justify-center md:-mt-2 md:min-h-0 md:items-start"
    >
      <Contact />
    </PageSection>
  );
}
