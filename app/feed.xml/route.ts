import { generateRSSFeed, getRSSHeaders } from '@/lib/feed';

export async function GET() {
  const feed = await generateRSSFeed();
  const headers = getRSSHeaders();

  return new Response(feed, {
    headers,
  });
}
