import Link from 'next/link';
import type { Metadata } from 'next';
import { projects } from '@/lib/projects';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('projects');

export default function ProjectsPage() {
  return (
    <section aria-labelledby="projects-title">
      <h1 id="projects-title" className="sr-only">
        projects
      </h1>
      <ol className="-mt-3">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link
              href={`/projects/${project.slug}`}
              className="grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-ink transition-[background-color,color,padding] duration-200 hover:bg-ink hover:px-3 hover:text-black focus-visible:bg-ink focus-visible:px-3 focus-visible:text-black focus-visible:outline-none"
            >
              <span className="min-w-0 text-[0.95rem] leading-tight text-pretty">
                {project.name}
              </span>
              <span className="whitespace-nowrap text-[0.7rem] opacity-60">
                {project.tagline}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
