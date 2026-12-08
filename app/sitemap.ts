import type { MetadataRoute } from 'next';
import { posts } from '@/lib/posts';
import { projects } from '@/lib/projects';
import { absoluteUrl, routeMetadata } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.values(routeMetadata).map((route) => route.path),
    ...posts.map((post) => `/blog/${post.slug}`),
    ...projects.map((project) => `/projects/${project.slug}`),
  ];
  const lastModified = new Date();

  return paths.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
