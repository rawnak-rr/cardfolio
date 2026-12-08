import Link from 'next/link';
import type { ReactNode } from 'react';

type Entry = { href: string; title: string; detail: ReactNode };

export function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <ol className="-mt-3">
      {entries.map(({ href, title, detail }) => (
        <li key={href}>
          <Link
            href={href}
            className="grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-ink transition-[background-color,color,padding] duration-200 hover:bg-ink hover:px-3 hover:text-black focus-visible:bg-ink focus-visible:px-3 focus-visible:text-black focus-visible:outline-none"
          >
            <span className="min-w-0 text-[0.95rem] leading-tight text-pretty">{title}</span>
            <span className="whitespace-nowrap text-[0.7rem] opacity-60">{detail}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
