'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { homeNav, isNavActive, siteNav, type SiteNavEntry } from '@/lib/site-nav';

const split = Math.ceil(siteNav.length / 2);
const left = siteNav.slice(0, split);
const right = siteNav.slice(split);

const tabClass =
  'px-2 py-1 text-muted transition-colors aria-[current=page]:bg-accent aria-[current=page]:text-black';

export function MobileBar() {
  const pathname = usePathname();

  const tab = ({ href, label }: SiteNavEntry) => (
    <Link
      key={href}
      href={href}
      aria-current={isNavActive(pathname, href) ? 'page' : undefined}
      className={tabClass}
    >
      {label}
    </Link>
  );

  return (
    <nav
      aria-label="Site"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] z-50 bg-nav p-1 text-[0.8rem] shadow-[0_8px_24px_rgb(0_0_0/60%)] md:hidden"
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex justify-evenly">{left.map(tab)}</div>
        {tab(homeNav)}
        <div className="flex justify-evenly">{right.map(tab)}</div>
      </div>
    </nav>
  );
}
