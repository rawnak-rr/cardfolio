import type { Metadata } from 'next';
import { Contact } from '@/app/components/contact';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('contact');

export default function ContactPage() {
  return (
    <section
      aria-labelledby="contact-title"
      className="flex min-h-[calc(100dvh-9rem)] items-center justify-center md:-mt-2 md:min-h-0 md:items-start"
    >
      <h1 id="contact-title" className="sr-only">
        contact
      </h1>
      <Contact />
    </section>
  );
}
