import { Post } from './types';

type CacheEntry<T> = {
  data: T;
  timestamp: number;
};

const cache = new Map<string, CacheEntry<unknown>>();

const DEFAULT_TTL = 60 * 1000; // 1 minute in development
const PRODUCTION_TTL = 5 * 60 * 1000; // 5 minutes in production

function getTTL(): number {
  return process.env.NODE_ENV === 'production' ? PRODUCTION_TTL : DEFAULT_TTL;
}

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  
  if (!entry) {
    return null;
  }
  
  const isExpired = Date.now() - entry.timestamp > getTTL();
  
  if (isExpired) {
    cache.delete(key);
    return null;
  }
  
  return entry.data;
}

export function setCached<T>(key: string, data: T): void {
  cache.set(key, {
    data,
    timestamp: Date.now(),
  });
}

export function invalidateCache(pattern?: string): void {
  if (!pattern) {
    cache.clear();
    return;
  }
  
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
}

export function withCache<T>(
  key: string,
  fetcher: () => T | Promise<T>
): T | Promise<T> {
  const cached = getCached<T>(key);
  
  if (cached !== null) {
    return cached;
  }
  
  const result = fetcher();
  
  if (result instanceof Promise) {
    return result.then((data) => {
      setCached(key, data);
      return data;
    });
  }
  
  setCached(key, result);
  return result;
}
