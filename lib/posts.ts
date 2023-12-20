import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Post, PostMeta, PostFrontmatter } from './types';
import { cache } from './cache';
import { calculateReadingTime } from './reading-time';

const postsDirectory = path.join(process.cwd(), 'posts');

class PostNotFoundError extends Error {
  constructor(slug: string) {
    super(`Post not found: ${slug}`);
    this.name = 'PostNotFoundError';
  }
}

class PostParsingError extends Error {
  constructor(slug: string, originalError: Error) {
    super(`Failed to parse post: ${slug}`);
    this.name = 'PostParsingError';
    this.cause = originalError;
  }
}

function validateFrontmatter(data: Record<string, unknown>, slug: string): PostFrontmatter {
  if (typeof data.title !== 'string' || !data.title.trim()) {
    throw new Error(`Missing or invalid title in post: ${slug}`);
  }

  if (typeof data.date !== 'string' && !(data.date instanceof Date)) {
    throw new Error(`Missing or invalid date in post: ${slug}`);
  }

  return {
    title: data.title.trim(),
    date: data.date instanceof Date ? data.date.toISOString().split('T')[0] : data.date,
    excerpt: typeof data.excerpt === 'string' ? data.excerpt.trim() : undefined,
    author: typeof data.author === 'string' ? data.author.trim() : undefined,
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : undefined,
  };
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

function parsePostFile(slug: string, fileContents: string): { frontmatter: PostFrontmatter; content: string } {
  try {
    const { data, content } = matter(fileContents);
    const frontmatter = validateFrontmatter(data, slug);
    return { frontmatter, content };
  } catch (error) {
    throw new PostParsingError(slug, error instanceof Error ? error : new Error(String(error)));
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const cacheKey = `post:${slug}`;
  
  const cached = cache.get<Post>(cacheKey);
  if (cached) return cached;

  const fullPath = path.join(postsDirectory, `${slug}.md`);
  
  try {
    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { frontmatter, content } = parsePostFile(slug, fileContents);
    const readingTime = calculateReadingTime(content);

    const post: Post = {
      slug,
      content,
      readingTime,
      ...frontmatter,
    };

    cache.set(cacheKey, post);
    return post;
  } catch (error) {
    if (error instanceof PostParsingError) {
      console.error(error.message, error.cause);
    } else {
      console.error(`Error loading post ${slug}:`, error);
    }
    return null;
  }
}

export async function getAllPosts(): Promise<PostMeta[]> {
  const cacheKey = 'all-posts';
  
  const cached = cache.get<PostMeta[]>(cacheKey);
  if (cached) return cached;

  const fileNames = getPostFiles();
  
  const postsPromises = fileNames.map(async (fileName) => {
    const slug = fileName.replace(/\.md$/, '');
    const post = await getPostBySlug(slug);
    
    if (!post) return null;

    const { content, ...meta } = post;
    return meta;
  });

  const postsResults = await Promise.all(postsPromises);
  
  const posts = postsResults
    .filter((post): post is PostMeta => post !== null)
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));

  cache.set(cacheKey, posts);
  return posts;
}

export async function getPostSlugs(): Promise<string[]> {
  const fileNames = getPostFiles();
  return fileNames.map((fileName) => fileName.replace(/\.md$/, ''));
}

export async function getPostsByTag(tag: string): Promise<PostMeta[]> {
  const allPosts = await getAllPosts();
  return allPosts.filter((post) => post.tags?.includes(tag));
}

export async function getAllTags(): Promise<string[]> {
  const allPosts = await getAllPosts();
  const tagsSet = new Set<string>();
  
  allPosts.forEach((post) => {
    post.tags?.forEach((tag) => tagsSet.add(tag));
  });
  
  return Array.from(tagsSet).sort();
}

export { PostNotFoundError, PostParsingError };
