import { getAllPosts } from '@/lib/posts';
import { PostCard } from '@/components';

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <div className="max-w-4xl mx-auto">
      <section className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome to Post Stream
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          A minimal markdown-powered blog with clean typography and great reading experience.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Latest Posts
        </h2>
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No posts yet. Add markdown files to the /posts directory to get started.
            </p>
            <a
              href="/docs/CONTRIBUTING.md"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Learn how to create posts →
            </a>
          </div>
        ) : (
          <div className="space-y-8">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
