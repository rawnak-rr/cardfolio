import { CardFolio } from '@/app/components/cardFolio';
import { pageMetadata, personJsonLd, websiteJsonLd } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = pageMetadata('home');

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([websiteJsonLd(), personJsonLd()]) }}
      />
      <CardFolio />
    </>
  );
}
