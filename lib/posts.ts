import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Post, PostMeta } from './types';
import { parseMarkdown } from './markdown';
import { calculateReadingTime } from './reading-time';
import { getCachedData, setCachedData, CACHE_KEYS } from './cache';

const postsDirectory = path.join(process.cwd(), 'posts');

function ensurePostsDirectory(): boolean {
  try {
    if (!fs.existsSync(postsDirectory)) {
      console.warn('Posts directory does not exist:', postsDirectory);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error checking posts directory:', error);
    return false;
  }
}

function validatePostMeta(data: Record<string, unknown>, slug: string): Partial<PostMeta> {
  const now = new Date().toISOString().split('T')[0];
  
  return {
    title: typeof data.title === 'string' ? data.title : formatSlugAsTitle(slug),
    date: typeof data.date === 'string' ? data.date : now,
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    author: typeof data.author === 'string' ? data.author : 'Anonymous',
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [],
  };
}

function formatSlugAsTitle(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getAllPosts(): PostMeta[] {
  const cached = getCachedData<PostMeta[]>(CACHE_KEYS.ALL_POSTS);
  if (cached) return cached;

  if (!ensurePostsDirectory()) {
    return [];
  }

  try {
    const fileNames = fs.readdirSync(postsDirectory);
    const posts = fileNames
      .filter((fileName) => fileName.endsWith('.md'))
      .map((fileName) => {
        try {
          const slug = fileName.replace(/\.md$/, '');
          const fullPath = path.join(postsDirectory, fileName);
          const fileContents = fs.readFileSync(fullPath, 'utf8');
          const { data, content } = matter(fileContents);
          const validatedData = validatePostMeta(data, slug);
          const readingTime = calculateReadingTime(content);

          return {
            slug,
            title: validatedData.title!,
            date: validatedData.date!,
            excerpt: validatedData.excerpt!,
            author: validatedData.author!,
            tags: validatedData.tags!,
            readingTime,
          };
        } catch (error) {
          console.error(`Error processing post ${fileName}:`, error);
          return null;
        }
      })
      .filter((post): post is PostMeta => post !== null)
      .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));

    setCachedData(CACHE_KEYS.ALL_POSTS, posts);
    return posts;
  } catch (error) {
    console.error('Error reading posts directory:', error);
    return [];
  }
}

export function getPostBySlug(slug: string): Post | null {
  const cacheKey = `${CACHE_KEYS.POST_PREFIX}${slug}`;
  const cached = getCachedData<Post>(cacheKey);
  if (cached) return cached;

  if (!ensurePostsDirectory()) {
    return null;
  }

  // Sanitize slug to prevent directory traversal
  const sanitizedSlug = slug.replace(/[^a-zA-Z0-9-_]/g, '');
  if (sanitizedSlug !== slug) {
    console.warn('Slug contained invalid characters:', slug);
    return null;
  }

  const fullPath = path.join(postsDirectory, `${sanitizedSlug}.md`);

  try {
    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);
    const validatedData = validatePostMeta(data, sanitizedSlug);
    const htmlContent = parseMarkdown(content);
    const readingTime = calculateReadingTime(content);

    const post: Post = {
      slug: sanitizedSlug,
      title: validatedData.title!,
      date: validatedData.date!,
      excerpt: validatedData.excerpt!,
      author: validatedData.author!,
      tags: validatedData.tags!,
      content: htmlContent,
      readingTime,
    };

    setCachedData(cacheKey, post);
    return post;
  } catch (error) {
    console.error(`Error reading post ${sanitizedSlug}:`, error);
    return null;
  }
}

export function getAllSlugs(): string[] {
  if (!ensurePostsDirectory()) {
    return [];
  }

  try {
    const fileNames = fs.readdirSync(postsDirectory);
    return fileNames
      .filter((fileName) => fileName.endsWith('.md'))
      .map((fileName) => fileName.replace(/\.md$/, ''));
  } catch (error) {
    console.error('Error reading post slugs:', error);
    return [];
  }
}

export function getPostsByTag(tag: string): PostMeta[] {
  const allPosts = getAllPosts();
  return allPosts.filter((post) =>
    post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
  );
}

export function getAllTags(): string[] {
  const allPosts = getAllPosts();
  const tagSet = new Set<string>();
  allPosts.forEach((post) => {
    post.tags.forEach((tag) => tagSet.add(tag.toLowerCase()));
  });
  return Array.from(tagSet).sort();
}
