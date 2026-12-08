import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { MobileBar } from '@/app/components/site/mobile-bar';
import { Sidebar } from '@/app/components/site/sidebar';
import { CONTENT_ID } from '@/lib/site-nav';

export const viewport: Viewport = { themeColor: '#161615' };

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-surface text-ink md:grid md:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="hidden md:sticky md:bg-nav md:top-0 md:block md:h-dvh md:overflow-y-auto md:pl-8 md:pr-4 md:pt-24 md:pb-14">
        <Sidebar />
      </aside>
      <main id={CONTENT_ID} tabIndex={-1} className="min-w-0 px-6 pb-24 pt-12 outline-none md:pt-24">
        <div className="mx-auto w-full max-w-[38rem]">{children}</div>
      </main>
      <MobileBar />
    </div>
  );
}
