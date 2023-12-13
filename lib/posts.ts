import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Post, PostMeta } from './types';
import { parseMarkdown } from './markdown';
import { calculateReadingTime } from './reading-time';
import { withCache, invalidateCache } from './cache';

const postsDirectory = path.join(process.cwd(), 'posts');

function getPostFiles(): string[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }
  return fs.readdirSync(postsDirectory).filter((file) => file.endsWith('.md'));
}

function parsePostFile(slug: string): Post | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`);
  
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);
  const htmlContent = parseMarkdown(content);
  const readingTime = calculateReadingTime(content);
  
  return {
    slug,
    title: data.title || slug,
    date: data.date || new Date().toISOString(),
    excerpt: data.excerpt || '',
    content: htmlContent,
    readingTime,
    author: data.author,
    tags: data.tags || [],
  };
}

function extractPostMeta(post: Post): PostMeta {
  const { content, ...meta } = post;
  return meta;
}

export function getAllPosts(): Post[] {
  return withCache('all-posts', () => {
    const files = getPostFiles();
    
    const posts = files
      .map((file) => {
        const slug = file.replace(/\.md$/, '');
        return parsePostFile(slug);
      })
      .filter((post): post is Post => post !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return posts;
  }) as Post[];
}

export function getAllPostsMeta(): PostMeta[] {
  return withCache('all-posts-meta', () => {
    return getAllPosts().map(extractPostMeta);
  }) as PostMeta[];
}

export function getPostBySlug(slug: string): Post | null {
  return withCache(`post-${slug}`, () => {
    return parsePostFile(slug);
  }) as Post | null;
}

export function getPostSlugs(): string[] {
  return withCache('post-slugs', () => {
    return getPostFiles().map((file) => file.replace(/\.md$/, ''));
  }) as string[];
}

export function getAdjacentPosts(currentSlug: string): {
  previous: PostMeta | null;
  next: PostMeta | null;
} {
  const posts = getAllPostsMeta();
  const currentIndex = posts.findIndex((post) => post.slug === currentSlug);
  
  if (currentIndex === -1) {
    return { previous: null, next: null };
  }
  
  return {
    previous: currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null,
    next: currentIndex > 0 ? posts[currentIndex - 1] : null,
  };
}

export function refreshPostsCache(): void {
  invalidateCache('post');
}
