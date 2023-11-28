import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col items-center md:items-start">
            <Link href="/" className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors">
              PostStream
            </Link>
            <p className="text-sm text-gray-500 mt-1">
              A minimal markdown-powered blog
            </p>
          </div>

          <nav className="flex gap-6">
            <Link
              href="/"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              Home
            </Link>
            <Link
              href="/about"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              About
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              GitHub
            </a>
          </nav>
        </div>

        <div className="mt-8 pt-4 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-500">
            © {currentYear} PostStream. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
