import type { Metadata, MetadataRoute } from 'next';
import { links, profile, workItems } from '@/lib/data';

// rawnakk.me redirects here, so www is the one canonical origin.
export const siteUrl = 'https://www.rawnakk.me';

export const siteName = 'rawnak';

export const siteDescription = `rawnak is a Sydney-based ${profile.role} and UNSW Computer Science student building telemetry, edtech/education and matchmaking software`;

export const ogImageAlt = `${profile.name} ${profile.role} portfolio card`;

export const seoKeywords = [
  'rawnak',
  'rawnak portfolio',
  profile.role,
  'Sydney software engineer',
  'UNSW computer science',
  'vehicle analytics',
  'Formula SAE software',
  'React developer',
  'Next.js developer',
  'Python developer',
];

export const routeMetadata = {
  home: {
    path: '/',
    title: 'rawnak',
    description: siteDescription,
  },
  summary: {
    path: '/summary',
    title: 'Summary | rawnak',
    description: 'What rawnak is up to these days.',
  },
  blog: {
    path: '/blog',
    title: 'Blog | rawnak',
    description: 'Writing from rawnak on software, Formula SAE, and everything in between.',
  },
  work: {
    path: '/work',
    title: 'Work | rawnak',
    description:
      'Selected software work from rawnak across vehicle telemetry, education platforms, and pickup soccer technology.',
  },
  projects: {
    path: '/projects',
    title: 'Projects | rawnak',
    description: 'Projects rawnak has built, from LLM tooling to vehicle telemetry.',
  },
  contact: {
    path: '/contact',
    title: 'Contact | rawnak',
    description:
      'Contact rawnak for software engineering, product, and collaboration opportunities.',
  },
} as const;

export function absoluteUrl(path = '/') {
  return new URL(path, siteUrl).toString();
}

type SharedPage = { path: string; title: string; description: string };

type ShareOptions = {
  /** Omit when the route has its own opengraph-image file, which Next adds instead. */
  defaultImage?: boolean;
  publishedTime?: string;
};

/**
 * Square and under 401px wide, so link previews render as a small thumbnail
 * beside the text (LinkedIn, Facebook, WhatsApp, Slack) rather than a banner.
 */
export const shareImageSize = { width: 400, height: 400 };

const defaultShareImage = {
  url: absoluteUrl('/opengraph-image'),
  ...shareImageSize,
  alt: ogImageAlt,
};

/**
 * A page that sets openGraph or twitter replaces the root layout's objects
 * wholesale, so every page has to emit the complete set itself.
 */
export function shareMetadata(
  { path, title, description }: SharedPage,
  { defaultImage = true, publishedTime }: ShareOptions = {},
): Metadata {
  const shared = {
    locale: 'en_AU',
    siteName,
    title,
    description,
    url: path,
    ...(defaultImage && { images: [defaultShareImage] }),
  };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: publishedTime
      ? { ...shared, type: 'article', publishedTime }
      : { ...shared, type: 'website' },
    twitter: {
      card: 'summary',
      title,
      description,
      ...(defaultImage && { images: [defaultShareImage.url] }),
    },
  };
}

export function pageMetadata(key: keyof typeof routeMetadata): Metadata {
  return shareMetadata(routeMetadata[key]);
}

export function getSitemapEntries(): MetadataRoute.Sitemap {
  const now = new Date();

  return Object.values(routeMetadata).map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: 'monthly',
    priority: route.path === '/' ? 1 : 0.7,
  }));
}

export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: siteUrl,
    jobTitle: profile.role,
    email: `mailto:${profile.email}`,
    sameAs: [links.github, links.linkedin, links.x],
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'UNSW Sydney',
      url: 'https://www.unsw.edu.au/',
    },
    knowsAbout: [
      'Fullstack software development',
      'Vehicle telemetry',
      'Education technology',
      'Sports technology',
      'React',
      'Next.js',
      'Python',
      'Database',
      'SQL',
    ],
    worksFor: workItems.map((item) => ({
      '@type': 'Organization',
      name: item.company,
    })),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl,
    description: siteDescription,
    inLanguage: 'en',
  };
}
