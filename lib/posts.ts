import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Post, PostMeta, PostFrontmatter } from './types';

const postsDirectory = path.join(process.cwd(), 'posts');

function validateFrontmatter(data: Record<string, unknown>): PostFrontmatter {
  if (typeof data.title !== 'string' || !data.title) {
    throw new Error('Post must have a title');
  }
  if (typeof data.date !== 'string' || !data.date) {
    throw new Error('Post must have a date');
  }
  if (typeof data.excerpt !== 'string' || !data.excerpt) {
    throw new Error('Post must have an excerpt');
  }

  return {
    title: data.title,
    date: data.date,
    excerpt: data.excerpt,
    author: typeof data.author === 'string' ? data.author : undefined,
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : undefined,
    coverImage: typeof data.coverImage === 'string' ? data.coverImage : undefined,
  };
}

function getPostSlugs(): string[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }
  return fs.readdirSync(postsDirectory)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

export function getAllPosts(): PostMeta[] {
  const slugs = getPostSlugs();
  
  const posts = slugs
    .map((slug) => {
      try {
        const fullPath = path.join(postsDirectory, `${slug}.md`);
        const fileContents = fs.readFileSync(fullPath, 'utf8');
        const { data } = matter(fileContents);
        const frontmatter = validateFrontmatter(data);
        
        return {
          slug,
          ...frontmatter,
        };
      } catch (error) {
        console.error(`Error parsing post ${slug}:`, error);
        return null;
      }
    })
    .filter((post): post is PostMeta => post !== null)
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));
  
  return posts;
}

export function getPostBySlug(slug: string): Post | null {
  try {
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    
    if (!fs.existsSync(fullPath)) {
      return null;
    }
    
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);
    const frontmatter = validateFrontmatter(data);
    
    return {
      slug,
      content,
      ...frontmatter,
    };
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
    return null;
  }
}

export function getPostSlugsForStaticParams(): { slug: string }[] {
  return getPostSlugs().map((slug) => ({ slug }));
}
