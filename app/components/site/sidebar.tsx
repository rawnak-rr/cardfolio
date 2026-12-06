'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { cardReturn } from '@/lib/card-return';
import { CONTENT_ID, homeNav, isNavActive, siteNav } from '@/lib/site-nav';

const ROW = '[data-tree-row]';

function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest("input, textarea, select, [contenteditable='true']") !== null)
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    cardReturn.pending = true;
  }, []);

  useEffect(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && navRef.current?.contains(active)) active.blur();
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isEditableTarget(event.target)
      ) {
        return;
      }

      const nav = navRef.current;
      if (!nav) return;

      const rows = Array.from(nav.querySelectorAll<HTMLElement>(ROW));
      const index = rows.indexOf(document.activeElement as HTMLElement);
      const content = document.getElementById(CONTENT_ID);
      const inContent = content?.contains(document.activeElement) ?? false;

      if (event.key === 'ArrowRight') {
        if (!content || inContent) return;
        event.preventDefault();
        content.focus({ preventScroll: true });
        return;
      }

      if (event.key === 'ArrowLeft') {
        if (index !== -1) return;
        event.preventDefault();
        (rows.find((row) => row.getAttribute('aria-current') === 'page') ?? rows[0])?.focus();
        return;
      }

      if (inContent) {
        if (event.key === 'Escape') {
          event.preventDefault();
          router.push('/');
        }
        return;
      }

      if (index === -1) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const current = rows.findIndex((row) => row.getAttribute('aria-current') === 'page');
          const step = event.key === 'ArrowDown' ? 1 : -1;
          const next = current === -1 ? 0 : Math.min(Math.max(current + step, 0), rows.length - 1);
          rows[next]?.focus();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          router.push('/');
        }
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          rows[Math.min(index + 1, rows.length - 1)].focus();
          break;
        case 'ArrowUp':
          event.preventDefault();
          rows[Math.max(index - 1, 0)].focus();
          break;
        case 'Escape':
          event.preventDefault();
          rows[index].blur();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  return (
    <nav ref={navRef} aria-label="Site" className="text-sm">
      <Link href={homeNav.href} data-tree-row className="tree-row !px-0 !text-ink">
        {homeNav.label}
      </Link>

      <ul className="tree">
        {siteNav.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              data-tree-row
              aria-current={isNavActive(pathname, href) ? 'page' : undefined}
              className="tree-row"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
