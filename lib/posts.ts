import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const postsDirectory = path.join(process.cwd(), 'posts');

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  author?: string;
  tags?: string[];
}

export interface Post extends PostMeta {
  content: string;
}

function ensurePostsDirectory(): boolean {
  if (!fs.existsSync(postsDirectory)) {
    console.warn('Posts directory not found, creating empty directory');
    fs.mkdirSync(postsDirectory, { recursive: true });
    return false;
  }
  return true;
}

function parsePostFile(fileName: string): Post | null {
  try {
    const slug = fileName.replace(/\.md$/, '');
    const fullPath = path.join(postsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    // Ensure required fields have defaults
    const title = data.title || slug.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
    const date = data.date ? new Date(data.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    const excerpt = data.excerpt || content.slice(0, 150).replace(/\n/g, ' ').trim() + '...';

    return {
      slug,
      title,
      date,
      excerpt,
      author: data.author,
      tags: Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [],
      content,
    };
  } catch (error) {
    console.error(`Error parsing post file ${fileName}:`, error);
    return null;
  }
}

export function getAllPosts(): PostMeta[] {
  if (!ensurePostsDirectory()) {
    return [];
  }

  const fileNames = fs.readdirSync(postsDirectory);
  const mdFiles = fileNames.filter((name) => name.endsWith('.md'));

  const posts = mdFiles
    .map((fileName) => {
      const post = parsePostFile(fileName);
      if (!post) return null;
      
      const { content, ...meta } = post;
      return meta;
    })
    .filter((post): post is PostMeta => post !== null)
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));

  return posts;
}

export function getPostBySlug(slug: string): Post | null {
  if (!ensurePostsDirectory()) {
    return null;
  }

  const fileName = `${slug}.md`;
  const fullPath = path.join(postsDirectory, fileName);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  return parsePostFile(fileName);
}

export function getAllPostSlugs(): string[] {
  if (!ensurePostsDirectory()) {
    return [];
  }

  const fileNames = fs.readdirSync(postsDirectory);
  return fileNames
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.replace(/\.md$/, ''));
}
