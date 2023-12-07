import Link from 'next/link';
import { PostMeta } from '@/lib/posts';

interface PostCardProps {
  post: PostMeta;
}

export function PostCard({ post }: PostCardProps) {
  const formattedDate = new Date(post.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <article className="group border-b border-gray-200 dark:border-gray-700 pb-8 mb-8 last:border-b-0">
      <Link href={`/posts/${post.slug}`}>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2">
          {post.title}
        </h2>
      </Link>
      
      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
        <time dateTime={post.date}>{formattedDate}</time>
        <span>•</span>
        <span>{post.readingTime.text}</span>
        {post.author && (
          <>
            <span>•</span>
            <span>by {post.author}</span>
          </>
        )}
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
        {post.excerpt}
      </p>
      
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
