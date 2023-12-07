/**
 * Calculate estimated reading time for a given text
 * Based on average reading speed of 200-250 words per minute
 */

const WORDS_PER_MINUTE = 225;

export interface ReadingTime {
  text: string;
  minutes: number;
  words: number;
}

export function calculateReadingTime(content: string): ReadingTime {
  // Remove markdown syntax for more accurate word count
  const cleanContent = content
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/`[^`]*`/g, '') // Remove inline code
    .replace(/!?\[.*?\]\(.*?\)/g, '') // Remove links and images
    .replace(/#{1,6}\s/g, '') // Remove headers
    .replace(/[*_~]+/g, '') // Remove emphasis markers
    .replace(/\n+/g, ' ') // Replace newlines with spaces
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();

  const words = cleanContent.split(' ').filter(word => word.length > 0).length;
  const minutes = Math.ceil(words / WORDS_PER_MINUTE);

  return {
    text: minutes === 1 ? '1 min read' : `${minutes} min read`,
    minutes,
    words,
  };
}

export function formatReadingTime(minutes: number): string {
  if (minutes < 1) {
    return 'Less than 1 min read';
  }
  return minutes === 1 ? '1 min read' : `${minutes} min read`;
}
