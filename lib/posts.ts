import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Post, PostMeta } from './types';
import { calculateReadingTime } from './reading-time';

const postsDirectory = path.join(process.cwd(), 'posts');

function ensurePostsDirectory(): boolean {
  try {
    if (!fs.existsSync(postsDirectory)) {
      fs.mkdirSync(postsDirectory, { recursive: true });
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error accessing posts directory:', error);
    return false;
  }
}

export function getAllPosts(): PostMeta[] {
  if (!ensurePostsDirectory()) {
    return [];
  }

  try {
    const fileNames = fs.readdirSync(postsDirectory);
    const posts = fileNames
      .filter((fileName) => fileName.endsWith('.md'))
      .map((fileName) => {
        const slug = fileName.replace(/\.md$/, '');
        const fullPath = path.join(postsDirectory, fileName);
        
        try {
          const fileContents = fs.readFileSync(fullPath, 'utf8');
          const { data, content } = matter(fileContents);
          const readingTime = calculateReadingTime(content);

          return {
            slug,
            title: data.title || 'Untitled',
            date: data.date || new Date().toISOString().split('T')[0],
            excerpt: data.excerpt || '',
            author: data.author,
            tags: data.tags || [],
            readingTime,
          } as PostMeta;
        } catch (error) {
          console.error(`Error reading post ${fileName}:`, error);
          return null;
        }
      })
      .filter((post): post is PostMeta => post !== null);

    return posts.sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));
  } catch (error) {
    console.error('Error reading posts directory:', error);
    return [];
  }
}

export function getPostBySlug(slug: string): Post | null {
  if (!ensurePostsDirectory()) {
    return null;
  }

  // Sanitize slug to prevent directory traversal
  const sanitizedSlug = slug.replace(/[^a-zA-Z0-9-_]/g, '');
  
  if (sanitizedSlug !== slug) {
    console.warn(`Slug was sanitized from "${slug}" to "${sanitizedSlug}"`);
  }

  const fullPath = path.join(postsDirectory, `${sanitizedSlug}.md`);

  try {
    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);
    const readingTime = calculateReadingTime(content);

    return {
      slug: sanitizedSlug,
      title: data.title || 'Untitled',
      date: data.date || new Date().toISOString().split('T')[0],
      excerpt: data.excerpt || '',
      author: data.author,
      tags: data.tags || [],
      content,
      readingTime,
    };
  } catch (error) {
    console.error(`Error reading post "${sanitizedSlug}":`, error);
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
    console.error('Error getting slugs:', error);
    return [];
  }
}
