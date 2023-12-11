import { Metadata } from 'next';
import { Post, SEOData } from './types';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const siteName = 'PostStream';

export function generatePostSEO(post: Post): SEOData {
  const url = `${siteUrl}/posts/${post.slug}`;
  
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url,
      images: post.coverImage ? [{ url: post.coverImage, alt: post.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
    },
  };
}

export function generateMetadata(seoData: SEOData): Metadata {
  return {
    title: `${seoData.title} | ${siteName}`,
    description: seoData.description,
    openGraph: seoData.openGraph ? {
      title: seoData.openGraph.title,
      description: seoData.openGraph.description,
      type: seoData.openGraph.type as 'article' | 'website',
      url: seoData.openGraph.url,
      siteName,
      images: seoData.openGraph.images,
    } : undefined,
    twitter: seoData.twitter ? {
      card: seoData.twitter.card as 'summary_large_image' | 'summary',
      title: seoData.twitter.title,
      description: seoData.twitter.description,
    } : undefined,
  };
}

export function generateHomeSEO(): Metadata {
  return {
    title: siteName,
    description: 'A minimal markdown-powered blog with dynamic routing and server-side rendering',
    openGraph: {
      title: siteName,
      description: 'A minimal markdown-powered blog with dynamic routing and server-side rendering',
      type: 'website',
      url: siteUrl,
      siteName,
    },
  };
}
