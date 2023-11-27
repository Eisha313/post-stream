import Link from 'next/link';
import { PostMeta } from '@/lib/posts';

interface PostCardProps {
  post: PostMeta;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="border-b border-gray-200 pb-8 mb-8 last:border-b-0">
      <Link href={`/posts/${post.slug}`} className="group">
        <h2 className="text-2xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
          {post.title}
        </h2>
      </Link>
      <time className="text-sm text-gray-500 block mb-3">
        {new Date(post.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}
      </time>
      {post.excerpt && (
        <p className="text-gray-600 leading-relaxed mb-4">
          {post.excerpt}
        </p>
      )}
      <Link 
        href={`/posts/${post.slug}`}
        className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center"
      >
        Read more
        <svg 
          className="ml-1 w-4 h-4" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M9 5l7 7-7 7" 
          />
        </svg>
      </Link>
    </article>
  );
}
