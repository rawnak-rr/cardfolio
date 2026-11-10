"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { FolderName, NavFolders } from "@/lib/nav";
import { homeNav, siteNav, type SiteNavEntry } from "@/lib/site-nav";

const split = Math.ceil(siteNav.length / 2);
const left = siteNav.slice(0, split);
const right = siteNav.slice(split);

const tabClass =
  "px-2 py-1 text-muted transition-colors aria-[current=page]:bg-ink aria-[current=page]:text-black aria-[expanded=true]:bg-ink aria-[expanded=true]:text-black";

export function MobileBar({ folders }: { folders: NavFolders }) {
  const pathname = usePathname();
  const [openFolder, setOpenFolder] = useState<FolderName | null>(null);

  useEffect(() => {
    setOpenFolder(null);
  }, [pathname]);

  const ariaCurrent = (active: boolean) => (active ? "page" : undefined);

  const tab = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={ariaCurrent(pathname === href)}
      className={tabClass}
    >
      {label}
    </Link>
  );

  const folderTab = (name: FolderName) => (
    <button
      key={name}
      type="button"
      aria-expanded={openFolder === name}
      aria-controls="mobile-folder-list"
      aria-current={ariaCurrent(pathname.startsWith(`/${name}/`))}
      onClick={() => setOpenFolder((open) => (open === name ? null : name))}
      className={`${tabClass} cursor-pointer`}
    >
      {name}
    </button>
  );

  const entry = (item: SiteNavEntry) =>
    item.kind === "folder" ? folderTab(item.name) : tab(item.href, item.label);

  return (
    <div className="md:hidden">
      {openFolder ? (
        <button
          type="button"
          aria-label={`Close ${openFolder} list`}
          className="fixed inset-0 z-40 cursor-default"
          onClick={() => setOpenFolder(null)}
        />
      ) : null}

      <nav
        aria-label="Site"
        className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-50 border border-rule bg-surface p-1 text-[0.8rem] shadow-[0_8px_24px_rgb(0_0_0/60%)]"
      >
        {openFolder ? (
          <ul
            id="mobile-folder-list"
            className="absolute -inset-x-px bottom-full mb-2 border border-rule bg-surface px-3 py-3 shadow-[0_8px_24px_rgb(0_0_0/60%)] [--row-h:2rem]"
          >
            {folders[openFolder].map((item, index) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={ariaCurrent(pathname === item.href)}
                  className="tree-row gap-3 aria-[current=page]:bg-black"
                >
                  <span aria-hidden="true" className="text-muted/50 tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="tree-label">{item.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex justify-evenly">{left.map(entry)}</div>
          {tab(homeNav.href, homeNav.label)}
          <div className="flex justify-evenly">{right.map(entry)}</div>
        </div>
      </nav>
    </div>
  );
}
