import { Metadata } from 'next';
import { getAllPosts } from '@/lib/posts';
import { PostCard } from '@/components';
import { generateHomeMetadata, getCanonicalUrl } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = generateHomeMetadata();
  
  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      ...seo.openGraph,
      url: getCanonicalUrl(),
    },
    twitter: seo.twitter,
    alternates: {
      canonical: getCanonicalUrl(),
    },
  };
}

export default function Home() {
  const posts = getAllPosts();

  return (
    <div className="max-w-4xl mx-auto">
      <section className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to Post Stream
        </h1>
        <p className="text-xl text-gray-600">
          A minimal, markdown-powered blog built with Next.js
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Latest Posts
        </h2>
        {posts.length === 0 ? (
          <p className="text-gray-600">No posts yet. Check back soon!</p>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
