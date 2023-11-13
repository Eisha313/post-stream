import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const postsDirectory = path.join(process.cwd(), 'posts');

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	description?: string;
}

export interface Post extends PostMeta {
	content: string;
}

/**
 * Get all posts sorted by date (newest first)
 */
export async function getAllPosts(): Promise<PostMeta[]> {
	// Create posts directory if it doesn't exist
	if (!fs.existsSync(postsDirectory)) {
		fs.mkdirSync(postsDirectory, { recursive: true });
		return [];
	}

	const fileNames = fs.readdirSync(postsDirectory);
	const posts = fileNames
		.filter((fileName) => fileName.endsWith('.md'))
		.map((fileName) => {
			const slug = fileName.replace(/\.md$/, '');
			const fullPath = path.join(postsDirectory, fileName);
			const fileContents = fs.readFileSync(fullPath, 'utf8');
			const { data } = matter(fileContents);

			return {
				slug,
				title: data.title || slug,
				date: data.date ? String(data.date) : 'No date',
				description: data.description,
			};
		});

	// Sort by date descending
	return posts.sort((a, b) => {
		if (a.date < b.date) return 1;
		if (a.date > b.date) return -1;
		return 0;
	});
}

/**
 * Get a single post by slug with parsed HTML content
 */
export async function getPostBySlug(slug: string): Promise<Post | null> {
	try {
		const fullPath = path.join(postsDirectory, `${slug}.md`);
		
		if (!fs.existsSync(fullPath)) {
			return null;
		}

		const fileContents = fs.readFileSync(fullPath, 'utf8');
		const { data, content } = matter(fileContents);

		// Convert markdown to HTML
		const processedContent = await remark()
			.use(html)
			.process(content);
		const contentHtml = processedContent.toString();

		return {
			slug,
			title: data.title || slug,
			date: data.date ? String(data.date) : 'No date',
			description: data.description,
			content: contentHtml,
		};
	} catch (error) {
		return null;
	}
}