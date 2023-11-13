import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPostBySlug, getAllPosts } from '@/lib/posts';

interface PostPageProps {
	params: { slug: string };
}

// Generate static params for all posts
export async function generateStaticParams() {
	const posts = await getAllPosts();
	return posts.map((post) => ({
		slug: post.slug,
	}));
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
	const post = await getPostBySlug(params.slug);
	
	if (!post) {
		return {
			title: 'Post Not Found',
		};
	}

	return {
		title: `${post.title} | post-stream`,
		description: post.description || `Read ${post.title} on post-stream`,
		openGraph: {
			title: post.title,
			description: post.description || `Read ${post.title} on post-stream`,
			type: 'article',
			publishedTime: post.date,
		},
	};
}

export default async function PostPage({ params }: PostPageProps) {
	const post = await getPostBySlug(params.slug);

	if (!post) {
		notFound();
	}

	return (
		<article>
			<Link 
				href="/"
				className="text-blue-600 dark:text-blue-400 hover:underline mb-8 inline-block"
			>
				← Back to posts
			</Link>

			<header className="mb-8">
				<h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
					{post.title}
				</h1>
				<time className="text-gray-500 dark:text-gray-400">
					{post.date}
				</time>
			</header>

			<div 
				className="prose prose-gray dark:prose-invert max-w-none"
				dangerouslySetInnerHTML={{ __html: post.content }}
			/>
		</article>
	);
}