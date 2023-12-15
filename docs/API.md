# Post Stream API Documentation

This document provides detailed documentation for all library modules in Post Stream.

## Table of Contents

- [Posts Module](#posts-module)
- [Markdown Module](#markdown-module)
- [SEO Module](#seo-module)
- [Feed Module](#feed-module)
- [Reading Time Module](#reading-time-module)
- [Cache Module](#cache-module)
- [Types](#types)

---

## Posts Module

**Location:** `lib/posts.ts`

Handles all post-related operations including reading, parsing, and sorting markdown files.

### Functions

#### `getAllPosts()`

Retrieves all posts from the `/posts` directory, sorted by date (newest first).

```typescript
function getAllPosts(): Post[]
```

**Returns:** Array of `Post` objects

**Example:**
```typescript
import { getAllPosts } from '@/lib/posts';

const posts = getAllPosts();
posts.forEach(post => {
  console.log(post.title, post.date);
});
```

#### `getPostBySlug(slug: string)`

Retrieves a single post by its slug (filename without `.md` extension).

```typescript
function getPostBySlug(slug: string): Post | null
```

**Parameters:**
- `slug` - The post identifier (e.g., "welcome" for `welcome.md`)

**Returns:** `Post` object or `null` if not found

**Example:**
```typescript
import { getPostBySlug } from '@/lib/posts';

const post = getPostBySlug('welcome');
if (post) {
  console.log(post.content);
}
```

#### `getAllSlugs()`

Retrieves all available post slugs for static generation.

```typescript
function getAllSlugs(): string[]
```

**Returns:** Array of slug strings

---

## Markdown Module

**Location:** `lib/markdown.ts`

Converts markdown content to HTML with syntax highlighting support.

### Functions

#### `markdownToHtml(markdown: string)`

Converts markdown string to sanitized HTML.

```typescript
function markdownToHtml(markdown: string): string
```

**Parameters:**
- `markdown` - Raw markdown content

**Returns:** HTML string

**Features:**
- GitHub Flavored Markdown support
- Syntax highlighting for code blocks
- Safe HTML output

**Example:**
```typescript
import { markdownToHtml } from '@/lib/markdown';

const html = markdownToHtml('# Hello World');
// Returns: <h1>Hello World</h1>
```

---

## SEO Module

**Location:** `lib/seo.ts`

Generates SEO metadata for pages and posts.

### Functions

#### `generateMetadata(options: MetadataOptions)`

Generates Next.js Metadata object for SEO.

```typescript
function generateMetadata(options: MetadataOptions): Metadata
```

**Parameters:**
- `options.title` - Page title
- `options.description` - Page description
- `options.path` - URL path (optional)
- `options.image` - OG image URL (optional)
- `options.type` - Content type: 'website' | 'article' (optional)

**Returns:** Next.js `Metadata` object

**Example:**
```typescript
import { generateMetadata } from '@/lib/seo';

export const metadata = generateMetadata({
  title: 'My Blog Post',
  description: 'An interesting article about...',
  path: '/posts/my-post',
  type: 'article'
});
```

---

## Feed Module

**Location:** `lib/feed.ts`

Generates RSS feed for blog syndication.

### Functions

#### `generateRssFeed(posts: Post[])`

Generates RSS 2.0 XML feed from posts.

```typescript
function generateRssFeed(posts: Post[]): string
```

**Parameters:**
- `posts` - Array of Post objects

**Returns:** RSS XML string

**Example:**
```typescript
import { generateRssFeed } from '@/lib/feed';
import { getAllPosts } from '@/lib/posts';

const posts = getAllPosts();
const rssFeed = generateRssFeed(posts);
```

---

## Reading Time Module

**Location:** `lib/reading-time.ts`

Calculates estimated reading time for content.

### Functions

#### `calculateReadingTime(content: string)`

Estimates reading time based on word count.

```typescript
function calculateReadingTime(content: string): ReadingTime
```

**Parameters:**
- `content` - Text content to analyze

**Returns:** `ReadingTime` object with `text` and `minutes` properties

**Example:**
```typescript
import { calculateReadingTime } from '@/lib/reading-time';

const time = calculateReadingTime(post.content);
console.log(time.text); // "5 min read"
console.log(time.minutes); // 5
```

---

## Cache Module

**Location:** `lib/cache.ts`

In-memory caching for expensive operations.

### Functions

#### `getCached<T>(key: string, fetcher: () => T, ttl?: number)`

Retrieves cached value or executes fetcher function.

```typescript
function getCached<T>(key: string, fetcher: () => T, ttl?: number): T
```

**Parameters:**
- `key` - Cache key identifier
- `fetcher` - Function to execute on cache miss
- `ttl` - Time-to-live in milliseconds (optional, default: 5 minutes)

**Returns:** Cached or freshly fetched value

**Example:**
```typescript
import { getCached } from '@/lib/cache';

const posts = getCached('all-posts', () => {
  return expensivePostFetch();
}, 60000); // Cache for 1 minute
```

#### `clearCache(key?: string)`

Clears cache entries.

```typescript
function clearCache(key?: string): void
```

**Parameters:**
- `key` - Specific key to clear (optional, clears all if omitted)

---

## Types

**Location:** `lib/types.ts`

### Post

```typescript
interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  author?: string;
  tags?: string[];
  coverImage?: string;
}
```

### PostMeta

```typescript
interface PostMeta {
  title: string;
  date: string;
  excerpt: string;
  author?: string;
  tags?: string[];
  coverImage?: string;
}
```

### ReadingTime

```typescript
interface ReadingTime {
  text: string;
  minutes: number;
  words: number;
}
```

### MetadataOptions

```typescript
interface MetadataOptions {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
}
```

---

## Usage Tips

### Importing

All modules are re-exported from `lib/index.ts`:

```typescript
import { 
  getAllPosts, 
  getPostBySlug, 
  markdownToHtml,
  generateMetadata,
  calculateReadingTime 
} from '@/lib';
```

### Adding New Posts

1. Create a new `.md` file in the `/posts` directory
2. Add frontmatter with required fields:

```markdown
---
title: "Your Post Title"
date: "2024-01-15"
excerpt: "A brief description of your post"
---

Your content here...
```

3. The post will automatically appear on the homepage and be accessible at `/posts/[filename]`
