'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { cardReturn } from '@/lib/card-return';
import { CONTENT_ID, homeNav, isNavActive, siteNav } from '@/lib/site-nav';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    cardReturn.pending = true;
  }, []);

  useEffect(() => {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && navRef.current?.contains(focused)) focused.blur();
  }, [pathname]);

  useEffect(() => {
    const keyAction = (key: string) => {
      const content = document.getElementById(CONTENT_ID);
      if (!navRef.current || !content) return;

      const rows = Array.from(navRef.current.querySelectorAll('a'));
      const focusedRow = rows.findIndex((row) => row === document.activeElement);
      const currentRow = rows.findIndex((row) => row.matches('[aria-current="page"]'));
      const startRow = focusedRow === -1 ? currentRow : focusedRow;
      const isInContent = content.contains(document.activeElement);
      const focusRow = (index: number) => () =>
        rows[Math.min(Math.max(index, 0), rows.length - 1)].focus();

      switch (key) {
        case 'ArrowRight':
          return isInContent ? undefined : () => content.focus({ preventScroll: true });
        case 'ArrowLeft':
          return focusedRow === -1 ? focusRow(currentRow) : undefined;
        case 'ArrowDown':
          return isInContent ? undefined : focusRow(startRow + 1);
        case 'ArrowUp':
          return isInContent ? undefined : focusRow(startRow - 1);
        case 'Escape':
          return focusedRow === -1 ? () => router.push('/') : () => rows[focusedRow].blur();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const action = keyAction(event.key);
      if (!action) return;
      event.preventDefault();
      action();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  return (
    <nav ref={navRef} aria-label="Site" className="text-sm">
      <Link href={homeNav.href} className="tree-row !px-0 !text-ink">
        {homeNav.label}
      </Link>

      <ul className="tree">
        {siteNav.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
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
