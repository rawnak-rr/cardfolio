import { projects } from '@/lib/projects';

export type FolderName = 'projects';

export type NavItem = { href: string; title: string };

export type NavFolders = Record<FolderName, NavItem[]>;

export function getNavFolders(): NavFolders {
  return {
    projects: projects.map((project) => ({
      href: `/projects/${project.slug}`,
      title: project.name,
    })),
  };
}
