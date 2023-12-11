export interface PostFrontmatter {
  title: string;
  date: string;
  excerpt: string;
  author?: string;
  tags?: string[];
  coverImage?: string;
}

export interface Post extends PostFrontmatter {
  slug: string;
  content: string;
  readingTime?: string;
}

export interface PostMeta extends PostFrontmatter {
  slug: string;
}

export interface SEOData {
  title: string;
  description: string;
  openGraph?: {
    title: string;
    description: string;
    type: string;
    url?: string;
    images?: { url: string; alt: string }[];
  };
  twitter?: {
    card: string;
    title: string;
    description: string;
  };
}

export interface FeedItem {
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  content: string;
}
