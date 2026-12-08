import type { Metadata } from 'next';
import { EntryList } from '@/app/components/site/entry-list';
import { PageSection } from '@/app/components/site/page-section';
import { projects } from '@/lib/projects';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('projects');

export default function ProjectsPage() {
  return (
    <PageSection title="projects">
      <EntryList
        entries={projects.map((project) => ({
          href: `/projects/${project.slug}`,
          title: project.name,
          detail: project.tagline,
        }))}
      />
    </PageSection>
  );
}
