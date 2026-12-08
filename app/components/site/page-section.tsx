import type { ReactNode } from 'react';

type PageSectionProps = { title: string; className?: string; children: ReactNode };

export function PageSection({ title, className, children }: PageSectionProps) {
  const titleId = `${title}-title`;

  return (
    <section aria-labelledby={titleId} className={className}>
      <h1 id={titleId} className="sr-only">
        {title}
      </h1>
      {children}
    </section>
  );
}
