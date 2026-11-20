import { links } from '@/lib/data';
import type { FolderName } from '@/lib/nav';

export type SiteNavEntry =
  | { kind: 'link'; href: string; label: string }
  | { kind: 'folder'; name: FolderName };

export const homeNav = { href: '/', label: 'rawnak' };

export const siteNav: SiteNavEntry[] = [
  { kind: 'link', href: links.summary, label: 'summary' },
  { kind: 'link', href: '/blog', label: 'blog' },
  { kind: 'link', href: '/work', label: 'work' },
  { kind: 'folder', name: 'projects' },
  { kind: 'link', href: '/contact', label: 'contact' },
];
