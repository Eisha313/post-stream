import { getAllPosts } from '@/lib/posts';
import { PostCard } from '@/components';

export default async function HomePage() {
  const posts = await getAllPosts();

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Welcome to Post Stream
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          No posts available yet. Check back soon!
        </p>
        <p className="text-gray-500 dark:text-gray-500">
          Add markdown files to the <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">/posts</code> directory to get started.
        </p>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Welcome to Post Stream
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          A minimal markdown-powered blog
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
          Latest Posts
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
