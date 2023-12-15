# Contributing to Post Stream

Thank you for your interest in contributing to Post Stream! This document provides guidelines and instructions for contributing.

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Git

### Local Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/post-stream.git
   cd post-stream
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
post-stream/
├── app/                  # Next.js App Router pages
│   ├── posts/[slug]/     # Dynamic post pages
│   ├── feed.xml/         # RSS feed route
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Homepage
│   └── not-found.tsx     # 404 page
├── components/           # React components
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── PostCard.tsx
│   └── index.ts
├── lib/                  # Utility functions
│   ├── posts.ts          # Post handling
│   ├── markdown.ts       # Markdown processing
│   ├── seo.ts            # SEO utilities
│   ├── feed.ts           # RSS generation
│   ├── reading-time.ts   # Reading time calc
│   ├── cache.ts          # Caching utilities
│   ├── types.ts          # TypeScript types
│   └── index.ts          # Re-exports
├── posts/                # Markdown blog posts
└── docs/                 # Documentation
```

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow existing code patterns and conventions
- Use meaningful variable and function names
- Add JSDoc comments for public functions
- Keep functions small and focused

### Component Guidelines

- Use functional components with hooks
- Keep components in the `components/` directory
- Export components from `components/index.ts`
- Use Tailwind CSS for styling
- Ensure components are accessible

### Testing

Before submitting a PR:

1. Run the build to check for errors:
   ```bash
   npm run build
   ```
2. Test the production build locally:
   ```bash
   npm run start
   ```
3. Verify all pages render correctly
4. Check for TypeScript errors

## Making Changes

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

### Commit Messages

Follow conventional commit format:

```
type: description

[optional body]
```

Types:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Formatting
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance

Examples:
```
feat: add dark mode toggle
fix: resolve markdown parsing issue with code blocks
docs: update API documentation
```

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Update documentation if needed
4. Test your changes thoroughly
5. Submit a pull request

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Changes are tested locally
- [ ] Documentation is updated (if applicable)
- [ ] Commit messages follow conventions
- [ ] PR description explains the changes

## Adding Blog Posts

To add a new blog post:

1. Create a new `.md` file in `/posts`
2. Add required frontmatter:
   ```markdown
   ---
   title: "Your Title"
   date: "YYYY-MM-DD"
   excerpt: "Brief description"
   ---
   ```
3. Write your content in Markdown
4. Test locally before committing

## Reporting Issues

When reporting issues, please include:

- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, browser)
- Screenshots if applicable

## Feature Requests

Feature requests are welcome! Please:

- Check existing issues first
- Describe the feature clearly
- Explain the use case
- Consider implementation approach

## Questions?

Feel free to open an issue for questions or clarifications.

---

Thank you for contributing! 🎉
