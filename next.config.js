/** @type {import('next').NextConfig} */
const nextConfig = {
	// Enable static exports if needed
	// output: 'export',
	
	// Optionally configure markdown file handling
	pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
};

module.exports = nextConfig;