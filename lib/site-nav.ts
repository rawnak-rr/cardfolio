import { links } from '@/lib/data';

export type SiteNavEntry = { href: string; label: string };

export const CONTENT_ID = 'content';

export const homeNav: SiteNavEntry = { href: '/', label: 'home' };

export const siteNav: SiteNavEntry[] = [
  { href: links.summary, label: 'summary' },
  { href: '/blog', label: 'blog' },
  { href: '/work', label: 'work' },
  { href: '/projects', label: 'projects' },
  { href: '/contact', label: 'contact' },
];

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
