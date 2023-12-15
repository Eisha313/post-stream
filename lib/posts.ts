import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Post, PostMeta } from './types';
import { cache } from './cache';
import { calculateReadingTime } from './reading-time';

const postsDirectory = path.join(process.cwd(), 'posts');

class PostNotFoundError extends Error {
  constructor(slug: string) {
    super(`Post not found: ${slug}`);
    this.name = 'PostNotFoundError';
  }
}

class PostParseError extends Error {
  constructor(slug: string, cause?: Error) {
    super(`Failed to parse post: ${slug}`);
    this.name = 'PostParseError';
    this.cause = cause;
  }
}

function getPostFiles(): string[] {
  try {
    if (!fs.existsSync(postsDirectory)) {
      console.warn('Posts directory does not exist:', postsDirectory);
      return [];
    }
    return fs.readdirSync(postsDirectory).filter((file) => file.endsWith('.md'));
  } catch (error) {
    console.error('Error reading posts directory:', error);
    return [];
  }
}

function parsePostFile(slug: string): { data: Record<string, unknown>; content: string } | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`);
  
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  
  try {
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    return matter(fileContents);
  } catch (error) {
    throw new PostParseError(slug, error as Error);
  }
}

function createPostMeta(slug: string, data: Record<string, unknown>, content: string): PostMeta {
  return {
    slug,
    title: (data.title as string) || 'Untitled',
    date: (data.date as string) || new Date().toISOString().split('T')[0],
    excerpt: (data.excerpt as string) || content.slice(0, 160).replace(/\n/g, ' ').trim() + '...',
    author: data.author as string | undefined,
    tags: (data.tags as string[]) || [],
    readingTime: calculateReadingTime(content),
  };
}

export function getPostSlugs(): string[] {
  return getPostFiles().map((file) => file.replace(/\.md$/, ''));
}

export function getPostBySlug(slug: string): Post | null {
  const cacheKey = `post:${slug}`;
  const cached = cache.get<Post>(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  const parsed = parsePostFile(slug);
  
  if (!parsed) {
    return null;
  }
  
  const { data, content } = parsed;
  const meta = createPostMeta(slug, data, content);
  
  const post: Post = {
    ...meta,
    content,
  };
  
  cache.set(cacheKey, post);
  return post;
}

export function getAllPosts(): PostMeta[] {
  const cacheKey = 'posts:all';
  const cached = cache.get<PostMeta[]>(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  const slugs = getPostSlugs();
  const posts = slugs
    .map((slug) => {
      try {
        const post = getPostBySlug(slug);
        if (!post) return null;
        
        const { content, ...meta } = post;
        return meta;
      } catch (error) {
        console.error(`Error loading post ${slug}:`, error);
        return null;
      }
    })
    .filter((post): post is PostMeta => post !== null)
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));
  
  cache.set(cacheKey, posts);
  return posts;
}

export function getPostsByTag(tag: string): PostMeta[] {
  const cacheKey = `posts:tag:${tag}`;
  const cached = cache.get<PostMeta[]>(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  const posts = getAllPosts().filter((post) =>
    post.tags?.some((t) => t.toLowerCase() === tag.toLowerCase())
  );
  
  cache.set(cacheKey, posts);
  return posts;
}

export function getAllTags(): string[] {
  const cacheKey = 'tags:all';
  const cached = cache.get<string[]>(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  const posts = getAllPosts();
  const tagSet = new Set<string>();
  
  posts.forEach((post) => {
    post.tags?.forEach((tag) => tagSet.add(tag.toLowerCase()));
  });
  
  const tags = Array.from(tagSet).sort();
  cache.set(cacheKey, tags);
  return tags;
}

export { PostNotFoundError, PostParseError };
