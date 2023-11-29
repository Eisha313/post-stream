import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { markdownToHtml, estimateReadingTime, extractExcerpt } from './markdown';

const postsDirectory = path.join(process.cwd(), 'posts');

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  author?: string;
  tags?: string[];
  readingTime: number;
}

export interface Post extends PostMeta {
  content: string;
}

export function getPostSlugs(): string[] {
  const fileNames = fs.readdirSync(postsDirectory);
  return fileNames
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.replace(/\.md$/, ''));
}

export function getPostBySlug(slug: string): Post | null {
  try {
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    return {
      slug,
      title: data.title || slug,
      date: data.date || new Date().toISOString(),
      excerpt: data.excerpt || extractExcerpt(content),
      author: data.author,
      tags: data.tags,
      content,
      readingTime: estimateReadingTime(content),
    };
  } catch {
    return null;
  }
}

export async function getPostWithHtml(slug: string): Promise<(Post & { htmlContent: string }) | null> {
  const post = getPostBySlug(slug);
  if (!post) return null;

  const htmlContent = await markdownToHtml(post.content);
  return { ...post, htmlContent };
}

export function getAllPosts(): PostMeta[] {
  const slugs = getPostSlugs();
  const posts = slugs
    .map((slug) => getPostBySlug(slug))
    .filter((post): post is Post => post !== null)
    .map(({ content, ...meta }) => meta)
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));

  return posts;
}
