# Deployment Guide

This guide covers deploying your Post Stream blog to various platforms.

## Table of Contents

- [Vercel (Recommended)](#vercel-recommended)
- [Netlify](#netlify)
- [Docker](#docker)
- [Self-Hosted](#self-hosted)
- [Environment Variables](#environment-variables)

## Vercel (Recommended)

Vercel is the easiest way to deploy a Next.js application.

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/post-stream)

### Manual Deployment

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy:
   ```bash
   vercel
   ```

4. For production:
   ```bash
   vercel --prod
   ```

### Configuration

Create a `vercel.json` for custom settings:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs"
}
```

## Netlify

### Setup

1. Create a `netlify.toml` in your project root:
   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [[plugins]]
     package = "@netlify/plugin-nextjs"
   ```

2. Install the Next.js plugin:
   ```bash
   npm install -D @netlify/plugin-nextjs
   ```

### Deploy

1. Connect your repository to Netlify
2. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
3. Deploy!

## Docker

### Dockerfile

Create a `Dockerfile` in your project root:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Build and Run

```bash
# Build the image
docker build -t post-stream .

# Run the container
docker run -p 3000:3000 post-stream
```

### Docker Compose

Create a `docker-compose.yml`:

```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

## Self-Hosted

### Prerequisites

- Node.js 18+ installed
- PM2 or similar process manager
- Nginx or Apache for reverse proxy

### Setup

1. Clone and build:
   ```bash
   git clone https://github.com/yourusername/post-stream.git
   cd post-stream
   npm ci
   npm run build
   ```

2. Install PM2:
   ```bash
   npm install -g pm2
   ```

3. Create PM2 ecosystem file (`ecosystem.config.js`):
   ```javascript
   module.exports = {
     apps: [{
       name: 'post-stream',
       script: 'npm',
       args: 'start',
       env: {
         NODE_ENV: 'production',
         PORT: 3000
       }
     }]
   };
   ```

4. Start with PM2:
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### SSL with Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|--------|
| `NEXT_PUBLIC_SITE_URL` | Your site's URL | `http://localhost:3000` |
| `NEXT_PUBLIC_SITE_NAME` | Site name for SEO | `Post Stream` |
| `NODE_ENV` | Environment mode | `development` |

### Setting Environment Variables

#### Vercel
Set in Project Settings → Environment Variables

#### Netlify
Set in Site Settings → Build & Deploy → Environment

#### Docker
Pass via `-e` flag or `docker-compose.yml`

#### Self-Hosted
Create a `.env.local` file or set in your process manager

## Performance Optimization

### Enable Output Standalone

In `next.config.js`:
```javascript
module.exports = {
  output: 'standalone',
};
```

### Caching Headers

Configure caching in your reverse proxy for static assets:

```nginx
location /_next/static {
    proxy_pass http://localhost:3000;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

## Troubleshooting

### Build Fails
- Check Node.js version (18+ required)
- Clear `.next` folder and `node_modules`
- Run `npm ci` instead of `npm install`

### 404 on Dynamic Routes
- Ensure `generateStaticParams` is working
- Check that markdown files exist in `/posts`

### Styles Not Loading
- Verify Tailwind configuration
- Check `globals.css` imports

---

For more help, see our [Contributing Guide](./CONTRIBUTING.md) or open an issue.