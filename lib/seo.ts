import { PostMeta } from './posts';

export interface SEOMetadata {
  title: string;
  description: string;
  openGraph: {
    title: string;
    description: string;
    type: string;
    publishedTime?: string;
    authors?: string[];
    tags?: string[];
  };
  twitter: {
    card: string;
    title: string;
    description: string;
  };
}

const SITE_NAME = 'Post Stream';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export function generatePostMetadata(post: PostMeta, slug: string): SEOMetadata {
  const title = `${post.title} | ${SITE_NAME}`;
  const description = post.excerpt || `Read ${post.title} on ${SITE_NAME}`;

  return {
    title,
    description,
    openGraph: {
      title: post.title,
      description,
      type: 'article',
      publishedTime: post.date,
      authors: post.author ? [post.author] : undefined,
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
    },
  };
}

export function generateHomeMetadata(): SEOMetadata {
  const title = `${SITE_NAME} - A Minimal Markdown Blog`;
  const description = 'A clean, minimal blog powered by markdown. Discover thoughtful articles and insights.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export function getCanonicalUrl(path: string = ''): string {
  return `${SITE_URL}${path}`;
}
