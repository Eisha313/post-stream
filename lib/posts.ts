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
    console.warn('Posts directory does not exist:', postsDirectory);
    return false;
  }
  return true;
}

function parsePostFile(slug: string, fileContents: string): Post {
  const { data, content } = matter(fileContents);
  
  // Provide sensible defaults for missing frontmatter fields
  const title = data.title || slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const date = data.date ? new Date(data.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
  const excerpt = data.excerpt || content.slice(0, 160).replace(/[#*`\n]/g, '').trim() + '...';
  
  return {
    slug,
    title,
    date,
    excerpt,
    author: data.author,
    tags: data.tags || [],
    content,
  };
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
          const post = parsePostFile(slug, fileContents);
          
          return {
            slug: post.slug,
            title: post.title,
            date: post.date,
            excerpt: post.excerpt,
            author: post.author,
            tags: post.tags,
          };
        } catch (error) {
          console.error(`Error parsing post ${fileName}:`, error);
          return null;
        }
      })
      .filter((post): post is PostMeta => post !== null);

    return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch (error) {
    console.error('Error reading posts directory:', error);
    return [];
  }
}

export function getPostBySlug(slug: string): Post | null {
  if (!ensurePostsDirectory()) {
    return null;
  }

  try {
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    
    if (!fs.existsSync(fullPath)) {
      console.warn(`Post not found: ${slug}`);
      return null;
    }
    
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    return parsePostFile(slug, fileContents);
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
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
