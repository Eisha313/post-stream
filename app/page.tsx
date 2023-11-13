import Link from 'next/link';
import { getAllPosts } from '@/lib/posts';

export default async function Home() {
	const posts = await getAllPosts();

	return (
		<div>
			<header className="mb-12">
				<h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
					post-stream
				</h1>
				<p className="mt-2 text-gray-600 dark:text-gray-400">
					A minimal markdown-powered blog
				</p>
			</header>

			<section>
				<h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
					Posts
				</h2>
				
				{posts.length === 0 ? (
					<p className="text-gray-500 dark:text-gray-400">
						No posts yet. Add markdown files to the /posts directory.
					</p>
				) : (
					<ul className="space-y-6">
						{posts.map((post) => (
							<li key={post.slug}>
								<Link 
									href={`/posts/${post.slug}`}
									className="block group"
								>
									<article className="border-b border-gray-200 dark:border-gray-800 pb-6">
										<h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
											{post.title}
										</h3>
										<time className="text-sm text-gray-500 dark:text-gray-400">
											{post.date}
										</time>
										{post.description && (
											<p className="mt-2 text-gray-600 dark:text-gray-300">
												{post.description}
											</p>
										)}
									</article>
								</Link>
							</li>
						))}
					</ul>
				)}
			</section>
		</div>
	);
}