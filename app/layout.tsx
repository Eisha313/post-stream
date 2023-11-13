import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
	title: 'post-stream',
	description: 'A minimal markdown-powered blog',
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en">
			<body className="min-h-screen bg-white dark:bg-gray-950">
				<main className="max-w-3xl mx-auto px-4 py-12">
					{children}
				</main>
			</body>
		</html>
	);
}