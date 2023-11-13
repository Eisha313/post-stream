# post-stream

A minimal markdown-powered blog with dynamic routing and server-side rendering. Simply add markdown files to the `/posts` directory and they automatically become blog posts with SEO-friendly meta tags.

## Features

- 📝 Automatic route generation from markdown files
- 🚀 Server-side rendering with Next.js App Router
- 🎨 Clean, responsive typography with Tailwind CSS
- 🔍 SEO-friendly with dynamic meta tags

## Installation

```bash
npm install
```

## Usage

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view your blog.

### Adding Posts

Create markdown files in the `/posts` directory with frontmatter:

```markdown
---
title: My First Post
date: 2024-01-15
description: A brief description for SEO
---

Your content here...
```

The filename becomes the URL slug (e.g., `my-first-post.md` → `/posts/my-first-post`).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
post-stream/
├── app/
│   ├── page.tsx          # Home page with post list
│   └── posts/[slug]/
│       └── page.tsx      # Dynamic post pages
├── posts/                 # Your markdown files go here
└── lib/
    └── posts.ts          # Markdown parsing utilities
```